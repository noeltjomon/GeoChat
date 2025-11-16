import React, { useState } from 'react';
import { MdEmail, MdLock, MdPerson } from 'react-icons/md';
import '../styles/login.css';
import { useAuth } from '../provider/AuthProvider';
import { replace, useNavigate } from 'react-router-dom';
import axios from 'axios';

const LoginPage = () => {
  const {api,setAuth} = useAuth()
  const navigate = useNavigate()
  const [isLogin, setIsLogin] = useState(true);

  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [signupFullName, setSignupFullName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  
  const[loginErrorMessage,setLoginErrorMessage] = useState('');
  const[signupErrorMessage,setSignupErrorMessage] = useState(''); 

  const toggleForm = (e) => {
    e.preventDefault();
    setIsLogin(!isLogin);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try{
    const response = await axios.post('/api/login',{"username":loginUsername,password:loginPassword})
      console.log(response.data.accessToken)
      setAuth({accessToken:response.data.accessToken,refreshToken:response.data.refreshToken})
      navigate('/',{replace:true})
    
  }catch(error){
    if(error.response){
      setLoginErrorMessage('Invalid Credentials')
    }else{
      setLoginErrorMessage("Something unexpected happened")
    }
  }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    try{
        const response = await axios.post('/api/signup',{
          username:signupFullName,
          email:signupEmail,
          password:signupPassword
        })
        setAuth({accessToken:response.data.accessToken,refreshToken:response.data.refreshToken})
        navigate('/',{replace:true})
      }catch(err){
        if(err.response){

        }
      }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        {isLogin ? (
          <>
            <h2 className="login-title">Welcome Back</h2>
            <p className="login-subtitle">Sign in to your account</p>
            <form className="login-form" onSubmit={handleLogin}>
              {/* Email input with icon */}
              <div className="form-group">
                <div className="input-with-icon">
                  <MdEmail className="input-icon" />
                  <input
                    type="text"
                    id="login-email"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    placeholder="Username"
                    required
                  />
                </div>
              </div>
              {/* Password input with icon */}
              <div className="form-group">
                <div className="input-with-icon">
                  <MdLock className="input-icon" />
                  <input
                    type="password"
                    id="login-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Password"
                    required
                  />
                </div>
              </div>
              <button type="submit" className="login-button">
                Log In
              </button>
            </form>
            {loginErrorMessage!=''?<h3>{loginErrorMessage}</h3>:null}
            <div className="login-options">
              <p>Don't have an account? <a href="#" onClick={toggleForm}>Sign up</a></p>
            </div>
          </>
        ) : (
          // Signup Form
          <>
            <h2 className="login-title">Create an Account</h2>
            <p className="login-subtitle">Sign up to get started</p>
            <form className="login-form" onSubmit={handleSignup}>
              {/* Full Name input with icon */}
              <div className="form-group">
                <div className="input-with-icon">
                  <MdPerson className="input-icon" />
                  <input
                    type="text"
                    id="signup-fullName"
                    value={signupFullName}
                    onChange={(e) => setSignupFullName(e.target.value)}
                    placeholder="Full Name"
                    required
                  />
                </div>
              </div>
              {/* Email input with icon */}
              <div className="form-group">
                <div className="input-with-icon">
                  <MdEmail className="input-icon" />
                  <input
                    type="email"
                    id="signup-email"
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="Email"
                    required
                  />
                </div>
              </div>
              {/* Password input with icon */}
              <div className="form-group">
                <div className="input-with-icon">
                  <MdLock className="input-icon" />
                  <input
                    type="password"
                    id="signup-password"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="Password"
                    required
                  />
                </div>
              </div>
              <button type="submit" className="login-button">
                Sign Up
              </button>
            </form>
            {signupErrorMessage!=''?<h3>{signupErrorMessage}</h3>:null}
            <div className="login-options">
              <p>Already have an account? <a href="#" onClick={toggleForm}>Log In</a></p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
