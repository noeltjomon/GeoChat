import { useAuth } from "../provider/AuthProvider";
import {Outlet,Navigate} from 'react-router-dom'
export default function ProtectedRoutes(){
    const {authState} = useAuth()
    if(authState && authState.accessToken){
        return <><Outlet/></>
    }else{
        return <Navigate to = "/login" replace/>;
    }
}