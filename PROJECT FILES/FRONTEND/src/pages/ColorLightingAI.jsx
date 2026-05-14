import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import "./ColorLighting.css";

const API = "http://127.0.0.1:8000";   // ✅ add this line

const AI_SUGGESTIONS = {
  "Living Room": { wall: "#f5f5f5", ceiling: "#ffffff", floor: "Light Wooden", lighting: "Warm LED" },
  "Kitchen":     { wall: "#fff3e0", ceiling: "#ffffff", floor: "Granite Grey", lighting: "Bright White LED" },
  "Master Bedroom": { wall: "#e3f2fd", ceiling: "#ffffff", floor: "Oak Wood", lighting: "Soft Warm Light" },
  "Bedroom":     { wall: "#e3f2fd", ceiling: "#ffffff", floor: "Oak Wood", lighting: "Soft Warm Light" },
  "Bedroom 2":   { wall: "#e3f2fd", ceiling: "#ffffff", floor: "Oak Wood", lighting: "Soft Warm Light" },
  "Bedroom 3":   { wall: "#e3f2fd", ceiling: "#ffffff", floor: "Oak Wood", lighting: "Soft Warm Light" },
  "Bathroom":    { wall: "#e0f7fa", ceiling: "#ffffff", floor: "Anti-Skid Tiles", lighting: "Cool White LED" },
};

export default function ColorLightingAI() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state || !state.roomsData) {
    return <h2>No Data (Invalid Flow)</h2>;
  }

  const {
    buildingType = "house",
    configType = "AI Generated",
    subOption,
    budget,
    selectedModel,
    userRules,
    score,
    sessionId,
    selectedInteriorImages,
    roomsData,
    colorInfo
  } = state;

  const [colorConfig, setColorConfig] = useState({});

  useEffect(() => {
    const initial = {};
    roomsData.forEach(room => {
      const suggestion = AI_SUGGESTIONS[room.name] || AI_SUGGESTIONS["Living Room"];
      initial[room.name] = {
        wall: suggestion.wall,
        ceiling: suggestion.ceiling,
        floor: suggestion.floor,
        lighting: suggestion.lighting,
        selectedImageUrl: selectedInteriorImages[room.name]?.url || null,
        selectedImageScore: selectedInteriorImages[room.name]?.score || 0
      };
    });
    setColorConfig(initial);
  }, [roomsData, selectedInteriorImages]);

  const handleChange = (roomName, field, value) => {
    setColorConfig(prev => ({
      ...prev,
      [roomName]: { ...prev[roomName], [field]: value }
    }));
  };

  const handleContinue = () => {
    navigate("/interior-preview", {
      state: {
        buildingType,
        configType,
        subOption,
        budget,
        selectedModel,
        userRules,
        score,
        sessionId,
        colorConfig,
        roomsData,
        selectedInteriorImages
      }
    });
  };

  return (
    <div className="color-wrapper">
      <h2>🎨 Color & Lighting Customization</h2>
      <p className="sub-text">Adjust colors and lighting for each room. Preview will update in next step.</p>

      {roomsData.map((room, idx) => {
        const config = colorConfig[room.name] || {};
        const selectedImg = config.selectedImageUrl;
        return (
          <div key={idx} className="color-card">
            <h3>{room.name}</h3>

            {selectedImg && (
              <div className="selected-interior-img">
                <img src={`${API}${selectedImg}`} alt={room.name} />
                <span className="score-badge" style={{ background: config.selectedImageScore >= 80 ? "#10b981" : "#f59e0b" }}>
                  {config.selectedImageScore}% match
                </span>
              </div>
            )}

            <div className="color-options-grid">
              <div className="option">
                <label>🎨 Wall Color</label>
                <input
                  type="color"
                  value={config.wall || "#ffffff"}
                  onChange={(e) => handleChange(room.name, "wall", e.target.value)}
                />
              </div>
              <div className="option">
                <label>☁️ Ceiling Color</label>
                <input
                  type="color"
                  value={config.ceiling || "#ffffff"}
                  onChange={(e) => handleChange(room.name, "ceiling", e.target.value)}
                />
              </div>
              <div className="option">
                <label>🪵 Floor Tone</label>
                <select
                  value={config.floor || "Light Wooden"}
                  onChange={(e) => handleChange(room.name, "floor", e.target.value)}
                >
                  <option>Light Wooden</option>
                  <option>Dark Wood</option>
                  <option>Granite Grey</option>
                  <option>Marble White</option>
                  <option>Anti-Skid Tiles</option>
                </select>
              </div>
              <div className="option">
                <label>💡 Lighting</label>
                <select
                  value={config.lighting || "Warm LED"}
                  onChange={(e) => handleChange(room.name, "lighting", e.target.value)}
                >
                  <option>Warm LED</option>
                  <option>Cool White LED</option>
                  <option>Soft Warm Light</option>
                  <option>Ambient Lighting</option>
                  <option>Bright White LED</option>
                </select>
              </div>
            </div>
          </div>
        );
      })}

      <div className="btn-row">
        <button className="back-btn" onClick={() => navigate(-1)}>← Back</button>
        <button className="generate-btn" onClick={handleContinue}>Preview Interior →</button>
      </div>
    </div>
  );
}