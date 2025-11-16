import { createContext, useContext, useEffect, useState } from 'react'
import {io} from 'socket.io-client'
import { useAuth } from './AuthProvider'
import { useNavigate } from 'react-router-dom'

const SocketContext = createContext(null)
export function useSocket(){
    return useContext(SocketContext)
}
export default function SocketProvider({children,changeLoadingText,setInfo}){
    const {authState,setAuth,api} = useAuth()
    const [socket,setSocket]  = useState(null)
    const navigate = useNavigate()
    useEffect(()=>{
        if (!authState?.accessToken) return
        const socket = io("http://localhost:9000/",{
            transports:["websocket"],
            auth:{token:authState.accessToken}
        })
                console.log("here",authState.accessToken)
        socket.on('connect_error',async (err)=>{
            console.log(err.message)
            if(err.message == "TOKEN_EXPIRED"){
                try{
               const response = await api.post('/refresh',{"refreshToken":authState.refreshToken})
               console.log("access token",response.data.accessToken)
               setAuth({...authState,accessToken:response.data.accessToken}) //this authstate may be outdated
               socket.auth.token  = response.data.accessToken
               socket.connect()
                }
                catch(err){
                    console.log("socket.io refresh error",err.message)
                    socket.close()
                    setAuth(null)
                    navigate('/login')
                }
               
            }
        })
        socket.on('connect',()=>{
            changeLoadingText('Fetching location...')
            if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords
            socket.emit("join-room", { latitude, longitude })
          },
          (error) => {
            console.error("Geolocation error:", error.message)
          },
          { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
        )
      } else {
        console.error("Geolocation is not supported by this browser.")
      }
        })
        socket.on('user-info',(username,locality,onlineUsers)=>{
          setInfo({username,locality,onlineUsers})
          changeLoadingText("Joined")
        })
        setSocket(socket)

        return (()=>{
            socket.close()
        })
    },[authState?.accessToken])
return <SocketContext.Provider value ={socket}>
    {children}
</SocketContext.Provider>
}

