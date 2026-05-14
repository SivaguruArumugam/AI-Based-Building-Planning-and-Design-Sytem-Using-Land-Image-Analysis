import { useNavigate } from "react-router-dom";
import "./DreamHomeProjectSuccess.css";

export default function DreamHomeProjectSuccess() {
  const navigate = useNavigate();

  return (
    <div className="dhp-container">
      <div className="dhp-card">

        <div className="dhp-header">
          <h1>🏡 Your Dream Home is Ready!</h1>
          <p>AI has successfully designed and delivered your personalized home.</p>
          <div className="dhp-badge">
            ✔ Construction Planning Completed Successfully
          </div>
        </div>

        <img
          src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200"
          alt="Dream House"
          className="dhp-image"
        />

        <div className="dhp-grid">
          <div className="dhp-info">
            <h3>📐 Design Summary</h3>
            <div className="dhp-line">✔ 2D Floor Plan Generated</div>
            <div className="dhp-line">✔ 3D Elevation Completed</div>
            <div className="dhp-line">✔ Interior Layout Designed</div>
            <div className="dhp-line">✔ Exterior Finish Applied</div>
          </div>

          <div className="dhp-info">
            <h3>🏗 Construction Planning</h3>
            <div className="dhp-line">✔ Best Construction Period Selected</div>
            <div className="dhp-line">✔ Risk Analysis Completed</div>
            <div className="dhp-line">✔ Timeline Optimized</div>
            <div className="dhp-line">✔ Cost Efficiency Maximized</div>
          </div>

          <div className="dhp-info">
            <h3>📍 Personalization</h3>
            <div className="dhp-line">✔ Based on Your Land Area</div>
            <div className="dhp-line">✔ Based on Your Location</div>
            <div className="dhp-line">✔ Based on Your Customization</div>
            <div className="dhp-line">✔ Fully AI Optimized Design</div>
          </div>

          <div className="dhp-info">
            <h3>🎯 Final Result</h3>
            <div className="dhp-line">✔ Ready for Construction</div>
            <div className="dhp-line">✔ Ready for Approval</div>
            <div className="dhp-line">✔ Ready for Execution</div>
            <div className="dhp-line">✔ Dream Home Achieved</div>
          </div>
        </div>

        <div className="dhp-thanks">
          <h2>🎉 Congratulations!</h2>
          <p>
            Your dream home has been successfully designed and planned.
            <br /><br />
            Thank you for trusting our AI-Powered Home Construction System.
          </p>
        </div>

        <div className="dhp-buttons">

          {/* FIXED NAVIGATION */}
          <button
            className="dhp-btn download-btn"
            onClick={() => navigate("/project-final-report")}
          >
            ⬇ Download Full Report
          </button>

          <button
            className="dhp-btn feedback-btn"
            onClick={() => navigate("/project-feedback")}
          >
            ⭐ Give Feedback
          </button>

          <button
            className="dhp-btn home-btn"
            onClick={() => navigate("/")}
          >
            🏠 Back to Home
          </button>

        </div>

        <div className="dhp-footer">
          AI Construction System © Academic Project
        </div>

      </div>
    </div>
  );
}