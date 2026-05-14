import React, { useState } from 'react'
import "./login.css"
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

const API = axios.create({
  baseURL: "http://localhost:8000",
  withCredentials: true
});

const Login = () => {
  const [email, setemail] = useState('')
  const [password, setpassword] = useState('')
  const navigate = useNavigate()

  const handleclick = async () => {
    try {
      if (!email || !password) {
        alert("Fill all fields");
        return;
      }

      const res = await API.post("/login", {
        email,
        password
      });

      if (res.data.status === "success") {

        const token = Array.isArray(res.data.token)
          ? res.data.token[0]
          : res.data.token;

        localStorage.setItem("token", token);
        localStorage.setItem("email", email);

        alert("Successful login");

        // ✅ FIXED NAVIGATION
        navigate("/step1");

      } else {
        alert("Incorrect email or password");
      }

    } catch (err) {
      console.error(err);
      alert("Server error");
    }
  }

  const handleforget = () => {
    navigate("/forget")
  }

  const handleCreate = () => {
    navigate("/create")
  }

  return (
    <div className='bg1'>
      <div className='backgroundwhite'>

        <div className='bg_3_3'>
          <hr className='hr' />
          <span className='title_2'>Welcome</span>
        </div>

        <div className="login_2_2">
          <h4 className='login1'>Login</h4>
        </div>

        <div className='input_gym_2'>
          <div className="input_2_2">

            <input
              type="email"
              className='input_dumy_dumy'
              onChange={(e) => setemail(e.target.value)}
              placeholder='Email'
            />

            <input
              type="password"
              className='input_dumy_dumy1'
              onChange={(e) => setpassword(e.target.value)}
              placeholder='Password'
            />

            <div className='but'>
              <h3 className='password1' onClick={handleforget}>
                Forget password?
              </h3>

              {/* ✅ ADDED CREATE ACCOUNT */}
              <h3 className='password2' onClick={handleCreate}>
                Create new account
              </h3>
            </div>

          </div>
        </div>

        <div className="but_2_2">
          <button className='login_2_gym' onClick={handleclick}>
            Login
          </button>
        </div>

      </div>
    </div>
  )
}

export default Login