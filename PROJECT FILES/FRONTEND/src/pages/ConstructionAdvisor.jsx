import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ConstructionAdvisor.css";

export default function ConstructionAdvisor() {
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
    <div className="advisor-page">
      <div className="advisor-card">

        <h2 className="advisor-title">🤖 AI Construction Period Advisor</h2>

        {/* Month Selection */}
        <div className="advisor-months">
          {Object.keys(data).map((month) => (
            <div
              key={month}
              className={`advisor-month 
                ${bestMonths.includes(month) ? "best" : ""} 
                ${selectedMonth === month ? "active" : ""}`}
              onClick={() => setSelectedMonth(month)}
            >
              {month}
            </div>
          ))}
        </div>

        {/* Recommended Section */}
        <div className="advisor-static">
          <h3>🏆 AI Recommended Period</h3>
          <p><b>January, February, March</b></p>
        </div>

        {/* Dynamic Section */}
        {selectedMonth && data[selectedMonth] && (
          <div className="advisor-dynamic">
            <h3>📅 Selected Month: {selectedMonth}</h3>

            <div className="advisor-row">🌤 Advantage: {data[selectedMonth].adv}</div>
            <div className="advisor-row">⚠ Disadvantage: {data[selectedMonth].dis}</div>
            <div className="advisor-row">❌ Drawback: {data[selectedMonth].draw}</div>
            <div className="advisor-row">📊 Risk: {data[selectedMonth].risk}</div>
            <div className="advisor-row">👷 Labour: {data[selectedMonth].labour}</div>
            <div className="advisor-row">🚚 Material: {data[selectedMonth].material}</div>
            <div className="advisor-row">🌦 Weather: {data[selectedMonth].weather}</div>
          </div>
        )}

        {/* CORRECT NAVIGATION */}
        <div className="advisor-navigation">
          <button
            className="advisor-btn back-btn"
            onClick={() => navigate("/")}
          >
            ⬅ Back
          </button>

          <button
            className="advisor-btn next-btn"
            onClick={() => navigate("/success")}
          >
            Next ➜
          </button>
        </div>

      </div>
    </div>
  );
}///CONSTRUCTIONADVISIOR