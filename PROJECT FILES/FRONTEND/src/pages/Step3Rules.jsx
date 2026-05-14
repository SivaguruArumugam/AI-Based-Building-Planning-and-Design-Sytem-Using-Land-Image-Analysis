import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";
// import "./Step3Rules.css";
import "./Step3Rules.css";

import houseIMG     from "../assets/images/houses.jpeg";
import officeIMG    from "../assets/images/offices.jpeg";
import apartmentIMG from "../assets/images/apartments.jpeg";
import hospitalIMG  from "../assets/images/hospitals.jpeg";
import factoryIMG   from "../assets/images/factorys.jpeg";

const API = "http://127.0.0.1:8000";

// ══════════════════════════════════════════════════════════════
// VASTU RULES DATA
// ══════════════════════════════════════════════════════════════
const BUILDING_RULES = {
  house: {
    image: houseIMG,
    vastuRules: [
      { id:"water",         label:"Water / Sump / Borewell",       corner:"Eesaani (North-East)", ai:"North-East", reason:"NE is the Eesaani corner — water here brings prosperity & health",          options:["North-East","East","North"] },
      { id:"kitchen",       label:"Kitchen",                        corner:"Agni (South-East)",    ai:"South-East", reason:"SE is the Agni corner — ideal for fire & cooking energy",                   options:["South-East","East","North-West"] },
      { id:"master_bedroom",label:"Master Bedroom / Money Room",    corner:"Kubera (South-West)",  ai:"South-West", reason:"SW is the Kubera corner — wealth, stability & master occupant",             options:["South-West","West","South"] },
      { id:"toilet",        label:"Toilet & Bathroom",              corner:"Vaayu (North-West)",   ai:"North-West", reason:"NW is the Vaayu corner — waste & wind energy flows out here",               options:["North-West","West","South"] },
      { id:"entrance",      label:"Main Entrance",                  corner:"Eesaani (North-East)", ai:"North-East", reason:"North / North-East entrance invites positive energy",                       options:["North-East","East","North"] },
      { id:"living",        label:"Living Room",                    corner:"Eesaani (North-East)", ai:"North-East", reason:"NE living room keeps the family space bright & positive",                   options:["North-East","East","North"] },
    ],
    safetyRules: [
      "Fire Extinguisher in Kitchen — Mandatory",
      "Smoke Detector in Every Floor",
      "Emergency Exit Route Planned",
      "EB Meter Box — Covered & Secure",
      "Proper Cross-ventilation Required",
      "Earthing for All Electrical Points",
    ],
  },
  office: {
    image: officeIMG,
    vastuRules: [
      { id:"reception",    label:"Reception & Main Entry",         corner:"Eesaani (North-East)", ai:"North-East", reason:"NE entry attracts clients, positive first impression",                     options:["North-East","East","North"] },
      { id:"boss_cabin",   label:"Boss / MD Cabin",                corner:"Kubera (South-West)",  ai:"South-West", reason:"SW gives authority, stability & leadership energy to management",          options:["South-West","West","South"] },
      { id:"accounts",     label:"Accounts / Finance Room",        corner:"North",                ai:"North",      reason:"North direction is ruled by Kubera — deity of wealth",                     options:["North","North-East"] },
      { id:"pantry",       label:"Pantry / Cafeteria",             corner:"Agni (South-East)",    ai:"South-East", reason:"SE Agni corner — ideal for all fire/heat related areas",                   options:["South-East","East"] },
      { id:"toilet_office",label:"Toilets & Washrooms",            corner:"Vaayu (North-West)",   ai:"North-West", reason:"NW Vaayu corner — waste energy exits here efficiently",                    options:["North-West","West","South"] },
      { id:"server",       label:"Server Room / IT Infrastructure", corner:"Agni (South-East)",   ai:"South-East", reason:"SE is fire/energy zone — suitable for electronics & servers",              options:["South-East","East","North-East"] },
    ],
    safetyRules: [
      "Fire Alarm System — Mandatory in Every Floor",
      "Emergency Exit Signage — Illuminated",
      "Backup Power Supply (UPS / Generator)",
      "CCTV Coverage for All Entry/Exit Points",
      "Firefighting Equipment on Every Floor",
      "Panic Button Near Reception — Recommended",
    ],
  },
  hospital: {
    image: hospitalIMG,
    vastuRules: [
      { id:"reception_hosp",label:"Reception & OPD Entry",         corner:"Eesaani (North-East)", ai:"North-East", reason:"NE entry brings healing energy & positive patient flow",                   options:["North-East","East","North"] },
      { id:"ot_icu",        label:"OT / ICU / Critical Care",      corner:"Kubera (South-West)",  ai:"South-West", reason:"SW provides stability & grounding — critical for life-saving zones",      options:["South-West","West"] },
      { id:"pharmacy",      label:"Pharmacy / Medicine Store",     corner:"East",                 ai:"East",       reason:"East brings Surya (Sun) energy — ideal for medicine & healing",            options:["East","North-East"] },
      { id:"generator_hosp",label:"Generator / Electrical Room",   corner:"Agni (South-East)",    ai:"South-East", reason:"SE Agni corner — all fire & power zones should be here",                  options:["South-East","South"] },
      { id:"toilet_hosp",   label:"Washrooms & Sanitation",        corner:"Vaayu (North-West)",   ai:"North-West", reason:"NW Vaayu for waste & sanitation flow out properly",                       options:["North-West","West"] },
      { id:"mortuary",      label:"Mortuary (if applicable)",      corner:"South-West",           ai:"South-West", reason:"SW or South are acceptable for final rest areas",                         options:["South-West","South"] },
    ],
    safetyRules: [
      "24×7 Backup Power (Generator + UPS) — Mandatory",
      "Oxygen & Medical Gas Line Compliance",
      "Sprinkler System in All Floors",
      "Infection Control Zone Separation Required",
      "Emergency Exit with Stretcher-width Corridors",
      "Hazardous Waste Disposal as per TNPCB Norms",
    ],
  },
  apartment: {
    image: apartmentIMG,
    vastuRules: [
      { id:"water_apt",    label:"Water Sump & Overhead Tank",     corner:"Eesaani (North-East)", ai:"North-East", reason:"NE water brings prosperity to all residents collectively",                 options:["North-East","East","North"] },
      { id:"lift",         label:"Lift / Elevator",                corner:"Vaayu (North-West)",   ai:"North-West", reason:"NW Vaayu — movement energy; lift here ensures smooth flow",               options:["North-West","West"] },
      { id:"parking",      label:"Parking Area",                   corner:"Vaayu (North-West)",   ai:"North-West", reason:"NW is ideal for vehicles & movement-related spaces",                      options:["North-West","West","North"] },
      { id:"entrance_apt", label:"Main Entrance & Lobby",          corner:"Eesaani (North-East)", ai:"North-East", reason:"NE / North / East entry is auspicious for all residents",                 options:["North-East","North","East"] },
      { id:"generator_apt",label:"Generator & EB Room",            corner:"Agni (South-East)",    ai:"South-East", reason:"SE Agni corner — power & electrical infrastructure zone",                 options:["South-East","South"] },
      { id:"common_hall",  label:"Common Hall / Club House",       corner:"Eesaani (North-East)", ai:"North-East", reason:"NE open space keeps the complex energized & vibrant",                     options:["North-East","East","North"] },
    ],
    safetyRules: [
      "Minimum 2 Fire Staircases per Block",
      "Child-safe Balcony Railings (min 1.1m height)",
      "Fire NOC from Fire & Rescue Dept — Mandatory",
      "Seismic-resistant RCC Design as per IS Code",
      "Backup Lift Power during Power Failure",
      "CCTV at All Entry/Exit and Parking Zones",
    ],
  },
  factory: {
    image: factoryIMG,
    vastuRules: [
      { id:"water_fact",    label:"Water / Borewell / Sump",       corner:"Eesaani (North-East)", ai:"North-East", reason:"NE water source ensures smooth production energy flow",                   options:["North-East","East","North"] },
      { id:"heavy_machines",label:"Heavy Machinery Zone",          corner:"Kubera (South-West)",  ai:"South-West", reason:"SW Kubera corner — heavy, stable energy for large machines",              options:["South-West","West","South"] },
      { id:"boiler",        label:"Boiler / Furnace / Fire Zone",  corner:"Agni (South-East)",    ai:"South-East", reason:"SE Agni — all heat and fire sources must be in this zone",                options:["South-East","South"] },
      { id:"dispatch",      label:"Dispatch & Loading Area",       corner:"Vaayu (North-West)",   ai:"North-West", reason:"NW Vaayu — movement & outward flow; ideal for dispatch",                  options:["North-West","North","West"] },
      { id:"office_fact",   label:"Admin / Factory Office",        corner:"North",                ai:"North",      reason:"North direction boosts management clarity & profitability",                options:["North","North-East"] },
      { id:"toilet_fact",   label:"Worker Toilets",                corner:"Vaayu (North-West)",   ai:"North-West", reason:"NW for waste exits — keeps production zone clean",                       options:["North-West","West"] },
    ],
    safetyRules: [
      "PPE Kits Mandatory for All Workers",
      "Fire Sprinkler System Throughout",
      "Emergency Eyewash Stations near Chemical Zones",
      "Load-bearing Floor Certification Required",
      "Proper Exhaust & Ventilation — TNPCB Compliance",
      "First Aid Station Every 500 sqft",
    ],
  },
};

