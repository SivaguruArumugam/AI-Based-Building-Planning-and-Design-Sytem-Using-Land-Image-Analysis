import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import "./otp.css";

const API = axios.create({
  baseURL: "http://localhost:8000",
  withCredentials: true
});

const Otp = () => {
  const [otp, setOtp] = useState("");

  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email;

  const handleVerify = async () => {

    if (!email) {
      alert("Invalid flow");
      navigate("/forget");
      return;
    }

    // ✅ FIXED (6 DIGIT)
    if (!otp || otp.length !== 6) {
      alert("Enter valid 6-digit OTP");
      return;
    }

    try {
      const res = await API.post("/verify-otp", {
        email,
        otp
      });

      if (res.data.status === "success") {

        alert("OTP verified");

        navigate("/password", {
          state: { email }
        });

      } else {
        alert("Invalid OTP");
      }

    } catch (err) {
      console.error(err);
      alert("Server error");
    }
  };

  return (
    <div className="otp-container">
      <div className="otp-card">

        <h2>Verify OTP</h2>

        <input
          type="text"
          maxLength="6"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          placeholder="Enter OTP"
        />

        <button onClick={handleVerify}>
          Verify
        </button>

      </div>
    </div>
  );
};

export default Otp;