import { useLocation, useNavigate } from "react-router-dom";
import { useState, useMemo } from "react";
import "./Step2_2D.css";

export default function Step2_2D_Customize() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state || !state.rooms || !state.area || !state.detectedBuildingType) {
    return <h2 style={{ textAlign: "center" }}>Invalid Customize Flow</h2>;
  }

  const {
    rooms: initialRooms,
    area: originalArea,
    detectedBuildingType,
    preview
  } = state;

  const [rooms, setRooms] = useState(initialRooms);
  const [newRoomName, setNewRoomName] = useState("");
  const [newRoomWidth, setNewRoomWidth] = useState("");
  const [newRoomHeight, setNewRoomHeight] = useState("");

  // -----------------------------
  // Update Room Size
  // -----------------------------
  const updateRoom = (index, field, value) => {
    const updated = [...rooms];
    updated[index] = {
      ...updated[index],
      [field]: Number(value)
    };
    setRooms(updated);
  };

  // -----------------------------
  // Delete Room
  // -----------------------------
  const deleteRoom = (index) => {
    const updated = rooms.filter((_, i) => i !== index);
    setRooms(updated);
  };

  // -----------------------------
  // Add New Room
  // -----------------------------
  const addRoom = () => {
    if (!newRoomName || !newRoomWidth || !newRoomHeight) return;

    setRooms([
      ...rooms,
      {
        name: newRoomName,
        width: Number(newRoomWidth),
        height: Number(newRoomHeight)
      }
    ]);

    setNewRoomName("");
    setNewRoomWidth("");
    setNewRoomHeight("");
  };

  // -----------------------------
  // Calculate Area
  // -----------------------------
  const currentArea = useMemo(() => {
    return rooms.reduce((sum, r) => sum + r.width * r.height, 0);
  }, [rooms]);

  const balanceArea = originalArea - currentArea;

  // -----------------------------
  // Smart Suggestions (Dynamic)
  // -----------------------------
  const suggestions = useMemo(() => {
    if (balanceArea === 0) return null;

    if (balanceArea > 0) {
      if (balanceArea < 80) {
        return `You still have ${balanceArea} sq.ft. Consider increasing an existing room size.`;
      }

      return `You have ${balanceArea} sq.ft remaining. You can add a small ${getSuggestedRoom(
        detectedBuildingType
      )}.`;
    }

    return `You exceeded the original area by ${Math.abs(
      balanceArea
    )} sq.ft. Reduce some room sizes.`;
  }, [balanceArea, detectedBuildingType]);

  return (
    <div className="twoD-wrapper">
      <div className="twoD-card">

        <h2>Customize 2D Layout</h2>

        {/* Existing Rooms */}
        {rooms.map((room, index) => (
          <div key={index} className="room-edit">

            <div className="room-header">
              <h4>{room.name}</h4>
              <button
                className="delete-room-btn"
                onClick={() => deleteRoom(index)}
              >
                ✕
              </button>
            </div>

            <div className="room-inputs">
              <input
                type="number"
                value={room.width}
                onChange={(e) =>
                  updateRoom(index, "width", e.target.value)
                }
              />
              <span>ft ×</span>
              <input
                type="number"
                value={room.height}
                onChange={(e) =>
                  updateRoom(index, "height", e.target.value)
                }
              />
              <span>ft</span>
            </div>

          </div>
        ))}

        {/* Add New Room */}
        <div className="add-room-box">
          <h3>Add New Room</h3>

          <input
            placeholder="Room Name"
            value={newRoomName}
            onChange={(e) => setNewRoomName(e.target.value)}
          />

          <input
            type="number"
            placeholder="Width (ft)"
            value={newRoomWidth}
            onChange={(e) => setNewRoomWidth(e.target.value)}
          />

          <input
            type="number"
            placeholder="Height (ft)"
            value={newRoomHeight}
            onChange={(e) => setNewRoomHeight(e.target.value)}
          />

          <button onClick={addRoom}>Add Room</button>
        </div>

        {/* Area Summary */}
        <div className="area-summary">
          <p><b>Original Area:</b> {originalArea} sq.ft</p>
          <p><b>Current Area:</b> {currentArea} sq.ft</p>

          {suggestions && (
            <p className="area-suggestion">
              💡 {suggestions}
            </p>
          )}
        </div>

        {/* Navigation */}
        <div className="btn-row">
          <button
            onClick={() =>
              navigate("/step2-2d", {
                state: {
                  ...state,
                  rooms,
                  area: currentArea
                }
              })
            }
          >
            Regenerate 2D
          </button>

          <button
            onClick={() =>
              navigate("/step2-2d/preview3d", {
                state: {
                  rooms,
                  area: currentArea,
                  detectedBuildingType,
                  preview
                }
              })
            }
          >
            Generate 3D
          </button>
        </div>

      </div>
    </div>
  );
}

// -----------------------------
// Building-Type-Based Suggestion
// -----------------------------
function getSuggestedRoom(type) {
  switch (type.toLowerCase()) {
    case "house":
      return "Bedroom or Store Room";
    case "hospital":
      return "Patient Room or Wash Area";
    case "office":
      return "Cabin or Meeting Room";
    case "factory":
      return "Storage or Utility Area";
    case "apartment":
      return "Common Utility Space";
    default:
      return "Utility Room";
  }
}