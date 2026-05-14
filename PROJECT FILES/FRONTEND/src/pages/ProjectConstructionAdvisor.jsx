import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ProjectConstructionAdvisor.css";

export default function ProjectConstructionAdvisor() {
  const navigate = useNavigate();

  const bestMonths = ["Jan", "Feb", "Mar"];

  const data = {
    Jan: { adv: "Cool temperature", dis: "Short daylight", draw: "Minor delay", risk: "Low", labour: "Fully available", material: "No delay", weather: "Cool" },
    Feb: { adv: "Perfect weather", dis: "None", draw: "No drawback", risk: "Very Low", labour: "Maximum productivity", material: "Fast delivery", weather: "Best condition" },
    Mar: { adv: "Stable weather", dis: "Heat begins late", draw: "Temperature rising", risk: "Low", labour: "Available", material: "Safe", weather: "Good" },
    Apr: { adv: "Construction possible", dis: "Heat increases", draw: "Worker fatigue", risk: "Medium", labour: "Slight reduction", material: "Safe", weather: "Hot" },
    May: { adv: "Dry weather", dis: "Extreme heat", draw: "Health risk", risk: "High", labour: "Low availability", material: "Damage risk", weather: "Very hot" },
    Jun: { adv: "Low cost", dis: "Heavy rain", draw: "Delay risk", risk: "High", labour: "Less available", material: "Transport delay", weather: "Rain" },
    Jul: { adv: "None", dis: "Flood risk", draw: "Major delay", risk: "Very High", labour: "Not available", material: "Transport blocked", weather: "Heavy rain" },
    Aug: { adv: "None", dis: "Continuous rain", draw: "Construction stop", risk: "Very High", labour: "Unavailable", material: "Delayed", weather: "Heavy rain" },
    Sep: { adv: "Rain reduces", dis: "Wet soil", draw: "Foundation issue", risk: "High", labour: "Limited", material: "Slow delivery", weather: "Wet" },
    Oct: { adv: "Weather improves", dis: "Cyclone risk", draw: "Uncertain", risk: "Medium", labour: "Available", material: "Safe", weather: "Moderate" },
    Nov: { adv: "Cool weather", dis: "Storm chance", draw: "Delay possible", risk: "Medium", labour: "Available", material: "Safe", weather: "Good" },
    Dec: { adv: "Cool temperature", dis: "Minor rain", draw: "Holiday delay", risk: "Low", labour: "Available", material: "Safe", weather: "Cool" }
  };

  const [selectedMonth, setSelectedMonth] = useState(null);

  return (
    <div className="pca-page">
      <div className="pca-card">

        <h2 className="pca-title">🤖 AI Construction Period Advisor</h2>

        {/* Month Selection */}
        <div className="pca-months">
          {Object.keys(data).map((month) => (
            <div
              key={month}
              className={`pca-month 
                ${bestMonths.includes(month) ? "best" : ""} 
                ${selectedMonth === month ? "active" : ""}`}
              onClick={() => setSelectedMonth(month)}
            >
              {month}
            </div>
          ))}
        </div>

        {/* Recommended Section */}
        <div className="pca-static">
          <h3>🏆 AI Recommended Period</h3>
          <p><b>January, February, March</b></p>
        </div>

        {/* Dynamic Section */}
        {selectedMonth && data[selectedMonth] && (
          <div className="pca-dynamic">
            <h3>📅 Selected Month: {selectedMonth}</h3>

            <div className="pca-row">🌤 Advantage: {data[selectedMonth].adv}</div>
            <div className="pca-row">⚠ Disadvantage: {data[selectedMonth].dis}</div>
            <div className="pca-row">❌ Drawback: {data[selectedMonth].draw}</div>
            <div className="pca-row">📊 Risk: {data[selectedMonth].risk}</div>
            <div className="pca-row">👷 Labour: {data[selectedMonth].labour}</div>
            <div className="pca-row">🚚 Material: {data[selectedMonth].material}</div>
            <div className="pca-row">🌦 Weather: {data[selectedMonth].weather}</div>
          </div>
        )}

        {/* Navigation */}
        <div className="pca-navigation">
          {/* <button
            className="pca-btn back-btn"
            onClick={() => navigate("/costestimatee")}
          >
            ⬅ Back
          </button> */}

          <button
            className="pca-btn next-btn"
            onClick={() => navigate("/construction-previeww")}
          >
            Next ➜
          </button>
        </div>

      </div>
    </div>
  );
}