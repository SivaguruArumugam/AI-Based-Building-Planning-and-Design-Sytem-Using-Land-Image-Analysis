import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./Step4.css";

export default function Step4Custom() {
  const { state } = useLocation();
  const navigate = useNavigate();

  // ─────────────────────────────────────────────────────────────
  // SAFE GUARD: If state is missing, go back with message
  // ─────────────────────────────────────────────────────────────
  if (!state) {
    return (
      <div className="step4-wrapper">
        <h2>⚠️ Missing Information</h2>
        <p>Please complete previous steps first.</p>
        <button onClick={() => navigate("/")}>Go to Home</button>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // 1. TOTAL LAND AREA – from multiple possible sources
  //    (Step1 analysis, Step2 totalArea, direct sqft, etc.)
  // ─────────────────────────────────────────────────────────────
  const totalLandArea = 
    state.area ||               // direct from Step1 if passed
    state.totalLandArea ||      // explicit prop
    state.sqft ||               // from analysis.sqft
    state.analysis?.sqft ||     // analysis object from Step2/3
    state.totalArea ||          // from Step2 -> Step3
    0;

  if (!totalLandArea || totalLandArea <= 0) {
    return (
      <div className="step4-wrapper">
        <h2>⚠️ Land Area Not Detected</h2>
        <p>Please go back to Step 1 and upload land image or map.</p>
        <button onClick={() => navigate(-1)}>← Go Back</button>
      </div>
    );
  }

  const buildingType = state.buildingType || "house";

  // ─────────────────────────────────────────────────────────────
  // 2. FIXED BHK FROM STEP2 (forced by soil eligibility)
  // ─────────────────────────────────────────────────────────────
  const forcedSubOption = state.subOption; // "1BHK", "2BHK", "3BHK"

  if (!forcedSubOption) {
    return (
      <div className="step4-wrapper">
        <h2>⚠️ BHK Configuration Missing</h2>
        <p>Please complete Step 2 (BHK selection) first.</p>
        <button onClick={() => navigate(-1)}>← Go Back</button>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // BUILDING CONFIGURATION – Only house is fully supported
  // ─────────────────────────────────────────────────────────────
  const BUILDING_CONFIG = {
    house: {
      options: ["1BHK", "2BHK", "3BHK"],
      generate: (type) => {
        if (type === "1BHK") {
          return [
            { id: 1, name: "Hall", width: 12, height: 10, required: true },
            { id: 2, name: "Kitchen", width: 8, height: 8, required: true },
            { id: 3, name: "Bedroom", width: 10, height: 10 },
            { id: 4, name: "Bathroom", width: 6, height: 6, required: true }
          ];
        }
        if (type === "2BHK") {
          return [
            { id: 1, name: "Hall", width: 15, height: 12, required: true },
            { id: 2, name: "Kitchen", width: 10, height: 10, required: true },
            { id: 3, name: "Bedroom", width: 10, height: 10 },
            { id: 4, name: "Bedroom", width: 10, height: 10 },
            { id: 5, name: "Bathroom", width: 6, height: 6, required: true }
          ];
        }
        // 3BHK
        return [
          { id: 1, name: "Hall", width: 16, height: 12, required: true },
          { id: 2, name: "Kitchen", width: 10, height: 10, required: true },
          { id: 3, name: "Bedroom", width: 10, height: 10 },
          { id: 4, name: "Bedroom", width: 10, height: 10 },
          { id: 5, name: "Bedroom", width: 10, height: 10 },
          { id: 6, name: "Bathroom", width: 6, height: 6, required: true }
        ];
      }
    },
    // Fallbacks for other types (not used now, but prevent crash)
    office: { options: [], generate: () => [] },
    factory: { options: [], generate: () => [] },
    apartment: { options: [], generate: () => [] },
    hospital: { options: [], generate: () => [] }
  };

  const config = BUILDING_CONFIG[buildingType];
  if (!config || config.options.length === 0) {
    return (
      <div className="step4-wrapper">
        <h2>❌ Unsupported Building Type</h2>
        <p>Only house layouts are available at the moment.</p>
        <button onClick={() => navigate(-1)}>← Go Back</button>
      </div>
    );
  }

  // Ensure forced option exists in config.options
  if (!config.options.includes(forcedSubOption)) {
    return (
      <div className="step4-wrapper">
        <h2>⚠️ Invalid BHK Configuration</h2>
        <p>Selected {forcedSubOption} is not available for {buildingType}.</p>
        <button onClick={() => navigate(-1)}>← Go Back</button>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // STATE – Locked to forcedSubOption (no user toggle allowed)
  // ─────────────────────────────────────────────────────────────
  const [rooms, setRooms] = useState(() => config.generate(forcedSubOption));

  // If forcedSubOption changes externally (should not), re-generate rooms
  useEffect(() => {
    setRooms(config.generate(forcedSubOption));
  }, [forcedSubOption]);

  // ─────────────────────────────────────────────────────────────
  // AREA CALCULATIONS
  // ─────────────────────────────────────────────────────────────
  const totalUsed = rooms.reduce((sum, r) => sum + (r.width * r.height), 0);
  const remaining = Math.max(totalLandArea - totalUsed, 0);
  const isInvalid = totalUsed > totalLandArea;

  const updateRoom = (id, field, value) => {
    const safeValue = Math.max(1, Number(value) || 1);
    setRooms(prev =>
      prev.map(room =>
        room.id === id ? { ...room, [field]: safeValue } : room
      )
    );
  };

  const deleteRoom = (id) => {
    const room = rooms.find(r => r.id === id);
    if (room?.required) return;
    setRooms(rooms.filter(r => r.id !== id));
  };

  const addRoom = () => {
    setRooms([
      ...rooms,
      { id: Date.now(), name: "New Room", width: 10, height: 10 }
    ]);
  };

  const handleGenerate = () => {
    if (isInvalid) return;
    navigate("/step4-preview", {
      state: {
        rooms,
        buildingType,
        configType: forcedSubOption,
        totalLandArea
      }
    });
  };

  return (
    <div className="step4-wrapper">
      <h2>{buildingType.toUpperCase()} Layout Customization</h2>

      {/* Show locked BHK info */}
      <div className="lock-info">
        ✅ BHK fixed to <strong>{forcedSubOption}</strong> (based on your soil eligibility from Step 2)
      </div>

      <div className="area-info">
        <p>Total Land: {totalLandArea.toLocaleString()} sq.ft &nbsp;|&nbsp;
           Used: {totalUsed.toLocaleString()} sq.ft &nbsp;|&nbsp;
           Remaining: {remaining.toLocaleString()} sq.ft</p>
      </div>

      {isInvalid && (
        <p className="error-text">⚠️ Exceeded land area — reduce room sizes</p>
      )}

      {/* Room editor list */}
      {rooms.map(room => (
        <div key={room.id} className="room-edit">
          <h4>{room.name}</h4>
          <input
            type="number"
            value={room.width}
            onChange={e => updateRoom(room.id, "width", e.target.value)}
          />
          <span> ft × </span>
          <input
            type="number"
            value={room.height}
            onChange={e => updateRoom(room.id, "height", e.target.value)}
          />
          <span> ft</span>
          {!room.required && (
            <button onClick={() => deleteRoom(room.id)} className="delete-btn">
              🗑 Delete
            </button>
          )}
        </div>
      ))}

      <div className="add-room">
        <button onClick={addRoom}>+ Add Room</button>
      </div>

      <button
        className={`generate-btn ${isInvalid ? "disabled" : ""}`}
        disabled={isInvalid}
        onClick={handleGenerate}
      >
        Generate 2D & 3D →
      </button>
    </div>
  );
}