import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import "./Step3Ruless.css";

export default function Step3Rules2D() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state || !state.buildingType) {
    return (
      <div className="rules3-wrapper">
        <h2>Invalid flow. Start from Step 1.</h2>
        <button onClick={() => navigate("/")}>Go Home</button>
      </div>
    );
  }

  const { buildingType } = state;

  const BUILDING_RULES = {
    house: {
      image: "/images/houses.jpeg",
      vastuRules: [
        { id: "entrance", label: "Main Entrance", ai: "North-East", options: ["North-East", "East", "North", "West"] },
        { id: "living", label: "Living Room", ai: "North-East", options: ["North-East", "East", "North"] },
        { id: "kitchen", label: "Kitchen", ai: "South-East", options: ["South-East", "East", "North-West"] },
        { id: "bedroom", label: "Master Bedroom", ai: "South-West", options: ["South-West", "West", "South"] }
      ],
      safetyRules: [
        "Fire Extinguisher – Mandatory",
        "Emergency Exit – Required",
        "Proper Ventilation Required",
        "EB Box Secure",
        "Backup Power"
      ]
    }
  };

  const data = BUILDING_RULES[buildingType];

  if (!data) {
    return (
      <div className="rules3-wrapper">
        <h2>No rules found</h2>
        <button onClick={() => navigate("/")}>Go Home</button>
      </div>
    );
  }

  const [userRules, setUserRules] = useState({});
  const [score, setScore] = useState(100);

  useEffect(() => {
    let init = {};
    data.vastuRules.forEach(rule => {
      init[rule.id] = rule.ai;
    });
    setUserRules(init);
  }, [buildingType]);

  useEffect(() => {
    let total = 0;
    data.vastuRules.forEach(rule => {
      total += userRules[rule.id] === rule.ai ? 100 : 60;
    });

    const finalScore = Math.round(
      total / data.vastuRules.length
    );
    setScore(finalScore);
  }, [userRules]);

  const updateRule = (id, value) => {
    setUserRules(prev => ({
      ...prev,
      [id]: value
    }));
  };

  // 🔥 SINGLE BUTTON NAVIGATION
  const handleContinue = () => {
    navigate("/stepsmart", {
      state: {
        buildingType,
        finalRules: userRules,
        score,
        safetyRules: data.safetyRules
      }
    });
  };

  return (
    <div className="rules3-wrapper">
      <div className="rules3-card">

        <h2 className="rules3-title">
          {buildingType.toUpperCase()} – Vastu & Safety Rules
        </h2>

        <div className="rules3-top-section">
          <img
            className="rules3-image"
            src={data.image}
            alt={buildingType}
          />

          <div className="rules3-safety-box">
            <h3>Safety Compliance (AI Recommended)</h3>
            <ul>
              {data.safetyRules.map((rule, index) => (
                <li key={index}>✔ {rule}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rules3-grid">

          <div className="rules3-ai-panel">
            <h3>AI Recommendation</h3>
            {data.vastuRules.map(rule => (
              <div key={rule.id} className="rules3-ai-item">
                <b>{rule.label}</b>
                <span>{rule.ai}</span>
              </div>
            ))}
          </div>

          <div className="rules3-user-panel">
            <h3>Your Customization</h3>
            {data.vastuRules.map(rule => (
              <div key={rule.id} className="rules3-custom-item">
                <p>{rule.label}</p>
                {rule.options.map(opt => (
                  <label key={opt}>
                    <input
                      type="radio"
                      name={rule.id}
                      checked={userRules[rule.id] === opt}
                      onChange={() =>
                        updateRule(rule.id, opt)
                      }
                    />
                    {opt}
                  </label>
                ))}
              </div>
            ))}
          </div>

        </div>

        <div className={`rules3-score ${
          score < 70
            ? "score-bad"
            : score < 85
            ? "score-warn"
            : "score-good"
        }`}>
          AI Compatibility Score: <b>{score} / 100</b>
        </div>

        {/* 🔥 SINGLE ACTION BUTTON */}
        <div className="rules3-actions">
          <button
            className="rules3-ai-btn"
            onClick={handleContinue}
          >
            Continue to Smart Model →
          </button>
        </div>

      </div>
    </div>
  );
}