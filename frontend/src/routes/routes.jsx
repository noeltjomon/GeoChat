import { createBrowserRouter,RouterProvider,Navigate } from "react-router-dom";
import LoginPage from "../pages/login";
import ProtectedRoutes from "./ProtectedRoutes";
import Layout from "../components/Layout.jsx"
import GroupChatPage from "../pages/GroupChat.jsx";
import VoiceRoom from "../pages/VoiceChat.jsx";
export default function Routes(){
const publicRoutes = [
    {path:"/login",element:<LoginPage/>}    
]
const protectedRoutes = [
  {
    path: "/",
    element: <ProtectedRoutes />,
    children: [
      {
        path:"/",
        element: <Layout />,
        children: [
          { index: true, element: <Navigate to="group-chat" replace /> }, // no leading /
          { path: "group-chat", element: <GroupChatPage/> },
          { path: "voice", element: <VoiceRoom/> }
        ]
      }
    ]
  }
];
const router = createBrowserRouter([...publicRoutes,...protectedRoutes])
return <RouterProvider router={router}/>}