const COMPASS_ZONES = [
  { dir:"North-East", tamil:"Eesaani",  short:"NE", bg:"#06b6d4" },
  { dir:"East",       tamil:"Kizhakku", short:"E",  bg:"#3b82f6" },
  { dir:"South-East", tamil:"Agni",     short:"SE", bg:"#ef4444" },
  { dir:"South",      tamil:"Dakshin",  short:"S",  bg:"#f97316" },
  { dir:"South-West", tamil:"Kubera",   short:"SW", bg:"#8b5cf6" },
  { dir:"West",       tamil:"Maerapu",  short:"W",  bg:"#64748b" },
  { dir:"North-West", tamil:"Vaayu",    short:"NW", bg:"#10b981" },
  { dir:"North",      tamil:"Vadakku",  short:"N",  bg:"#0ea5e9" },
];

// ══════════════════════════════════════════════════════════════
// COMPONENT
// ══════════════════════════════════════════════════════════════
export default function Step3Rules() {
  const { state }  = useLocation();
  const navigate   = useNavigate();

  if (!state?.buildingType) {
    return (
      <div className="s3-error">
        <h2>❌ Invalid flow. Start from Step 1.</h2>
        <button onClick={() => navigate("/")}>Go Home</button>
      </div>
    );
  }

  const { buildingType, analysis, step2, sessionId, subOption, budget } = state;
  const data = BUILDING_RULES[buildingType];

  if (!data) {
    return (
      <div className="s3-error">
        <h2>❌ No rules found for "{buildingType}"</h2>
        <button onClick={() => navigate("/")}>Go Home</button>
      </div>
    );
  }

  const [userRules,    setUserRules]    = useState({});
  const [score,        setScore]        = useState(100);
  const [showCompass,  setShowCompass]  = useState(false);
  const [saving,       setSaving]       = useState(false);
  const [saveStatus,   setSaveStatus]   = useState("");   // "" | "saving" | "ready" | "error"

  // Init AI defaults
  useEffect(() => {
    const init = {};
    data.vastuRules.forEach(r => { init[r.id] = r.ai; });
    setUserRules(init);
  }, [buildingType]);

  // Score calculation
  useEffect(() => {
    if (!data.vastuRules.length) return;
    const total = data.vastuRules.reduce(
      (sum, r) => sum + (userRules[r.id] === r.ai ? 100 : 60), 0
    );
    setScore(Math.round(total / data.vastuRules.length));
  }, [userRules]);

  // Pre-load dataset when component mounts (call backend to scan+store)
  useEffect(() => {
    if (!buildingType || !subOption) return;
    setSaveStatus("saving");
    axios.post(`${API}/step3/save-rules`, {
      sessionId:    sessionId || "no-session",
      buildingType: buildingType,
      subOption:    subOption || "",
      userRules:    {},
      vastuScore:   score,
      safetyRules:  data.safetyRules,
    }).then(res => {
      setSaveStatus("ready");
      console.log(`[Step3] ${res.data.modelsReady} models ready`);
    }).catch(err => {
      setSaveStatus("error");
      console.warn("[Step3] backend pre-load failed:", err.message);
    });
  }, [buildingType, subOption]);

  const updateRule = (id, value) => setUserRules(prev => ({ ...prev, [id]: value }));

  const sharedState = {
    buildingType, userRules, score,
    safetyRules: data.safetyRules,
    analysis, step2, sessionId, subOption, budget,
  };

  // Save rules to backend then navigate
  const handleContinue = async (mode) => {
    setSaving(true);
    try {
      await axios.post(`${API}/step3/save-rules`, {
        sessionId:    sessionId || "no-session",
        buildingType: buildingType,
        subOption:    subOption || "",
        userRules,
        vastuScore:   score,
        safetyRules:  data.safetyRules,
      });
    } catch (e) {
      console.warn("[Step3] save-rules failed:", e.message);
    }
    setSaving(false);
    const route = mode === "ai" ? "/step4" : "/step4-1";
    navigate(route, { state: { ...sharedState, mode } });
  };

  const scoreColor = score >= 85 ? "#10b981" : score >= 70 ? "#f59e0b" : "#ef4444";
  const scoreLabel = score >= 85 ? "Excellent Vastu" : score >= 70 ? "Good — Minor Adjustments" : "Poor — Needs Correction";

  return (
    <div className="s3-wrap">

      {/* HEADER */}
      <div className="s3-header">
        <h1>🏛 Step 3 — Vastu & Safety Rules</h1>
        <p>{buildingType.charAt(0).toUpperCase() + buildingType.slice(1)} — AI Vastu Recommendation + Your Customization</p>
        {saveStatus === "saving" && <span className="s3-status-badge s3-status-loading">⏳ Preparing models...</span>}
        {saveStatus === "ready"  && <span className="s3-status-badge s3-status-ok">✅ Models ready</span>}
        {saveStatus === "error"  && <span className="s3-status-badge s3-status-err">⚠️ Backend offline</span>}
      </div>

      {/* IMAGE + SAFETY */}
      <div className="s3-top-row">
        <div className="s3-img-wrap">
          <img src={data.image} alt={buildingType} className="s3-building-img" />
          <div className="s3-type-badge">{buildingType.toUpperCase()}</div>
          {subOption && <div className="s3-sub-badge">{subOption}</div>}
        </div>

        <div className="s3-safety-box">
          <h3>🦺 Safety Compliance</h3>
          <p className="s3-safety-sub">AI Recommended — Mandatory Requirements</p>
          <ul className="s3-safety-list">
            {data.safetyRules.map((rule, i) => (
              <li key={i}><span className="s3-check">✔</span>{rule}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* COMPASS */}
      <div className="s3-section">
        <div className="s3-section-header">
          <h2>🧭 Vastu Direction Reference</h2>
          <button className="s3-toggle-btn" onClick={() => setShowCompass(!showCompass)}>
            {showCompass ? "Hide Compass ▲" : "Show Compass ▼"}
          </button>
        </div>
        {showCompass && (
          <div className="s3-compass-grid">
            {COMPASS_ZONES.map(z => (
              <div key={z.dir} className="s3-compass-cell" style={{ borderLeft:`3px solid ${z.bg}` }}>
                <span className="s3-cmp-short" style={{ color:z.bg }}>{z.short}</span>
                <span className="s3-cmp-dir">{z.dir}</span>
                <span className="s3-cmp-tamil" style={{ color:z.bg }}>{z.tamil}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* VASTU RULES */}
      <div className="s3-section">
        <h2>🏠 Vastu Room Placement</h2>
        <p className="s3-vastu-sub">AI sets the correct Vastu. Customize — score updates live.</p>
        <div className="s3-rules-grid">
          {data.vastuRules.map(rule => {
            const isMatch  = userRules[rule.id] === rule.ai;
            const zoneData = COMPASS_ZONES.find(z => z.dir === rule.ai);
            return (
              <div key={rule.id} className={`s3-rule-card ${isMatch ? "rule-match" : "rule-mismatch"}`}>
                <div className="s3-rule-header">
                  <span className="s3-rule-label">{rule.label}</span>
                  <span className="s3-rule-corner" style={{ background: zoneData?.bg || "#64748b" }}>
                    {rule.corner}
                  </span>
                </div>
                <p className="s3-rule-reason">💡 {rule.reason}</p>
                <div className="s3-ai-rec">
                  <span className="s3-ai-tag">🤖 AI Recommends:</span>
                  <strong>{rule.ai}</strong>
                </div>
                <div className="s3-options">
                  {rule.options.map(opt => {
                    const active   = userRules[rule.id] === opt;
                    const optZone  = COMPASS_ZONES.find(z => z.dir === opt);
                    return (
                      <label
                        key={opt}
                        className={`s3-opt-label ${active ? "opt-active" : ""}`}
                        style={active ? { borderColor: optZone?.bg || "#3b82f6", color: optZone?.bg || "#3b82f6" } : {}}
                      >
                        <input type="radio" name={rule.id} checked={active} onChange={() => updateRule(rule.id, opt)} />
                        {opt}
                        {opt === rule.ai && <span className="s3-ai-star">★ AI</span>}
                      </label>
                    );
                  })}
                </div>
                <div className={`s3-match-tag ${isMatch ? "match-ok" : "match-warn"}`}>
                  {isMatch ? "✅ Matches AI Recommendation" : "⚠️ Custom — Score reduced"}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SCORE */}
      <div className="s3-score-wrap">
        <div className="s3-score-bar-row">
          <span className="s3-score-lbl">Vastu Compatibility Score</span>
          <span className="s3-score-num" style={{ color: scoreColor }}>{score} / 100</span>
        </div>
        <div className="s3-score-track">
          <div className="s3-score-fill" style={{ width:`${score}%`, background:scoreColor }} />
        </div>
        <p className="s3-score-label" style={{ color: scoreColor }}>{scoreLabel}</p>
      </div>

      {/* ACTIONS */}
      <div className="s3-actions">
        <button className="s3-ai-btn" onClick={() => handleContinue("ai")} disabled={saving}>
          {saving ? "⏳ Saving..." : "🤖 Continue with AI Design"}
        </button>
        <button className="s3-custom-btn" onClick={() => handleContinue("custom")} disabled={saving}>
          ✏️ Generate from My Rules
        </button>
      </div>

    </div>
  );
}