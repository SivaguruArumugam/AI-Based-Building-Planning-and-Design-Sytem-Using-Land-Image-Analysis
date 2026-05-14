import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import "./DreamHomeSuccess.css";

const API = "http://127.0.0.1:8000";

export default function DreamHomeSuccess() {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedModel, setSelectedModel] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Check navigation state first (if passed from ConstructionPreview)
    if (location.state?.selectedModel) {
      setSelectedModel(location.state.selectedModel);
      setLoading(false);
      return;
    }
    
    // 2. Fallback to localStorage (set by Step4AI or ModelShow)
    const stored = localStorage.getItem("selectedModel");
    if (stored) {
      setSelectedModel(JSON.parse(stored));
    }
    setLoading(false);
  }, [location.state]);

  const modelImageUrl = selectedModel?.image_path
    ? `${API}/dataset-image?path=${encodeURIComponent(selectedModel.image_path)}`
    : "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200";

  if (loading) {
    return (
      <div className="success-container">
        <div className="success-card" style={{ textAlign: "center", padding: "3rem" }}>
          <div className="spinner"></div>
          <p>Loading your dream home details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="success-container">
      <div className="success-card">
        <div className="success-header">
          <h1>🏡 Your Dream Home is Ready!</h1>
          <p>AI has successfully designed and delivered your personalized home.</p>
          <div className="success-badge">
            ✔ Construction Planning Completed Successfully
          </div>
        </div>

        {selectedModel && (
          <div className="selected-model-info">
            <div className="model-badge">
              <span className="model-name">{selectedModel.name}</span>
              <span className="model-details">
                {selectedModel.sqft} sq.ft · {selectedModel.floors} Floor(s) · Vastu {selectedModel.vastu_score}%
              </span>
              <span className="model-budget">
                Budget: {selectedModel.budget === "low" ? "Economy" : selectedModel.budget === "mid" ? "Standard" : "Luxury"}
              </span>
            </div>
          </div>
        )}

        <img
          src={modelImageUrl}
          alt="Dream House"
          className="success-image"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200";
          }}
        />

        <div className="success-grid">
          {selectedModel && (
            <>
              <div className="success-card-item">
                <span className="icon">📐</span>
                <div>
                  <h3>Total Area</h3>
                  <p>{selectedModel.sqft} sq.ft</p>
                </div>
              </div>
              <div className="success-card-item">
                <span className="icon">🏠</span>
                <div>
                  <h3>Floors</h3>
                  <p>{selectedModel.floors} Floor(s)</p>
                </div>
              </div>
              <div className="success-card-item">
                <span className="icon">🧭</span>
                <div>
                  <h3>Vastu Score</h3>
                  <p>{selectedModel.vastu_score}%</p>
                </div>
              </div>
              <div className="success-card-item">
                <span className="icon">💰</span>
                <div>
                  <h3>Budget Tier</h3>
                  <p>{selectedModel.budget === "low" ? "Economy" : selectedModel.budget === "mid" ? "Standard" : "Luxury"}</p>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="success-thanks">
          <h2>🎉 Congratulations!</h2>
          <p>
            {selectedModel
              ? `Your ${selectedModel.name} has been successfully designed and planned.`
              : "Your dream home has been successfully designed and planned."}
            <br /><br />
            Thank you for trusting our AI-Powered Home Construction System.
            <br />
            We are proud to be part of your dream journey.
          </p>
        </div>

        <div className="success-buttons">
          <button className="report-btn" onClick={() => navigate("/final-report")}>
            ⬇ Download Full Report
          </button>
          <button className="feedback-btn" onClick={() => navigate("/feedback")}>
            ⭐ Give Feedback
          </button>
          <button className="home-btn" onClick={() => navigate("/")}>
            🏠 Back to Home
          </button>
        </div>

        <div className="success-footer">
          AI Construction System © Academic Project
        </div>
      </div>
    </div>
  );
}