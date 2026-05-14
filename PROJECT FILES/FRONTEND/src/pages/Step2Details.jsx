import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Step2Details.css";

import house from "../assets/images/house.jpg";

const API = "http://127.0.0.1:8000";

const SOIL_UI = {
  "Red Soil":      { grade: "A",  score: 85 },
  "Black Soil":    { grade: "C",  score: 45 },
  "Clay Soil":     { grade: "B",  score: 60 },
  "Sandy Soil":    { grade: "D",  score: 35 },
  "Laterite Soil": { grade: "B+", score: 70 },
};

const getSoilTier = (score) =>
  score >= 75 ? "high" : score >= 50 ? "medium" : "low";

// BHK options (always shown)
const BHK_OPTIONS = [
  { key: "1BHK", label: "1 BHK" },
  { key: "2BHK", label: "2 BHK" },
  { key: "3BHK", label: "3 BHK" },
];

// Floor options (G+1, G+2, G+3) – shown after BHK selection
const FLOOR_OPTIONS = [
  { key: "G+1", label: "G+1", floors: 1 },
  { key: "G+2", label: "G+2", floors: 2 },
  { key: "G+3", label: "G+3", floors: 3 },
];

const BUDGET_TIERS = [
  { key: "low",  label: "Economy",  qualityLabel: "Economy",  desc: "Basic finishes, functional" },
  { key: "mid",  label: "Standard", qualityLabel: "Standard", desc: "Mid-range quality & fittings" },
  { key: "high", label: "Luxury",   qualityLabel: "Luxury",   desc: "Premium materials & design"  },
];

const scoreClass = (s) =>
  s >= 80 ? "score-a" : s >= 65 ? "score-b" : s >= 50 ? "score-c" : "score-d";

