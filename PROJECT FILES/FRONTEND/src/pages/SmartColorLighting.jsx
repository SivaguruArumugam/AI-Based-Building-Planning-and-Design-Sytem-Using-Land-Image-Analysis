import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import "./SmartColorLighting.css";

export default function SmartColorLighting() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state) return <h2>No Data</h2>;

  const { buildingType, configType, floorsData } = state;

  const [selectedConfig, setSelectedConfig] = useState({});
  const [updatedFloors, setUpdatedFloors] = useState(floorsData);

  const AI_SUGGESTIONS = {
    Hall: { wall: "#f5f5f5", ceiling: "#ffffff", floor: "Light Wooden", lighting: "Warm LED" },
    Kitchen: { wall: "#fff3e0", ceiling: "#ffffff", floor: "Granite Grey", lighting: "Bright White LED" },
    Bedroom: { wall: "#e3f2fd", ceiling: "#ffffff", floor: "Oak Wood", lighting: "Soft Warm Light" },
    Bathroom: { wall: "#e0f7fa", ceiling: "#ffffff", floor: "Anti-Skid Tiles", lighting: "Cool White LED" }
  };

  const handleChange = (floorName, roomName, field, value) => {
    setSelectedConfig({
      ...selectedConfig,
      [floorName + "_" + roomName]: {
        ...selectedConfig[floorName + "_" + roomName],
        [field]: value
      }
    });
  };

  const handleDeleteFurniture = (floorIndex, roomIndex, itemIndex) => {
    const updated = [...updatedFloors];
    updated[floorIndex].rooms[roomIndex].furniture.splice(itemIndex, 1);
    setUpdatedFloors(updated);
  };

  const handleGenerate = () => {
    navigate("/interior-preview2D", {
      state: {
        buildingType,
        configType,
        floorsData: updatedFloors,
        colorConfig: selectedConfig
      }
    });
  };

  return (
    <div className="smart-color-wrapper">
      <h2>AI Color & Lighting Customization</h2>

      {updatedFloors.map((floor, floorIndex) => (
        <div key={floorIndex} className="smart-floor-section">
          <h2>{floor.floorName}</h2>

          {floor.rooms.map((room, roomIndex) => {
            const suggestion = AI_SUGGESTIONS[room.name] || {};

            return (
              <div key={roomIndex} className="smart-color-card">
                <h3>{room.name}</h3>

                <div className="smart-color-options">
                  <label>Wall Color</label>
                  <input
                    type="color"
                    defaultValue={suggestion.wall || "#ffffff"}
                    onChange={(e) =>
                      handleChange(floor.floorName, room.name, "wall", e.target.value)
                    }
                  />

                  <label>Ceiling Color</label>
                  <input
                    type="color"
                    defaultValue={suggestion.ceiling || "#ffffff"}
                    onChange={(e) =>
                      handleChange(floor.floorName, room.name, "ceiling", e.target.value)
                    }
                  />

                  <label>Floor Tone</label>
                  <select
                    defaultValue={suggestion.floor}
                    onChange={(e) =>
                      handleChange(floor.floorName, room.name, "floor", e.target.value)
                    }
                  >
                    <option>Light Wooden</option>
                    <option>Dark Wood</option>
                    <option>Granite Grey</option>
                    <option>Marble White</option>
                  </select>

                  <label>Lighting</label>
                  <select
                    defaultValue={suggestion.lighting}
                    onChange={(e) =>
                      handleChange(floor.floorName, room.name, "lighting", e.target.value)
                    }
                  >
                    <option>Warm LED</option>
                    <option>Cool White LED</option>
                    <option>Soft Warm Light</option>
                    <option>Ambient Lighting</option>
                  </select>
                </div>

                {/* Furniture Delete Section */}
                <div className="smart-delete-section">
                  <h4>Furniture</h4>
                  <div className="smart-furniture-delete-grid">
                    {room.furniture.map((item, itemIndex) => (
                      <div key={itemIndex} className="smart-delete-card">
                        <span>{item}</span>
                        <button
                          onClick={() =>
                            handleDeleteFurniture(floorIndex, roomIndex, itemIndex)
                          }
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      ))}

      <div className="smart-btn-row">
        <button className="smart-generate-btn" onClick={handleGenerate}>
          Generate Updated Interior
        </button>
      </div>
    </div>
  );
}