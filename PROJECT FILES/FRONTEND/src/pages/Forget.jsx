import axios from 'axios'
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import "./Forget.css"

const API = axios.create({
  baseURL: "http://localhost:8000",
  withCredentials: true
});

const Forget = () => {
  const [email, setEmail] = useState('');
  const navigate = useNavigate();

  const handleEnter = async () => {

    if (!email) {
      alert("Enter email");
      return;
    }

    try {
      const res = await API.post("/send-otp", { email });

      if (res.data.status === "success") {
        alert("OTP sent (check backend terminal)");

        // ✅ FIXED (GO TO OTP PAGE)
        navigate("/otp", {
          state: { email }
        });

      } else {
        alert("Email not found");
      }

    } catch (err) {
      console.error(err);
      alert("Server error");
    }
  };

  return (
    <div className='forgetdiv'>

  <div className='forgetparent'>

    <div className='topbar'>
      <h3 onClick={() => navigate("/")}>← Back</h3>
    </div>

    <input
      type="email"
      placeholder='Enter your email'
      value={email}
      onChange={(e) => setEmail(e.target.value)}
    />

    <button onClick={handleEnter}>
      Continue
    </button>

  </div>

</div>
  );
};

export default Forget;