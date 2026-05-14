import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import "./InteriorPreview.css";

const API = "http://127.0.0.1:8000";

export default function InteriorPreview() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state) return <h2>No Interior Data Found</h2>;

  const { buildingType, configType, roomsData, colorConfig, selectedInteriorImages } = state;

  // Per-room state for AI regenerated images
  const [roomImages, setRoomImages] = useState(() => {
    const initial = {};
    roomsData.forEach((room) => {
      const originalUrl = selectedInteriorImages?.[room.name]?.url || colorConfig[room.name]?.selectedImageUrl;
      initial[room.name] = {
        currentUrl: originalUrl ? `${API}${originalUrl}` : null,
        isLoading: false,
      };
    });
    return initial;
  });

  const handleRegenerate = async (roomName, wallColor) => {
    setRoomImages((prev) => ({
      ...prev,
      [roomName]: { ...prev[roomName], isLoading: true },
    }));

    try {
      const currentImageUrl = roomImages[roomName].currentUrl;
      if (!currentImageUrl) {
        alert("No image available for this room.");
        return;
      }

      const editPrompt = `change wall color to ${wallColor}, keep the room layout and furniture`;

      const response = await axios.post(`${API}/edit-room-style`, {
        image_url: currentImageUrl,
        edit_instruction: editPrompt,
        room_id: roomName,
      });

      if (response.data.status === "success") {
        setRoomImages((prev) => ({
          ...prev,
          [roomName]: {
            currentUrl: response.data.edited_image_url,
            isLoading: false,
          },
        }));
      } else {
        alert("AI regeneration failed. Please try again.");
        setRoomImages((prev) => ({
          ...prev,
          [roomName]: { ...prev[roomName], isLoading: false },
        }));
      }
    } catch (error) {
      console.error(error);
      alert("Error contacting AI service.");
      setRoomImages((prev) => ({
        ...prev,
        [roomName]: { ...prev[roomName], isLoading: false },
      }));
    }
  };

  return (
    <div className="interior-wrapper">
      <h2>{buildingType.toUpperCase()} Updated Interior</h2>
      <h4>{configType}</h4>

      {roomsData.map((room, idx) => {
        const config = colorConfig[room.name] || {};
        const wallColor = config.wall || "#ffffff";
        const ceilingColor = config.ceiling || "#f5f5f5";
        const floorType = config.floor || "Light Wooden";
        const lighting = config.lighting || "Warm LED";

        const roomImageData = roomImages[room.name] || {};
        const currentDisplayUrl = roomImageData.currentUrl;
        const isLoading = roomImageData.isLoading || false;

        return (
          <div key={idx} className="room-preview-card">
            <h3>{room.name}</h3>

            {/* Ceiling color bar (prominent) */}
            <div
              className="ceiling-bar"
              style={{ backgroundColor: ceilingColor, height: "16px", borderRadius: "8px 8px 0 0" }}
            />

            {/* Image container with wall color background + overlay */}
            <div
              className="preview-image-container"
              style={{
                backgroundColor: wallColor,
                position: "relative",
                borderRadius: "0 0 12px 12px",
                overflow: "hidden",
              }}
            >
              {currentDisplayUrl ? (
                <img
                  src={currentDisplayUrl}
                  alt={room.name}
                  className="preview-image"
                />
              ) : (
                <div className="no-image-placeholder">No image selected</div>
              )}
              {/* Stronger wall color overlay */}
              <div
                className="wall-color-overlay"
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  backgroundColor: wallColor,
                  opacity: 0.4,
                  pointerEvents: "none",
                  mixBlendMode: "multiply",
                }}
              />
            </div>

            {/* Details */}
            <div className="preview-details">
              <p><strong>🪵 Floor:</strong> {floorType}</p>
              <p><strong>💡 Lighting:</strong> {lighting}</p>
              <p>
                <strong>🎨 Wall Color:</strong>
                <span className="color-swatch" style={{ backgroundColor: wallColor }}>{wallColor}</span>
              </p>
              <p>
                <strong>☁️ Ceiling Color:</strong>
                <span className="color-swatch" style={{ backgroundColor: ceilingColor }}>{ceilingColor}</span>
              </p>
            </div>

            {/* AI Regenerate Button */}
            <div className="regenerate-wrapper">
              <button
                className="regenerate-btn"
                onClick={() => handleRegenerate(room.name, wallColor)}
                disabled={isLoading}
              >
                {isLoading ? "🎨 Generating..." : "✨ Generate with AI"}
              </button>
            </div>
          </div>
        );
      })}

      <div className="btn-row">
        <button className="back-btn" onClick={() => navigate(-1)}>← Back</button>
        <button
          className="next-btn"
          onClick={() => navigate("/cost-estimation", { state: { ...state } })}
        >
          Next → Cost Estimation
        </button>
      </div>
    </div>
  );
}