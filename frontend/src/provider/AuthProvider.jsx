import axios from 'axios'
import {createContext, useContext, useState,useMemo } from 'react'

const AuthContext = createContext()
export default function AuthProvider({children}){
const [authState, _setAuth] = useState(() => {
    const storedTokens = localStorage.getItem('tokens');
    if (storedTokens) {
        try {

            return JSON.parse(storedTokens);
        } catch (e) {
            console.error("Error parsing tokens from localStorage:", e);
            return null;
        }
    }
    return null;
});

const setAuth = (newTokens)=>{
    console.log("This is it",newTokens)
    if(newTokens){
        localStorage.setItem('tokens',JSON.stringify(newTokens))
    }
    else{
        localStorage.removeItem('tokens')
    }
    _setAuth(newTokens)
}
const api = useMemo(()=>{
    const instance = axios.create({baseURL:"/api"})

    instance.interceptors.request.use((config)=>{
        if(authState.accessToken){
            config.headers["Authorization"] = `Bearer ${authState.accessToken}`
        }
        return config
    })
    instance.interceptors.response.use((response)=>{
        return response
    },async (error)=>{
        const originalConfig = error.config;
        if(error.response && error.response.status === 401 && !originalConfig._retry){
            originalConfig._retry  = true
            const refreshresponse = await axios.post('/api/refresh',{"refreshToken":authState.refreshToken})
            setAuth({...authState,"accessToken":refreshresponse.data.accessToken})
            originalConfig.headers["Authorization"] = `Bearer ${refreshresponse.data.accessToken}`
            return instance(originalConfig)
        }
        return Promise.reject(error)
    })
    return instance
},[authState])

const contextValue = useMemo(()=>{
    return {authState,setAuth,api}
},[authState,api])
return (<AuthContext.Provider value={contextValue}>
    {children}
</AuthContext.Provider>)
}
export function  useAuth(){
    return useContext(AuthContext)
}