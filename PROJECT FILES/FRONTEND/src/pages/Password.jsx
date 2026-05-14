import axios from 'axios'
import React, { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import "./password.css"

const API = axios.create({
  baseURL: "http://localhost:8000",
  withCredentials: true
});

const Password = () => {
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email;

  const handleSubmit = async () => {

    if (!email) {
      alert("Invalid flow. Start again.");
      navigate("/forget");
      return;
    }

    if (!newPass || !confirmPass) {
      alert("Fill all fields");
      return;
    }

    if (newPass.length < 6) {
      alert("Password must be at least 6 characters");
      return;
    }

    if (newPass !== confirmPass) {
      alert("Passwords do not match");
      return;
    }

    try {
      const res = await API.post("/reset-password", {  // ✅ FIXED
        email,
        password: newPass
      });

      console.log(res.data);

      if (res.data.status === "success") {
        alert("Password updated successfully");

        localStorage.removeItem("token");

        navigate("/"); // ✅ FIXED (go to login)

      } else {
        alert("Update failed");
      }

    } catch (err) {
      console.error(err);
      alert("Server error");
    }
  };

  return (
    <div className='pass'>
      <div className='word'>

        <input
          type="password"
          className='int'
          placeholder='New password'
          onChange={(e) => setNewPass(e.target.value)}
        />

        <input
          type="password"
          className='int'
          placeholder='Confirm password'
          onChange={(e) => setConfirmPass(e.target.value)}
        />

        <div className='ton'>
          <button onClick={handleSubmit}>
            Submit
          </button>
        </div>

      </div>
    </div>
  );
}

export default Password;