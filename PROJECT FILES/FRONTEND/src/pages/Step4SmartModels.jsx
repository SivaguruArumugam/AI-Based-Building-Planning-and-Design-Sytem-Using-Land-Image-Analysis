import { useState, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./Step4SmartModels.css";

export default function Step4SmartModels() {

  const navigate = useNavigate();
  const { state } = useLocation();

  if (!state) {
    return (
      <div className="smart-wrapper">
        <h2>Invalid Flow. Restart</h2>
        <button onClick={() => navigate("/")}>Go Home</button>
      </div>
    );
  }

  const {
    rooms = [],
    area = 1000,
    detectedBuildingType = "house",
    preview
  } = state;

  const [budgetTier, setBudgetTier] = useState("standard");
  const [selectedModel, setSelectedModel] = useState(null);

  /* 🔥 NORMALIZE ROOM */
  const normalizeRoom = (name) => {
    const n = name?.toLowerCase() || "";

    if (n.includes("hall")) return "Hall";
    if (n.includes("kitchen")) return "Kitchen";
    if (n.includes("bed")) return "Bedroom";
    if (n.includes("bath")) return "Bathroom";

    if (n.includes("work")) return "Work Area";
    if (n.includes("conf")) return "Conference";
    if (n.includes("recep")) return "Reception";

    return "Hall";
  };

  /* 🔥 BUILDING BASE MODEL LOGIC */
  const MODEL_LIBRARY = {
    house: [
      { type: "compact", minArea: 400, maxArea: 900 },
      { type: "family", minArea: 800, maxArea: 1500 },
      { type: "villa", minArea: 1400, maxArea: 3000 }
    ],

    office: [
      { type: "startup", minArea: 500, maxArea: 1200 },
      { type: "corporate", minArea: 1200, maxArea: 5000 }
    ],

    factory: [
      { type: "small-unit", minArea: 1000, maxArea: 5000 },
      { type: "industrial", minArea: 5000, maxArea: 20000 }
    ],

    hospital: [
      { type: "clinic", minArea: 800, maxArea: 2000 },
      { type: "multi-speciality", minArea: 2000, maxArea: 10000 }
    ]
  };

  /* 🔥 GENERATE ONLY RELEVANT MODELS */
  const filteredModels = useMemo(() => {

    const buildingModels =
      MODEL_LIBRARY[detectedBuildingType] || MODEL_LIBRARY.house;

    const normalizedRooms = rooms.map(r => normalizeRoom(r.name));

    return buildingModels
      .filter(model => area >= model.minArea && area <= model.maxArea)
      .map((model, index) => {

        let budget;

        if (model.type.includes("compact") || model.type.includes("startup")) {
          budget = "standard";
        } else if (model.type.includes("family") || model.type.includes("corporate")) {
          budget = "premium";
        } else {
          budget = "luxury";
        }

        return {
          id: index + 1,
          name: `${model.type.toUpperCase()} MODEL`,
          thumbnail: preview || "/images/hous.jpg",
          layout2D: preview || "/preview/2d-sample.jpg",
          layout3D: "/preview/3d-sample.jpg",
          rooms: normalizedRooms,
          budget
        };
      })
      .filter(model => model.budget === budgetTier);

  }, [rooms, area, detectedBuildingType, budgetTier, preview]);

  const handleNext = () => {
    if (!selectedModel) return;

    navigate("/interior-2D", {
      state: {
        ...state,
        selectedModel,
        budgetTier
      }
    });
  };

  return (
    <div className="smart-wrapper">

      <h2 className="smart-title">
        AI Suggested Models (Based on Your Plan)
      </h2>

      {/* 🔥 BUDGET */}
      <div className="budget-tier-box">
        {["standard", "premium", "luxury"].map(tier => (
          <button
            key={tier}
            className={`tier-btn ${budgetTier === tier ? "tier-active" : ""}`}
            onClick={() => {
              setBudgetTier(tier);
              setSelectedModel(null);
            }}
          >
            {tier.toUpperCase()}
          </button>
        ))}
      </div>

      {/* 🔥 MODELS */}
      <div className="smart-model-grid">
        {filteredModels.length === 0 ? (
          <p>No matching models for your area</p>
        ) : (
          filteredModels.map(model => (
            <div
              key={model.id}
              className={`smart-model-card ${
                selectedModel?.id === model.id ? "smart-active" : ""
              }`}
              onClick={() => setSelectedModel(model)}
            >
              <img src={model.thumbnail} alt={model.name} />
              <h4>{model.name}</h4>
              <p>{model.rooms.join(", ")}</p>
            </div>
          ))
        )}
      </div>

      {/* 🔥 PREVIEW */}
      {selectedModel && (
        <div className="smart-preview-section">

          <h3>Preview Based on Your Plan</h3>

          <div className="smart-preview-grid">

            <div className="smart-preview-box">
              <h4>2D Layout</h4>
              <img src={selectedModel.layout2D} alt="2D" />
            </div>

            <div className="smart-preview-box">
              <h4>3D View</h4>
              <img src={selectedModel.layout3D} alt="3D" />
            </div>

          </div>

          <button className="smart-next-btn" onClick={handleNext}>
            Continue →
          </button>

        </div>
      )}

    </div>
  );
}