export default function Step2Details() {
  const navigate = useNavigate();
  const { state } = useLocation();

  if (!state?.analysis) {
    return <div className="s2-error">❌ Invalid flow — please start from Step 1.</div>;
  }

  const analysis  = state.analysis;
  const sessionId = state.sessionId || null;
  const soil      = analysis.soil  || "Red Soil";
  const sqft      = analysis.sqft  || 0;
  const risk      = analysis.risk  || "Medium";
  const sp        = SOIL_UI[soil]  || { grade: "B", score: 60 };
  const soilScore = sp.score;
  const soilTier  = getSoilTier(soilScore);

  // State
  const [selectedBHK, setSelectedBHK] = useState("");
  const [selectedFloor, setSelectedFloor] = useState("");
  const [budget, setBudget] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [soilOpen, setSoilOpen] = useState(true);

  // Determine which floor options are allowed based on soil score
  const getAllowedFloors = () => {
    if (soilScore < 50) return ["G+1"];
    if (soilScore >= 50 && soilScore < 75) return ["G+1", "G+2"];
    return ["G+1", "G+2", "G+3"];
  };
  const allowedFloorKeys = getAllowedFloors();

  // Auto-select first allowed floor when BHK changes (but only if a floor is not already set)
  useEffect(() => {
    if (selectedBHK && allowedFloorKeys.length > 0) {
      // If current selected floor is not allowed, reset to first allowed
      if (!allowedFloorKeys.includes(selectedFloor)) {
        setSelectedFloor(allowedFloorKeys[0]);
      }
    } else if (!selectedBHK) {
      setSelectedFloor(""); // clear floor when BHK unselected
    }
  }, [selectedBHK, allowedFloorKeys, selectedFloor]);

  // Reset floor when BHK changes
  const handleBHKSelect = (bhkKey) => {
    setSelectedBHK(bhkKey);
    setSelectedFloor(""); // will be set by useEffect
    setResult(null);
  };

  const handleAnalyze = async () => {
    if (!selectedBHK || !selectedFloor || !budget) {
      setError("Please select BHK, floor configuration (G+1/G+2/G+3), and budget.");
      return;
    }
    setError(""); setLoading(true); setResult(null);
    try {
      const form = new FormData();
      form.append("step1Json",    JSON.stringify(analysis));
      form.append("buildingType", "house");
      form.append("budget",       budget);
      form.append("subOption",    selectedBHK);   // Backend expects BHK (1BHK/2BHK/3BHK)
      if (sessionId) form.append("sessionId", sessionId);
      const res = await axios.post(`${API}/analyze-step2`, form);
      setResult({ ...res.data, budget, subOption: selectedBHK, selectedFloor });
    } catch (err) {
      setError(err.response?.data?.detail || "Analysis failed. Please retry.");
    }
    setLoading(false);
  };

  const goToStep3 = () => {
    const qualityLabel = BUDGET_TIERS.find(t => t.key === budget)?.qualityLabel || "Standard";
    navigate("/step3", {
      state: {
        totalArea:   sqft,
        buildingType:"house",
        subOption:   selectedBHK,
        quality:     qualityLabel,
        soil,
        risk,
        analysis,
        step2Result: result,
        sessionId:   result?.sessionId || sessionId,
        selectedFloor, // Pass floor selection for future backend usage
      },
    });
  };

  const val = (v, u = "") => (v == null || v === "" ? "—" : `${v}${u}`);

  const tierMeta = {
    low:    { label: "Low Soil",    color: "#ef4444", bg: "rgba(239,68,68,.12)" },
    medium: { label: "Medium Soil", color: "#f59e0b", bg: "rgba(245,158,11,.12)" },
    high:   { label: "High Soil",   color: "#10b981", bg: "rgba(16,185,129,.12)" },
  }[soilTier];

  const floorInfo = FLOOR_OPTIONS.find(f => f.key === selectedFloor);

  return (
    <div className="s2-wrap">

      <div className="s2-header">
        <h1>🏗 Step 2 — House Configuration</h1>
        <p>BHK selection · Floor options based on soil · Budget → AI decision</p>
      </div>

      {/* LAND SUMMARY */}
      <section className="s2-section">
        <h2 className="s2-section-title">📋 Land Summary</h2>
        <div className="summary-grid">
          {[
            ["📏 Area",       sqft ? `${Number(sqft).toLocaleString()} sq.ft` : "—"],
            ["📐 m²",         val(analysis.area_m2, " m²")],
            ["🌱 Soil",       soil],
            ["⚠️ Risk",       risk],
            ["🏗 Foundation", val(analysis.foundation)],
            ["🌧 Rainfall",   val(analysis.rainfall)],
            ["🌿 NDVI",       val(analysis.ndvi)],
            ["⛰ Elevation",  val(analysis.elevation, " m")],
          ].map(([lbl, v]) => (
            <div className="sum-item" key={lbl}>
              <span className="sum-lbl">{lbl}</span>
              <span className="sum-val">{v}</span>
            </div>
          ))}
        </div>
      </section>

      {/* SOIL DEEP ANALYSIS */}
      <section className="s2-section soil-section">
        <button className="s2-section-title collapsible" onClick={() => setSoilOpen(!soilOpen)}>
          🔬 Soil Deep Analysis
          <span className={`soil-grade-badge grade-${sp.grade.replace("+","p")}`}>Grade {sp.grade}</span>
          <span className="soil-tier-badge" style={{ background: tierMeta.bg, color: tierMeta.color, border:`1px solid ${tierMeta.color}44` }}>
            {tierMeta.label}
          </span>
          <span className="collapse-arrow">{soilOpen ? "▲" : "▼"}</span>
        </button>
        {soilOpen && (
          <div className="soil-body">
            <div className="score-bar-wrap">
              <div className="score-bar-label">
                <span>Soil Strength Score</span>
                <span className={`score-num ${scoreClass(soilScore)}`}>{soilScore} / 100</span>
              </div>
              <div className="score-bar-track">
                <div className={`score-bar-fill ${scoreClass(soilScore)}`} style={{ width:`${soilScore}%` }} />
              </div>
              <div className="tier-legend">
                <span style={{ color:"#ef4444" }}>Low (&lt;50)</span>
                <span style={{ color:"#f59e0b" }}>Medium (50–74)</span>
                <span style={{ color:"#10b981" }}>High (75+)</span>
              </div>
            </div>
            <div className="soil-grid">
              {[
                ["💪","Strength",   result?.soilStrength   || analysis.soilStrength   || "—"],
                ["⚠️","Weakness",   result?.soilWeakness   || analysis.soilWeakness   || "—"],
                ["🧱","Compaction", result?.soilCompaction || analysis.soilCompaction || "—"],
                ["💧","Drainage",   result?.soilDrainage   || analysis.soilDrainage   || "—"],
                ["📈","Expansion",  result?.soilExpansion  || analysis.soilExpansion  || "—"],
                ["🔩","Corrosion",  result?.soilCorrosion  || analysis.soilCorrosion  || "—"],
              ].map(([icon,lbl,v]) => (
                <div className="soil-prop" key={lbl}>
                  <span className="soil-prop-icon">{icon}</span>
                  <span className="soil-prop-lbl">{lbl}</span>
                  <span className="soil-prop-val">{v}</span>
                </div>
              ))}
            </div>
            <div className="foundation-rec-card">
              <div className="fr-row"><span>🏗 Foundation</span>   <strong>{val(analysis.foundation)}</strong></div>
              <div className="fr-row"><span>📏 Base Depth</span>   <strong>{val(analysis.basementDepth)}</strong></div>
              <div className="fr-row"><span>💧 Borewell</span>     <strong>{val(analysis.borewellDepth)}</strong></div>
              <div className="fr-row"><span>💧 Water Chance</span> <strong>{val(analysis.waterChance)}</strong></div>
            </div>
          </div>
        )}
      </section>

      {/* HOUSE IMAGE */}
      <section className="s2-section">
        <h2 className="s2-section-title">🏠 Building Type</h2>
        <div className="house-only-card">
          <img src={house} alt="House" className="house-only-img house-img-fixed" />
          <div className="house-only-info">
            <h3>House / Villa</h3>
            <p>Residential construction — First choose BHK, then floor option (G+1/G+2/G+3) based on soil strength.</p>
            <span className="house-eligible-tag">✅ Available for all soil types</span>
          </div>
        </div>
        <p className="locked-note" style={{ marginTop:12 }}>
          🔒 Office, Apartment, Hospital, Factory — datasets coming soon. Only House available now.
        </p>
      </section>

      {/* BHK SELECTION */}
      <section className="s2-section">
        <h2 className="s2-section-title">🛏 Select BHK</h2>
        <div className="sub-option-grid">
          {BHK_OPTIONS.map(bhk => (
            <button
              key={bhk.key}
              className={`sub-btn ${selectedBHK === bhk.key ? "sub-active" : ""}`}
              onClick={() => handleBHKSelect(bhk.key)}
            >
              {bhk.label} <span className="sub-ok">✅</span>
            </button>
          ))}
        </div>
      </section>

      {/* FLOOR OPTIONS – shown only after BHK is selected */}
      {selectedBHK && (
        <section className="s2-section">
          <h2 className="s2-section-title">🏢 Select Floor Configuration</h2>
          <div className="sub-option-grid">
            {FLOOR_OPTIONS.map(floor => {
              const isAllowed = allowedFloorKeys.includes(floor.key);
              const isSelected = selectedFloor === floor.key;
              return (
                <button
                  key={floor.key}
                  className={`sub-btn ${isSelected ? "sub-active" : ""} ${!isAllowed ? "sub-locked" : ""}`}
                  onClick={() => isAllowed && setSelectedFloor(floor.key)}
                  disabled={!isAllowed}
                >
                  {floor.label}
                  {isAllowed ? <span className="sub-ok">✅</span> : <span className="sub-lock">🔒</span>}
                  <span className="floor-info">({floor.floors} floor{floor.floors > 1 ? "s" : ""})</span>
                </button>
              );
            })}
          </div>
          <p className="info-note" style={{ marginTop:8, color: "#94a3b8", fontSize:"0.75rem" }}>
            💡 G+1 = Ground + 1 floor · G+2 = Ground + 2 floors · G+3 = Ground + 3 floors<br/>
            {soilScore < 50 && "⚠️ Low soil strength allows only G+1."}
            {soilScore >= 50 && soilScore < 75 && "✅ Medium soil strength allows G+1 and G+2."}
            {soilScore >= 75 && "✅ High soil strength allows all floor options."}
          </p>
        </section>
      )}

      {/* BUDGET */}
      <section className="s2-section">
        <h2 className="s2-section-title">💰 Select Budget</h2>
        <div className="budget-grid">
          {BUDGET_TIERS.map(t => (
            <button
              key={t.key}
              className={`budget-btn ${budget === t.key ? "budget-active" : ""}`}
              onClick={() => { setBudget(t.key); setResult(null); }}
            >
              <span className="budget-label">{t.label}</span>
              <span className="budget-desc">{t.desc}</span>
            </button>
          ))}
        </div>
      </section>

      {error && <div className="s2-error-msg">{error}</div>}

      <button
        className={`analyze-btn ${(!selectedBHK || !selectedFloor || !budget) ? "btn-dim" : ""}`}
        onClick={handleAnalyze}
        disabled={loading || !selectedBHK || !selectedFloor || !budget}
      >
        {loading ? "⏳ Analyzing..." : "🤖 Generate AI Analysis →"}
      </button>

      {/* RESULT */}
      {result && (
        <section className="s2-section result-panel">
          <h2 className="s2-section-title">
            📊 AI Analysis Result
            {result.sessionId && <span className="session-tag">🗄 #{result.sessionId.slice(0,8)}</span>}
          </h2>

          <div className={`eligibility-banner ${result.eligible ? "elig-ok" : "elig-fail"}`}>
            {result.eligible
              ? `✅ ${result.buildingLabel} (${selectedBHK} · ${selectedFloor}) is ELIGIBLE on this land`
              : `❌ Not recommended for this land — see warnings`}
          </div>

          <div className="result-metrics">
            {[
              ["🏠","BHK",        selectedBHK],
              ["🏢","Floors",     selectedFloor],
              ["🏗","Foundation",  result.foundationRecommendation],
              ["📏","Depth",       result.foundationDepth],
              ["🏢","Max Floors",  val(result.floorsAllowed)],
              ["🚇","Basement",    result.basementOk ? "Allowed" : "Not Recommended"],
              ["🛡","Safety",      result.safetyLevel],
              ["⚖️","Load Class",  result.loadClass],
              ["🌱","Soil Grade",  `${result.soilGrade} (${result.soilScore}/100)`],
            ].map(([icon,lbl,v]) => (
              <div className="metric-card" key={lbl}>
                <span className="metric-icon">{icon}</span>
                <span className="metric-lbl">{lbl}</span>
                <span className="metric-val">{v}</span>
              </div>
            ))}
          </div>

          {result.soilNote         && <div className="soil-note">💡 {result.soilNote}</div>}
          {result.foundationDetail && <div className="foundation-detail">🏗 {result.foundationDetail}</div>}
          {result.bhkNote          && <div className="bhk-note-card">⚠️ {result.bhkNote}</div>}

          {result.warnings?.length > 0 && (
            <div className="warnings-block">
              <h4>⚠️ Warnings</h4>
              {result.warnings.map((w, i) => <div className="warning-row" key={i}>⚠ {w}</div>)}
            </div>
          )}

          <button className="next-btn" onClick={goToStep3}>
            Continue to Step 3 →
          </button>
        </section>
      )}
    </div>
  );
}