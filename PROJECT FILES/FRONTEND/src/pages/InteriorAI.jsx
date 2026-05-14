import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState, useCallback } from "react";
import "./Interior.css";

const API = "http://127.0.0.1:8000";

const ROOM_ICONS = {
  "Living Room":    "🛋",
  "Master Bedroom": "🛏",
  "Bedroom":        "🛏",
  "Bedroom 2":      "🛏",
  "Bedroom 3":      "🛏",
  "Kitchen":        "🍳",
  "Bathroom":       "🚿",
};

const BUDGET_META = {
  economy:  { label:"Economy",  color:"#3b82f6", bg:"rgba(59,130,246,.12)"  },
  standard: { label:"Standard", color:"#10b981", bg:"rgba(16,185,129,.12)"  },
  luxury:   { label:"Luxury",   color:"#8b5cf6", bg:"rgba(139,92,246,.12)"  },
  low:      { label:"Economy",  color:"#3b82f6", bg:"rgba(59,130,246,.12)"  },
  mid:      { label:"Standard", color:"#10b981", bg:"rgba(16,185,129,.12)"  },
  high:     { label:"Luxury",   color:"#8b5cf6", bg:"rgba(139,92,246,.12)"  },
};

const scoreColor = (s) => s >= 80 ? "#10b981" : s >= 60 ? "#f59e0b" : s >= 40 ? "#94a3b8" : "#ef4444";
const scoreLabel = (s) => s >= 80 ? "Excellent" : s >= 60 ? "Good" : s >= 40 ? "Neutral" : "Low";

