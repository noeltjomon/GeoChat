import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import { Outlet } from "react-router-dom";
import "../styles/layout.css";
import LoadingPage from "../pages/LoadingPage";
import SocketProvider from "../provider/SocketProvider";
import { useState } from "react";

export default function Layout() {
  const [loadingStage,setLoadingMsg] = useState('Connecting')
  const [info,setInfo] = useState({username:"",locality:"",onlineUsers:[]})
  return (
    <SocketProvider changeLoadingText={setLoadingMsg} setInfo = {setInfo}>
    { loadingStage!='Joined'?<LoadingPage loadingStage={loadingStage}/> :
    
    <div className="layout-container">
      <Sidebar onlineUsers = {info.onlineUsers}/>
      <Navbar username={info.username} locality={info.locality} />
        <main className="page-content">
      
          <Outlet context={{"roomName":info.locality}}/>
        </main>
      
    </div>}
    </SocketProvider>
  );
}
