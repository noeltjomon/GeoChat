import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import axios from 'axios'
import { useEffect } from 'react'
import Login from './pages/login.jsx'
import AuthProvider from './provider/AuthProvider.jsx'
import Routes from './routes/routes.jsx'
function App() {
  
  return (
    <>
      <AuthProvider>
        <Routes/>
      </AuthProvider>
    </>
  )
}

export default App
