import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function ProjectFeedback() {

  const [rating, setRating] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleSubmit = () => {

    const feedbackData = {
      rating,
      message,
      date: new Date()
    };

    localStorage.setItem("projectFeedback", JSON.stringify(feedbackData));

    navigate("/thankyou");
  };

  return (
    <div style={{ padding: "40px", maxWidth: "500px", margin: "auto" }}>
      <h2>Give Your Feedback</h2>

      <select
        value={rating}
        onChange={(e) => setRating(e.target.value)}
        style={{ width: "100%", padding: "10px", marginBottom: "10px" }}
      >
        <option value="">Select Rating</option>
        <option value="5">⭐⭐⭐⭐⭐ Excellent</option>
        <option value="4">⭐⭐⭐⭐ Good</option>
        <option value="3">⭐⭐⭐ Average</option>
        <option value="2">⭐⭐ Poor</option>
        <option value="1">⭐ Very Bad</option>
      </select>

      <textarea
        placeholder="Write your feedback..."
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        style={{ width: "100%", padding: "10px", height: "100px" }}
      />

      <button
        onClick={handleSubmit}
        style={{
          marginTop: "10px",
          padding: "10px",
          width: "100%",
          background: "#10b981",
          color: "white",
          border: "none",
          borderRadius: "6px"
        }}
      >
        Submit Feedback
      </button>
    </div>
  );
}