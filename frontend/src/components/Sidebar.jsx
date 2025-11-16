import { NavLink } from "react-router-dom";
import "../styles/sidebar.css";
import { useSocket } from "../provider/SocketProvider";
import { useState } from "react";
export default function Sidebar({onlineUsers = []}) {
  const socket = useSocket()

  socket.on('new-gc-user',(username)=>{
      setOnlineUser([...onlineMembers,username])
  })
  socket.on('user-left',(username)=>{
    console.log('user-left',username)
    setOnlineUser(onlineMembers.filter((u)=>{
      return u!=username;
    }))
  })
  const [onlineMembers,setOnlineUser] = useState(onlineUsers)
  let usersEle = onlineMembers.map((member)=>{
    return <li key = {member} className="sidebar-user">{member}</li>
  })
  return (
    <div className="sidebar">
      <nav className="sidebar-nav">
        <NavLink to="/group-chat" className="sidebar-link">
          Group Chat
        </NavLink>
        <NavLink to="/voice" className="sidebar-link">
          Voice Chat
        </NavLink>
        
      </nav>

      <div className="sidebar-online">
        <h3 className="sidebar-section-title">Online Users</h3>
        <ul className="sidebar-users">
          {usersEle}
        </ul>
      </div>
    </div>
  );
}
