import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Step1Upload.css";

export default function Step1Upload() {
  const navigate = useNavigate();

  // ── Input mode: "image" | "map" (manual & plan REMOVED)
  const [activeTab, setActiveTab] = useState("image");

  // Image states
  const [landImage, setLandImage] = useState(null);
  const [loadingLand, setLoadingLand] = useState(false);
  const [landResult, setLandResult] = useState(null);

  // Map states
  const [mapLink, setMapLink] = useState("");
  const [mapResult, setMapResult] = useState(null);
  const [mapLoading, setMapLoading] = useState(false);
  const [showMapHelp, setShowMapHelp] = useState(false);

  // ── NEW: actual sqft input after image upload ──
  const [actualSqft, setActualSqft] = useState("");
  const [actualUnit, setActualUnit] = useState("sqft");
  const [sqftConfirmed, setSqftConfirmed] = useState(false);
  const [sqftLoading, setSqftLoading] = useState(false);

  const landRef = useRef(null);
  const API = "http://127.0.0.1:8000";

  /* ─── Safe display ─── */
  const val = (v, unit = "") => {
    if (v === undefined || v === null || v === "") return "—";
    return `${v}${unit}`;
  };

  /* ─── Unit conversion helper ─── */
  const convertToSqft = (value, unit) => {
    const v = parseFloat(value);
    if (!value || isNaN(v) || v <= 0) return null;
    const map = {
      sqft: v,
      cents: v * 435.6,
      acres: v * 43560,
      sqm: v * 10.764,
      grounds: v * 2400,
      guntas: v * 1089,
    };
    return Math.round(map[unit] || v);
  };

  /* ─── Live conversion preview ─── */
  const getPreview = () => {
    const v = parseFloat(actualSqft);
    if (!actualSqft || isNaN(v) || v <= 0) return "";
    const map = {
      sqft: `= ${(v / 10.764).toFixed(1)} m²`,
      cents: `= ${(v * 435.6).toFixed(0)} sq.ft  /  ${(v * 40.47).toFixed(0)} m²`,
      acres: `= ${(v * 43560).toFixed(0)} sq.ft  /  ${(v * 4047).toFixed(0)} m²`,
      sqm: `= ${(v * 10.764).toFixed(0)} sq.ft`,
      grounds: `= ${(v * 2400).toFixed(0)} sq.ft  /  ${(v * 222.97).toFixed(0)} m²`,
      guntas: `= ${(v * 1089).toFixed(0)} sq.ft  /  ${(v * 101.17).toFixed(0)} m²`,
    };
    return map[actualUnit] || "";
  };

  /* ─── Rule engine ─── */
  const generateRules = (soil) => {
    let multiFloorAllowed = true;
    let basementAllowed = true;
    let allowedBHK = ["1BHK", "2BHK", "3BHK"];
    if (soil === "Sandy Soil") {
      multiFloorAllowed = false;
      basementAllowed = false;
      allowedBHK = ["1BHK", "2BHK"];
    }
    if (soil === "Clay Soil") {
      basementAllowed = false;
    }
    return { multiFloorAllowed, basementAllowed, allowedBHK };
  };

  const goToStep2 = (data) => {
    navigate("/step2", {
      state: {
        analysis: data,
        rules: generateRules(data.soil || ""),
      },
    });
  };

  /* ─── Land upload ─── */
  const loadLand = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file.");
      return;
    }

    // Reset all
    setLandResult(null);
    setMapResult(null);
    setActualSqft("");
    setSqftConfirmed(false);
    setLandImage(URL.createObjectURL(file));
    setLoadingLand(true);

    const form = new FormData();
    form.append("file", file);

    try {
      const res = await axios.post(`${API}/upload`, form);
      setLandResult(res.data);
    } catch (err) {
      alert(err.response?.data?.detail || "Analysis failed. Please try again.");
      setLandImage(null);
    }
    setLoadingLand(false);
  };

  /* ─── Apply user-entered sqft to existing result ─── */
  const applyActualSqft = async () => {
    const sqft = convertToSqft(actualSqft, actualUnit);
    if (!sqft) {
      alert("Valid area உள்ளிடவும்.");
      return;
    }

    setSqftLoading(true);

    const form = new FormData();
    form.append("area", String(sqft));
    form.append("unit", "sqft");
    form.append("soilType", landResult.soil);
    if (landResult.exif_lat) {
      form.append("location", `${landResult.exif_lat},${landResult.exif_lon}`);
    }

    try {
      const res = await axios.post(`${API}/analyze-manual`, form);
      const merged = {
        ...landResult,
        sqft: res.data.sqft,
        area_m2: res.data.area_m2,
        area_source: "user_input",
        foundation: res.data.foundation,
        risk: res.data.risk,
        ndvi: res.data.ndvi,
        elevation: res.data.elevation,
        rainfall: res.data.rainfall,
        borewellDepth: res.data.borewellDepth,
        waterChance: res.data.waterChance,
        waterQuality: res.data.waterQuality,
        basementDepth: res.data.basementDepth,
      };
      setLandResult(merged);
      setSqftConfirmed(true);
    } catch (err) {
      alert(err.response?.data?.detail || "Area update failed.");
    }
    setSqftLoading(false);
  };

  /* ─── Map ─── */
  const loadMap = async () => {
    if (!mapLink.includes("google.com/maps")) {
      alert("Please enter a valid Google Maps link.");
      return;
    }
    setMapResult(null);
    setLandResult(null);
    setLandImage(null);
    setMapLoading(true);

    const form = new FormData();
    form.append("mapLink", mapLink);
    try {
      const res = await axios.post(`${API}/analyze-map`, form);
      setMapResult(res.data);
    } catch (err) {
      alert(err.response?.data?.detail || "Map analysis failed.");
    }
    setMapLoading(false);
  };

  /* ─── Sqft input panel (shown after image analysis) ─── */
  const renderSqftInput = () => {
    if (!landResult || loadingLand) return null;

    return (
      <div className="sqft-input-panel">
        <div className="sqft-header">
          <span className="sqft-icon">📏</span>
          <div>
            <p className="sqft-title">உண்மையான நில அளவு தெரியுமா?</p>
            <p className="sqft-sub">
              AI estimate: <strong>{Number(landResult.sqft).toLocaleString()} sq.ft</strong>
              {" "}(image-based) — சரியான அளவு enter பண்ணுங்க
            </p>
          </div>
        </div>

        {sqftConfirmed ? (
          <div className="sqft-confirmed">
            ✅ {Number(landResult.sqft).toLocaleString()} sq.ft confirmed
            <button
              className="sqft-edit-btn"
              onClick={() => {
                setSqftConfirmed(false);
                setActualSqft("");
              }}
            >
              ✏️ மாற்று
            </button>
          </div>
        ) : (
          <>
            <div className="sqft-row">
              <input
                type="number"
                className="num-input"
                placeholder="e.g. 2400"
                min="0"
                value={actualSqft}
                onChange={(e) => setActualSqft(e.target.value)}
              />
              <select
                className="unit-select"
                value={actualUnit}
                onChange={(e) => setActualUnit(e.target.value)}
              >
                <option value="sqft">sq.ft</option>
                <option value="cents">Cents</option>
                <option value="acres">Acres</option>
                <option value="sqm">sq.m</option>
                <option value="grounds">Grounds</option>
                <option value="guntas">Guntas</option>
              </select>
              <button
                className="sqft-apply-btn"
                onClick={applyActualSqft}
                disabled={sqftLoading || !actualSqft}
              >
                {sqftLoading ? "⏳" : "✅ Apply"}
              </button>
            </div>
            {getPreview() && <div className="conversion-tag">{getPreview()}</div>}
            <p className="sqft-skip">
              தெரியலன்னா skip பண்ணுங்க — AI estimate use ஆகும்
            </p>
          </>
        )}
      </div>
    );
  };

  /* ─── Result renderer ─── */
  const renderResult = (data, isMap = false) => {
    if (!data || Object.keys(data).length === 0) return null;
    const s = data.surrounding;

    return (
      <div className="result-card">
        <h4>📊 Analysis Result</h4>

        {/* Coordinates (map mode) */}
        {isMap && (
          <div className="result-section">
            <div className="result-row">
              <span>📍 Latitude</span> <span>{val(data.lat)}</span>
            </div>
            <div className="result-row">
              <span>📍 Longitude</span> <span>{val(data.lon)}</span>
            </div>
          </div>
        )}

        {/* EXIF GPS notice */}
        {data.exif_lat && (
          <div className="info-notice">
            📡 GPS detected from photo — Lat: {data.exif_lat}, Lon: {data.exif_lon}
          </div>
        )}

        {/* Area */}
        <div className="area-display">
          <div className="area-item">
            <span className="area-lbl">📏 Size (sq.ft)</span>
            <span className="area-val">
              {data.sqft != null ? Number(data.sqft).toLocaleString() : "—"}
            </span>
          </div>
          <div className="area-item">
            <span className="area-lbl">📐 Area (m²)</span>
            <span className="area-val">
              {data.area_m2 != null ? Number(data.area_m2).toLocaleString() : "—"}
            </span>
          </div>
          {data.land_ratio != null && (
            <div className="area-item">
              <span className="area-lbl">🌿 Land Coverage</span>
              <span className="area-val-sm">{data.land_ratio}% of image</span>
            </div>
          )}
          <div className="area-source-badge">
            {data.area_source === "user_input" && (
              <span className="badge green">✅ நீங்கள் enter பண்ணியது</span>
            )}
            {data.area_source === "map_estimate" && (
              <span className="badge yellow">⚠️ Map estimate</span>
            )}
            {data.area_source === "image_analysis" && (
              <span className="badge blue">🤖 AI estimate (image)</span>
            )}
          </div>
          {data.area_source === "image_analysis" && (
            <p className="area-tip">
              🤖 மேலே உண்மையான sqft enter பண்ணுங்க — accurate result கிடைக்கும்
            </p>
          )}
        </div>

        {/* Soil & Engineering */}
        <div className="result-section">
          <div className="section-title">🔬 Soil & Engineering</div>
          <div className="result-row">
            <span>🌱 Soil Type</span> <span>{val(data.soil)}</span>
          </div>
          <div className="result-row">
            <span>🏗 Foundation</span> <span>{val(data.foundation)}</span>
          </div>
          <div className="result-row risk-row">
            <span>⚠️ Risk Level</span>
            <span className={`risk-tag risk-${(data.risk || "").toLowerCase()}`}>
              {val(data.risk)}
            </span>
          </div>
          <div className="result-row">
            <span>🌿 NDVI</span> <span>{val(data.ndvi)}</span>
          </div>
          <div className="result-row">
            <span>⛰ Elevation</span> <span>{val(data.elevation, " m")}</span>
          </div>
          <div className="result-row">
            <span>🌧 Rainfall</span> <span>{val(data.rainfall)}</span>
          </div>
        </div>

        {/* Borewell & Basement */}
        <div className="result-section">
          <div className="section-title">💧 Water & Foundation</div>
          <div className="result-row">
            <span>🚰 Borewell Depth</span> <span>{val(data.borewellDepth)}</span>
          </div>
          <div className="result-row">
            <span>💧 Water Chance</span> <span>{val(data.waterChance)}</span>
          </div>
          <div className="result-row">
            <span>🧪 Water Quality</span> <span>{val(data.waterQuality)}</span>
          </div>
          <div className="result-row">
            <span>🏢 Basement Depth</span> <span>{val(data.basementDepth)}</span>
          </div>
        </div>

        {/* Surrounding — image-based only */}
        {s && (
          <div className="result-section surrounding-section">
            <div className="section-title">🌐 Surrounding Area</div>
            <div className="result-row">
              <span>🌳 Vegetation</span> <span>{val(s.vegetationCoverage)}</span>
            </div>
            <div className="result-row">
              <span>💧 Water Body</span> <span>{val(s.waterBody)}</span>
            </div>
            <div className="result-row">
              <span>🏘 Area Type</span> <span>{val(s.surroundingType)}</span>
            </div>
            <div className="result-row">
              <span>🛣 Road Access</span> <span>{val(s.roadAccess)}</span>
            </div>
            <div className="suitability-row">
              <span>✅ Suitability</span>
              <div className="suit-right">
                <span className={`suit-badge suit-${(s.suitability || "").toLowerCase()}`}>
                  {val(s.suitability)}
                </span>
                <span className="suit-score">{val(s.suitabilityScore)}/100</span>
              </div>
            </div>
          </div>
        )}

        <button className="continue-btn" onClick={() => goToStep2(data)}>
          Continue to Next Step →
        </button>
      </div>
    );
  };

  /* ─── RENDER ─── */
  return (
    <div className="container">
      <div className="page-header">
        <h1>🧠 AI Smart Construction Analyzer</h1>
        <p>Upload land image or paste map link to begin</p>
      </div>

      {/* ══ Tab switcher (only 2 tabs) ══ */}
      <div className="tab-bar">
        <button
          className={`tab-btn ${activeTab === "image" ? "tab-active" : ""}`}
          onClick={() => setActiveTab("image")}
        >
          🌍 Land Image
        </button>
        <button
          className={`tab-btn ${activeTab === "map" ? "tab-active" : ""}`}
          onClick={() => setActiveTab("map")}
        >
          🗺 Map Link
        </button>
      </div>

      <div className="tab-content">
        {/* ══════════ TAB: LAND IMAGE ══════════ */}
        {activeTab === "image" && (
          <div className="box">
            <h2>🌍 Upload Land Image</h2>

            <div className="upload-zone" onClick={() => landRef.current.click()}>
              {landImage ? (
                <img src={landImage} alt="land" className="preview-img" />
              ) : (
                <div className="upload-placeholder">
                  <span className="upload-icon">🌍</span>
                  <p>Click to upload land photo</p>
                  <span className="upload-hint">
                    System auto-detects soil, area & surroundings
                  </span>
                </div>
              )}
              <input
                hidden
                type="file"
                ref={landRef}
                accept="image/*"
                onChange={(e) => loadLand(e.target.files[0])}
              />
            </div>

            {/* Sqft input panel (appears after image analyzed) */}
            {!loadingLand && landResult && renderSqftInput()}

            <div className="result-area">
              {loadingLand && <div className="loading">⏳ Analyzing image...</div>}
              {!loadingLand && renderResult(landResult)}
            </div>
          </div>
        )}

        {/* ══════════ TAB: MAP LINK ══════════ */}
        {activeTab === "map" && (
          <div className="box">
            <h2>🗺 Google Maps Link</h2>

            <button
              className="help-toggle"
              onClick={() => setShowMapHelp(!showMapHelp)}
            >
              📌 {showMapHelp ? "Hide guide" : "How to get the link?"}
            </button>

            {showMapHelp && (
              <div className="help-box">
                <p>
                  <b>1.</b> Open <b>Google Maps</b> on your browser
                </p>
                <p>
                  <b>2.</b> Navigate to your land location
                </p>
                <p>
                  <b>3.</b> Right-click on the exact land spot
                </p>
                <p>
                  <b>4.</b> Click on the coordinates shown in popup
                </p>
                <p>
                  <b>5.</b> OR copy the full URL from the browser address bar
                </p>
                <p className="example-link">
                  Example: https://www.google.com/maps/@9.9252,78.1198,17z
                </p>
                <p className="warn-text">⚠️ Only Google Maps links are accepted</p>
              </div>
            )}

            <input
              className="map-input"
              placeholder="Paste your Google Maps link here"
              value={mapLink}
              onChange={(e) => setMapLink(e.target.value)}
            />

            <button className="analyze-btn" onClick={loadMap} disabled={mapLoading}>
              {mapLoading ? "⏳ Analyzing..." : "Analyze Location"}
            </button>

            <div className="result-area">
              {!mapLoading && renderResult(mapResult, true)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}