export default function InteriorAI() {
  const { state }  = useLocation();
  const navigate   = useNavigate();

  const [rooms,        setRooms]        = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState("");
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [lightbox,     setLightbox]     = useState(null);
  const [colorInfo,    setColorInfo]    = useState(null);
  const [imgErrors,    setImgErrors]    = useState({});
  const [scoreFilter,  setScoreFilter]  = useState(0);

  // ✅ NEW: Store selected image URL per room name
  const [selectedImages, setSelectedImages] = useState({});

  if (!state) {
    return (
      <div className="int-error-page">
        <h2>❌ Invalid Flow</h2>
        <button onClick={() => navigate("/")}>Go Home</button>
      </div>
    );
  }

  const {
    subOption     = "1BHK",
    budget        = "standard",
    selectedModel = {},
    buildingType  = "house",
    analysis      = {},
    step2         = {},
    userRules     = {},
    score         = 85,
    sessionId,
  } = state;

  const budgetKey  = (budget || "standard").toLowerCase();
  const budgetMeta = BUDGET_META[budgetKey] || BUDGET_META.standard;
  const modelName  = selectedModel?.name || "";
  const modelFeats = typeof selectedModel?.features === "string"
    ? selectedModel.features
    : (selectedModel?.features || []).join(", ");

  // Fetch rooms
  useEffect(() => {
    setLoading(true);
    setError("");
    setRooms([]);
    setColorInfo(null);
    setSelectedImages({}); // reset selections

    const params = new URLSearchParams({
      bhk:            subOption,
      budget:         budgetKey,
      model_name:     modelName,
      model_features: modelFeats,
    });

    fetch(`${API}/interior/rooms?${params}`)
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then(data => {
        setRooms(data.rooms || []);
        setSelectedRoom(data.rooms?.[0]?.name || null);
        setColorInfo({
          color_key:   data.color_key,
          color_label: data.color_label,
          color_hex:   data.color_hex,
          match_hint:  data.match_hint,
        });
      })
      .catch(err => setError(`Failed to load: ${err.message}`))
      .finally(() => setLoading(false));
  }, [subOption, budgetKey, modelName]);

  const handleImgError = useCallback((key) => {
    setImgErrors(prev => ({ ...prev, [key]: true }));
  }, []);

  // ✅ Handle image selection for a room
  const handleSelectImage = (roomName, imageUrl, score) => {
    setSelectedImages(prev => ({
      ...prev,
      [roomName]: { url: imageUrl, score: score }
    }));
  };

  // Check if all rooms have at least one selection
  const allRoomsSelected = rooms.length > 0 && rooms.every(room => selectedImages[room.name]);

  const activeRoom = rooms.find(r => r.name === selectedRoom);
  const filteredImages = (activeRoom?.images || []).filter(img => img.score >= scoreFilter);

  const totalImgs = rooms.reduce((a, r) => a + (r.images?.length || 0), 0);

  // Proceed to next page with selected images
  const handleContinue = () => {
    if (!allRoomsSelected) {
      alert("Please select one interior image for each room before continuing.");
      return;
    }
    navigate("/color-lighting", {
      state: {
        ...state,
        selectedInteriorImages: selectedImages,  // pass selected images
        roomsData: rooms,
        colorInfo: colorInfo
      }
    });
  };

  return (
    <div className="int-wrap">

      {/* HEADER */}
      <div className="int-header">
        <div className="int-header-left">
          <div className="int-breadcrumb">Step 5 of 5</div>
          <h1>🛋 Interior Design</h1>
          <div className="int-chips">
            <span className="int-chip" style={{ color: budgetMeta.color, background: budgetMeta.bg, border:`1px solid ${budgetMeta.color}44` }}>
              💰 {budgetMeta.label}
            </span>
            <span className="int-chip int-chip-bhk">🏠 {subOption}</span>
            {modelName && <span className="int-chip int-chip-model">📐 {modelName}</span>}
          </div>
        </div>

        {colorInfo && (
          <div className="int-color-panel">
            <div className="int-color-swatch" style={{ background: colorInfo.color_hex }} />
            <div className="int-color-info">
              <p className="int-color-label">🎨 {colorInfo.color_label}</p>
              <p className="int-color-hint">{colorInfo.match_hint}</p>
            </div>
          </div>
        )}

        <div className="int-header-stats">
          <div className="int-stat"><strong>{rooms.length}</strong><span>Rooms</span></div>
          <div className="int-stat">
            <strong style={{ color: budgetMeta.color }}>{totalImgs}</strong>
            <span>Images</span>
          </div>
        </div>
      </div>

      {loading && (
        <div className="int-loading">
          <div className="int-spinner" />
          <p>Matching interiors for <strong>{subOption} {budgetMeta.label}</strong>...</p>
        </div>
      )}

      {!loading && error && (
        <div className="int-error-box">
          <p>⚠️ {error}</p>
          <p className="int-err-hint">
            Dataset: <code>dataset/datasets/Images/hall/</code>, <code>bedroom/</code>, <code>kitchen/</code>, <code>bathroom/</code>
          </p>
        </div>
      )}

      {!loading && !error && rooms.length > 0 && (
        <div className="int-layout">
          {/* Sidebar */}
          <div className="int-sidebar">
            <p className="int-sidebar-title">Rooms</p>
            {rooms.map(room => {
              const isActive = selectedRoom === room.name;
              const hasSelection = !!selectedImages[room.name];
              const topScore = room.images?.[0]?.score || 0;
              return (
                <button
                  key={room.name}
                  className={`int-room-btn ${isActive ? "int-room-active" : ""}`}
                  style={isActive ? {
                    borderColor: budgetMeta.color,
                    color: budgetMeta.color,
                    background: budgetMeta.bg,
                  } : {}}
                  onClick={() => { setSelectedRoom(room.name); setScoreFilter(0); }}
                >
                  <span className="int-room-icon">{ROOM_ICONS[room.name] || "🏠"}</span>
                  <div className="int-room-text">
                    <span className="int-room-name">{room.name}</span>
                    <span className="int-room-match" style={{ color: scoreColor(topScore) }}>
                      {scoreLabel(topScore)} match
                    </span>
                  </div>
                  <span className="int-room-count">{room.images?.length || 0}</span>
                  {hasSelection && <span className="int-selected-badge">✓</span>}
                </button>
              );
            })}
          </div>

          {/* Content */}
          <div className="int-content">
            {activeRoom && (
              <>
                <div className="int-room-header">
                  <h2>{ROOM_ICONS[activeRoom.name] || "🏠"} {activeRoom.name}</h2>
                  <div className="int-filter-row">
                    <span className="int-filter-label">Min match:</span>
                    {[0, 40, 60, 80].map(threshold => (
                      <button
                        key={threshold}
                        className={`int-filter-btn ${scoreFilter === threshold ? "int-filter-active" : ""}`}
                        style={scoreFilter === threshold ? { background: budgetMeta.color, color: "#fff", borderColor: budgetMeta.color } : {}}
                        onClick={() => setScoreFilter(threshold)}
                      >
                        {threshold === 0 ? "All" : `${threshold}%+`}
                      </button>
                    ))}
                    <span className="int-showing-txt">
                      {filteredImages.length} of {activeRoom.images?.length || 0}
                    </span>
                  </div>
                </div>

                {colorInfo && (
                  <div className="int-room-hint">
                    <span className="int-color-dot" style={{ background: colorInfo.color_hex }} />
                    {colorInfo.match_hint}
                  </div>
                )}

                {filteredImages.length === 0 ? (
                  <div className="int-no-images">
                    <p>📁 No images meet the filter criteria.</p>
                    <button className="int-reset-filter" onClick={() => setScoreFilter(0)}>Show All Images</button>
                  </div>
                ) : (
                  <div className="int-image-grid">
                    {filteredImages.map((img, idx) => {
                      const errKey = `${activeRoom.name}-${idx}`;
                      const hasErr = imgErrors[errKey];
                      const sc = img.score || 0;
                      const isSelected = selectedImages[activeRoom.name]?.url === img.url;
                      return (
                        <div
                          key={idx}
                          className={`int-img-card ${isSelected ? "int-img-selected" : ""}`}
                          onClick={() => !hasErr && handleSelectImage(activeRoom.name, img.url, sc)}
                        >
                          {hasErr ? (
                            <div className="int-img-fallback">
                              <span>{ROOM_ICONS[activeRoom.name] || "🏠"}</span>
                              <p>Image not found</p>
                            </div>
                          ) : (
                            <img
                              src={`${API}${img.url}`}
                              alt={`${activeRoom.name} ${idx + 1}`}
                              className="int-img"
                              loading="lazy"
                              onError={() => handleImgError(errKey)}
                            />
                          )}
                          <div className="int-score-badge" style={{ background: scoreColor(sc) }}>
                            {sc}%
                          </div>
                          {/* Selection indicator */}
                          <div className="int-select-overlay">
                            {isSelected ? "✓ Selected" : "Click to select"}
                          </div>
                          <div className="int-img-footer">
                            <span className="int-img-num">{activeRoom.name} {idx + 1}</span>
                            <span className="int-img-score-label" style={{ color: scoreColor(sc) }}>
                              {scoreLabel(sc)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightbox && (
        <div className="int-lightbox" onClick={() => setLightbox(null)}>
          <div className="int-lightbox-inner" onClick={e => e.stopPropagation()}>
            <button className="int-lb-close" onClick={() => setLightbox(null)}>✕</button>
            <img src={`${API}${lightbox.img.url}`} alt={lightbox.room} className="int-lb-img" />
            <div className="int-lb-footer">
              <span>{ROOM_ICONS[lightbox.room] || "🏠"} {lightbox.room} — Design {lightbox.idx + 1}</span>
              <span className="int-lb-score" style={{ color: scoreColor(lightbox.img.score) }}>
                {lightbox.img.score}% match
              </span>
            </div>
            <p className="int-lb-reason">{lightbox.img.reason}</p>
          </div>
        </div>
      )}

      {/* Footer with Continue button */}
      {!loading && rooms.length > 0 && (
        <div className="int-footer">
          <button
            className="int-next-btn"
            style={{ background: `linear-gradient(135deg, ${budgetMeta.color}, ${budgetMeta.color}bb)` }}
            onClick={handleContinue}
          >
            {allRoomsSelected ? "Continue to Color & Lighting →" : "⚠️ Select one image per room to continue"}
          </button>
        </div>
      )}
    </div>
  );
}