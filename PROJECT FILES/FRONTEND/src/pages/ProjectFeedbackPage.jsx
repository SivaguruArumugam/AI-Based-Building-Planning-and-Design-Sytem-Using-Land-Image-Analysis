// ProjectFeedbackPage.js
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ProjectFeedbackPage.css"; // CSS file separated

export default function ProjectFeedbackPage() {
  const [rating, setRating] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleSubmit = () => {
    const feedbackData = {
      rating,
      message,
      date: new Date(),
    };

    localStorage.setItem("projectFeedbackData", JSON.stringify(feedbackData));

    navigate("/thankyou");
  };

  return (
    <div className="feedback-page-container">
      <h2 className="feedback-page-title">Give Your Feedback</h2>

      <select
        className="feedback-page-select"
        value={rating}
        onChange={(e) => setRating(e.target.value)}
      >
        <option value="">Select Rating</option>
        <option value="5">⭐⭐⭐⭐⭐ Excellent</option>
        <option value="4">⭐⭐⭐⭐ Good</option>
        <option value="3">⭐⭐⭐ Average</option>
        <option value="2">⭐⭐ Poor</option>
        <option value="1">⭐ Very Bad</option>
      </select>

      <textarea
        className="feedback-page-textarea"
        placeholder="Write your feedback..."
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />

      <button className="feedback-page-submit" onClick={handleSubmit}>
        Submit Feedback
      </button>
    </div>
  );
}