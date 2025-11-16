import 'dotenv/config'
import express, { response } from 'express'
import { Server} from 'socket.io'
import {createServer} from 'http'
import { fileURLToPath } from 'url'
import path from 'path'
import jwt from 'jsonwebtoken'
import axios from 'axios'
import { writeFileSync,readFileSync } from 'fs'
import { json } from 'stream/consumers'
import { AccessToken} from 'livekit-server-sdk';
import cors from 'cors'
const filepath = fileURLToPath(import.meta.url)
const directory = path.dirname(filepath)
const LIVEKIT_API_KEY = process.env.LIVEKIT_API_KEY || 'mykey';
const LIVEKIT_API_SECRET = process.env.LIVEKIT_API_SECRET || 'mysecret';
const LIVEKIT_URL = process.env.LIVEKIT_URL || 'ws://localhost:7880';
const app = express()
const server = createServer(app)
const io = new Server(server,{
    cors:{
        origin:"http://localhost:5173",
        methods:["GET","POST"]}
})
let users = new Map()
let emails = []
const port = 9000;
app.use(cors({
  origin: "http://localhost:5173", // your frontend URL
  credentials: true,               // allow cookies/headers if needed
}));
function authenticateToken(req,res,next){
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (token == null){ 
        console.log("null")
        return res.sendStatus(401);

    }

// Use env vars or dev default
    jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, user) => {
        if (err){ 
            console.log("error")
            return res.sendStatus(401);
        }
        req.user = user;
        next();
    });
}

app.use(express.json())
io.use((socket,next)=>{
    const token = socket.handshake.auth.token;
    if(!token){
        next(new Error("NO_TOKEN"))
    }
    try{
        const payload = jwt.verify(token,process.env.ACCESS_TOKEN_SECRET)
        socket.username  = payload.username;
        console.log(`${payload.username} trying to connect`)
        console.log('bruh')
        next()
    }catch(err){
        if(err.name == "TokenExpiredError"){
            return next(new Error("TOKEN_EXPIRED"))
        }
        return next(new Error("AUTH_ERROR"))
    }
})
app.post('/api/livekit-token', authenticateToken, async (req, res) => {
  try {
    const { roomName } = req.body;
    if (!roomName) {
      return res.status(400).json({ message: 'roomName required' });
    }

    const identity = req.user.username;

    // Create access token
    const at = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
      identity,
      
      ttl: 60 * 60
    });

    const videoGrant = {
  room: roomName,
  roomJoin: true,
  canPublish: true,
  canSubscribe: true,
};

    at.addGrant(videoGrant);

     const token = await at.toJwt();
    return res.json({ token, livekitUrl: LIVEKIT_URL });
  } catch (err) {
    console.error('livekit token error', err);
    return res.status(500).json({ message: 'failed to create token' });
  }
});
app.post('/api/signup',(req,res)=>{
    const {username,email,password} = req.body;
    if(users.has(username)){
        res.status(409)
        return res.json({"message":"Username already exists"})
    }
    if(emails.includes(email)){
        res.status(409)
        return res.json({"message":"Email is already registered"})
    }
    users.set(username,{password,email})
    emails.push(email)
    const accessToken = jwt.sign({"username":username,},process.env.ACCESS_TOKEN_SECRET,{expiresIn:"1m"})
    const refreshToken = jwt.sign({"username":username},process.env.REFRESH_TOKEN_SECRET,{expiresIn:"7d"})
    res.json({"accessToken":accessToken,"refreshToken":refreshToken})
    
})
app.post('/api/refresh',(req,res)=>{
const {refreshToken} = req.body;
    console.log('ok'); 
    jwt.verify(refreshToken,process.env.REFRESH_TOKEN_SECRET,(err,user)=>{
      if (err) {
            console.error('Refresh token verification failed:', err.message);
            return res.sendStatus(403);
        }
        
        const newAccessToken = jwt.sign({ "username":user.username}, process.env.ACCESS_TOKEN_SECRET, { expiresIn: "1m" });
        
        res.json({ "accessToken": newAccessToken });
    })
})
app.post('/api/login',(req,res)=>{
    const {username,password} = req.body
    if(users.includes(username) && password == users.get(username).password){
        const accessToken = jwt.sign({"username":username},process.env.ACCESS_TOKEN_SECRET,{expiresIn:"1m"})
        const refreshToken = jwt.sign({"username":username},process.env.REFRESH_TOKEN_SECRET,{expiresIn:"7d"})
        res.json({"accessToken":accessToken,"refreshToken":refreshToken})
    }else{
        res.status(401)
        res.json({"message":"Invalid credentials"})
    }
})

io.on('connection',(socket)=>{
    console.log(`${socket.username} User connected to socket.io`)
    socket.on('gMessageSend',(message)=>{
        console.log(`${socket.username} ${message}`)
        if(socket.locality)
        socket.to(socket.locality).emit('gMessage',socket.username,message)
         
    })
socket.on('disconnect',()=>{
        console.log(socket.locality,"destroy event handler")
        if (socket.locality) {
        socket.to(socket.locality).emit("user-left",socket?.username );
  }
    })
    socket.on('join-room',async ({latitude,longitude})=>{
        //const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=AIzaSyDKiaq-Bq58MtcNwpDt-ubyWe5OkA5CJB8`       
        try{
            //const response = await axios.get(url)
            //const results = response.data.results
            const results = JSON.parse(readFileSync('./apiresult.json','utf-8'))

            if(results.length == 0){
                console.log("No address found")
            }
            let locality = null;
            for(let comp of results[0].address_components){
                if(comp.types.includes("locality")){
                    locality = comp.long_name
                    socket.join(locality)
                    socket.locality = locality
                    const memberIds = io.sockets.adapter.rooms.get(locality) || new Set();
                    let members = []    
                    for(let memberId of memberIds){
                        if(memberId != socket.id){
                           members.push(io.sockets.sockets.get(memberId).username)     
                        }
                    }
                    socket.emit('user-info',socket.username,locality,members)
                    break;
                }
            }
            socket.to(locality).emit('new-gc-user',socket.username)
            console.log(`Locality: ${locality}`)
        }catch(error){
                console.log("Something failed "+error.message)
        }
        //socket.emit('locality',"chengannur")
    })
    
})
server.listen(port,()=>{
    console.log('Server listening on port:'+String(port))
})
//AIzaSyDKiaq-Bq58MtcNwpDt-ubyWe5OkA5CJB8