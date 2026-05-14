import React, { useState } from 'react'
import "./Create.css"
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const API = axios.create({
  baseURL: "http://localhost:8000",
  withCredentials: true
});

const Create = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const navigate = useNavigate();

  const handleEnter = async () => {

    if (!email || !password) {
      alert("Fill all fields");
      return;
    }

    if (password.length < 6) {
      alert("Password must be at least 6 characters");
      return;
    }

    try {
      const res = await API.post("/register", {
        email,
        password
      });

      console.log(res.data);

      if (res.data.status === "created") {
        alert("Account created successfully");
        navigate("/");
      } else {
        alert("User already exists");
      }

    } catch (err) {
      console.error(err);
      alert("Server error");
    }
  };

  const handleBacke = () => {
    navigate("/");
  };

  return (
    <div className='bg2'>

      <div className='backgroundwhite'>

        <div className='bg_3_3'>
          <hr className='hr' />
          <span className='title_2'>Register</span>
        </div>

        <div className="login_2_2">
          <h4 className='login1'>Create New Account</h4>
        </div>

        <div className='input_gym_2'>
          <div className="input_2_2">

            <input
              type="email"
              className='input_dumy_dumy'
              placeholder='Email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <input
              type="password"
              className='input_dumy_dumy1'
              placeholder='Password'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

          </div>
        </div>

        <div className="but_2_21">
          <button className='login_2_gym1' onClick={handleEnter}>
            Create Account
          </button>
        </div>

        <div className='backe'>
          <h3 className='back' onClick={handleBacke}>
            Back
          </h3>
        </div>

      </div>

    </div>
  )
}

export default Create