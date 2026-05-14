import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";
import "./ModelShow.css";

const API = "http://127.0.0.1:8000";

export default function ModelShow() {
  const { state } = useLocation();
  const navigate = useNavigate();

  const [allModels, setAllModels] = useState([]);
  const [filteredModels, setFilteredModels] = useState([]);
  const [selectedModel, setSelectedModel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Validate incoming data
  if (!state || !state.buildingType || !state.configType || !state.totalArea) {
    return (
      <div className="model-wrapper error">
        <h2>⚠️ Invalid Flow</h2>
        <button onClick={() => navigate(-1)}>← Go Back</button>
      </div>
    );
  }

  const {
    buildingType,
    configType,
    totalArea,
    rooms,
    userRules = {},
    score = 85,
    analysis = {},
    step2 = {},
    sessionId = null,
    subOption = configType,
    budget: prevBudget = "mid",
  } = state;

  const getBudgetFromSqft = (sqft) => {
    if (sqft < 800) return "low";
    if (sqft < 1400) return "mid";
    return "high";
  };
  const budget = prevBudget !== "mid" ? prevBudget : getBudgetFromSqft(totalArea);

  // Fetch models from backend
  useEffect(() => {
    const fetchModels = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await axios.get(`${API}/models`, {
          params: {
            sub_option: configType,
            budget: budget,
            limit: 200,
            offset: 0,
          },
        });
        let models = response.data.models || [];
        const minSqft = totalArea * 0.85;
        const maxSqft = totalArea * 1.15;
        models = models.filter(m => m.sqft >= minSqft && m.sqft <= maxSqft);
        models.sort((a, b) => Math.abs(a.sqft - totalArea) - Math.abs(b.sqft - totalArea));
        setAllModels(models);
        setFilteredModels(models);
      } catch (err) {
        console.error(err);
        setError("Could not load models. Make sure backend is running.");
      } finally {
        setLoading(false);
      }
    };
    fetchModels();
  }, [configType, budget, totalArea]);

  const handleSelect = (model) => setSelectedModel(model);

  // ✅ Save selected model to localStorage whenever it changes
  useEffect(() => {
    if (selectedModel) {
      localStorage.setItem("selectedModel", JSON.stringify(selectedModel));
    }
  }, [selectedModel]);

  const handleContinue = () => {
    if (!selectedModel) {
      alert("Please select a model first");
      return;
    }
    navigate("/interior-ai", {
      state: {
        subOption: configType,
        budget: budget,
        selectedModel: selectedModel,
        buildingType: buildingType,
        analysis: analysis,
        step2: step2,
        userRules: userRules,
        score: score,
        sessionId: sessionId,
        rooms: rooms,
        totalArea: totalArea,
        configType: configType,
      },
    });
  };

  if (loading) {
    return (
      <div className="model-wrapper loading">
        <div className="spinner"></div>
        <p>Loading matching designs...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="model-wrapper error">
        <h2>⚠️ {error}</h2>
        <button onClick={() => window.location.reload()}>Retry</button>
        <button onClick={() => navigate(-1)}>← Go Back</button>
      </div>
    );
  }

  if (filteredModels.length === 0) {
    return (
      <div className="model-wrapper error">
        <h2>😞 No matching designs found</h2>
        <p>We couldn't find house designs close to {totalArea} sq.ft for {configType}.</p>
        <button onClick={() => navigate(-1)}>← Modify Layout</button>
      </div>
    );
  }

  return (
    <div className="model-wrapper">
      <h2>
        {buildingType.toUpperCase()} – {configType} Models
      </h2>
      <p className="model-note">
        Showing {filteredModels.length} designs matching your layout (~{totalArea} sq.ft)
      </p>

      <div className="model-grid">
        {filteredModels.map((model) => (
          <div
            key={model.id}
            className={`model-card ${selectedModel?.id === model.id ? "active" : ""}`}
            onClick={() => handleSelect(model)}
          >
            <img
              src={`${API}/dataset-image?path=${encodeURIComponent(model.image_path)}`}
              alt={model.name}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = "/images/placeholder.jpg";
              }}
            />
            <h3>{model.name}</h3>
            <div className="model-meta">
              <span>📐 {model.sqft} sq.ft</span>
              <span>🏠 {model.floors} floor{model.floors > 1 ? "s" : ""}</span>
              <span className="vastu-badge" style={{ color: model.vastu_score >= 80 ? "#10b981" : "#f59e0b" }}>
                🧭 {model.vastu_score}%
              </span>
            </div>
          </div>
        ))}
      </div>

      {selectedModel && (
        <div className="continue-container">
          <button className="continue-btn" onClick={handleContinue}>
            Continue with {selectedModel.name} →
          </button>
        </div>
      )}
    </div>
  );
}