import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import "./Step4.css";
import { generateLayout } from "./LayoutGenerator";
import ThreeDViewer from "./ThreeDViewer";

const API = "http://127.0.0.1:8000";

const vsColor = s => s >= 85 ? "#10b981" : s >= 70 ? "#f59e0b" : "#ef4444";

const BUDGET_MAP = {
  low:      { label: "Economy",  priceRange: "₹10–16L",  accentColor: "#3b82f6" },
  mid:      { label: "Standard", priceRange: "₹17–22L",  accentColor: "#10b981" },
  high:     { label: "Luxury",   priceRange: "₹24L+",    accentColor: "#8b5cf6" },
  economy:  { label: "Economy",  priceRange: "₹10–16L",  accentColor: "#3b82f6" },
  standard: { label: "Standard", priceRange: "₹17–22L",  accentColor: "#10b981" },
  luxury:   { label: "Luxury",   priceRange: "₹24L+",    accentColor: "#8b5cf6" },
};

function seededRandom(seed) {
  let s = seed;
  return function () {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

const MODEL_NAMES = {
  low:  ["Compact Classic","Budget Home","Simple Nest","Basic Villa","Starter Home","Economy House","Minimal Abode","Plain Cottage","Value Home","Entry Casa"],
  mid:  ["Urban Comfort","City Nest","Modern Home","Garden Villa","Heritage House","Sunrise Bungalow","Prime Residence","Classic Estate","Elegant Casa","Smart Villa"],
  high: ["Royal Manor","Luxury Palace","Grand Estate","Elite Mansion","Premium Villa","Sovereign Home","Prestige Abode","Imperial Casa","Opulent Bungalow","Diamond Residence"],
};

const FEATURES_BY_BUDGET = {
  low:  [["Basic Kitchen","Ceramic Flooring"],["Single Bathroom","Plaster Walls"],["Tiled Roof","Basic Wiring"],["Open Parking","Simple Garden"],["Ventilated Rooms","Flat Roof"]],
  mid:  [["Modular Kitchen","False Ceiling","Wooden Flooring"],["2 Bathrooms","Granite Flooring","Pop Design"],["Balcony","Modular Wardrobe","Porch"],["Study Room","Utility Area","Parking"],["Landscaped Garden","Security Door","CCTV Points"]],
  high: [["Italian Marble","False Ceiling","Smart Home","Home Theater"],["Modular Kitchen","Chimney","2 Balconies","Jacuzzi"],["Wooden Flooring","Gym Room","Terrace Garden","Solar Panel"],["Swimming Pool","Servant Room","Elevator","CCTV"],["Pooja Room","Vastu Certified","Rainwater Harvesting","EV Charging"]],
};

const SQFT_RANGE = {
  "1BHK": { low:[550,750],  mid:[700,950],  high:[900,1200]  },
  "2BHK": { low:[850,1100], mid:[1000,1400], high:[1300,1800] },
  "3BHK": { low:[1200,1500],mid:[1500,2000], high:[2000,3000] },
};

const ROMAN = ["II","III","IV","V","VI","VII","VIII","IX","X","XI","XII","XIII","XIV","XV","XVI","XVII","XVIII","XIX","XX","XXI","XXII","XXIII","XXIV","XXV","XXVI","XXVII","XXVIII","XXIX","XXX"];

function generateModels(bhk, budgetKey, userRules = {}, vastuBaseScore = 85, count = 420) {
  const nb = budgetKey === "economy" ? "low" : budgetKey === "standard" ? "mid" : budgetKey === "luxury" ? "high" : budgetKey || "mid";
  const rng = seededRandom((bhk.charCodeAt(0) * 31 + (bhk.charCodeAt(1) || 0) * 17) * (nb.charCodeAt(0) * 7 + 13));
  const names = MODEL_NAMES[nb] || MODEL_NAMES.mid;
  const featureSets = FEATURES_BY_BUDGET[nb] || FEATURES_BY_BUDGET.mid;
  const range = SQFT_RANGE[bhk]?.[nb] || [1000, 1500];
  const [sqftMin, sqftMax] = range;
  const vastuBoost = Object.keys(userRules).length > 0 ? 4 : 0;

  return Array.from({ length: count }, (_, i) => {
    const nameBase    = names[i % names.length];
    const variantIdx  = Math.floor(i / names.length);
    const nameVariant = variantIdx > 0 ? ` ${ROMAN[variantIdx - 1] || i}` : "";
    const sqft        = Math.round(sqftMin + rng() * (sqftMax - sqftMin));
    const floors      = nb === "high" ? (rng() > 0.4 ? 2 : rng() > 0.7 ? 3 : 1) : nb === "mid" ? (rng() > 0.6 ? 2 : 1) : 1;
    const featureSet  = featureSets[i % featureSets.length];
    const rawVastu    = Math.round((nb === "high" ? 78 : nb === "mid" ? 70 : 60) + rng() * 22 + vastuBoost);
    const layoutConfig = generateLayout(bhk, sqft, i);
    return {
      id:          `${bhk}-${nb}-${i}`,
      name:        `${nameBase}${nameVariant}`,
      sqft,
      floors,
      budget:      nb,
      sub_option:  bhk,
      vastu_score: Math.min(99, Math.max(40, rawVastu)),
      features:    featureSet.join(", "),
      image_path:  null,
      layoutConfig,
    };
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// gen2D – Professional floor plan SVG
// ─────────────────────────────────────────────────────────────────────────────
function gen2D(bhk, sqft, userRules, layoutConfig) {
  if (!layoutConfig) {
    layoutConfig = generateLayout(bhk, sqft, 0);
  }

  const { rooms, walls } = layoutConfig;
  const SVG_W = 860;
  const SVG_H = 640;

  if (!rooms || rooms.length === 0) {
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
      `<svg width="${SVG_W}" height="${SVG_H}" xmlns="http://www.w3.org/2000/svg">
        <rect width="${SVG_W}" height="${SVG_H}" fill="#fff"/>
        <text x="${SVG_W/2}" y="${SVG_H/2}" text-anchor="middle" font-size="18" fill="red">No floor plan data</text>
      </svg>`
    )}`;
  }

  const rawMinX = Math.min(...rooms.map(r => r.x));
  const rawMinY = Math.min(...rooms.map(r => r.y));
  const rawMaxX = Math.max(...rooms.map(r => r.x + r.w));
  const rawMaxY = Math.max(...rooms.map(r => r.y + r.h));
  const rawW = rawMaxX - rawMinX;
  const rawH = rawMaxY - rawMinY;

  const LEGEND_W = 160;
  const TABLE_W  = 220;
  const COMPASS_R = 26;
  const DIM_OFFSET = 28;
  const PAD = 14;

  const planAreaX = DIM_OFFSET + PAD;
  const planAreaY = DIM_OFFSET + PAD;
  const planAreaW = SVG_W - TABLE_W - PAD * 2 - DIM_OFFSET;
  const planAreaH = SVG_H - PAD * 2 - DIM_OFFSET - 40;

  const scaleX = planAreaW / rawW;
  const scaleY = planAreaH / rawH;
  const scale = Math.min(scaleX, scaleY, 1.6);

  const scaledW = rawW * scale;
  const scaledH = rawH * scale;

  const tx = x => Math.round((x - rawMinX) * scale + planAreaX + (planAreaW - scaledW) / 2);
  const ty = y => Math.round((y - rawMinY) * scale + planAreaY + (planAreaH - scaledH) / 2);
  const ts = v => Math.round(v * scale);

  const ROOM_COLORS = {
    living: "#f0f4f8", dining: "#f5f0eb", master: "#eef3ee", bedroom: "#eef3ee",
    bed2: "#f0eeee", bed3: "#f0eeee", kitchen: "#fdf6ec", bathroom: "#eaf2fa",
    bath1: "#eaf2fa", bath2: "#eaf2fa", toilet: "#eaf2fa", sitout: "#f8f8f0",
    balcony: "#f8f8f0", pooja: "#fdf0f0", study: "#f0eef8", utility: "#f5f5f0",
  };

  const HATCH_ROOMS = new Set(["bathroom","bath1","bath2","toilet"]);
  const DOTS_ROOMS = new Set(["sitout","balcony"]);

  const renderRooms = () => rooms.map(room => {
    const rx = tx(room.x);
    const ry = ty(room.y);
    const rw = ts(room.w);
    const rh = ts(room.h);
    const cx = rx + rw / 2;
    const cy = ry + rh / 2;
    const fill = ROOM_COLORS[room.id] || "#f8f8f8";
    const isSmall = rw < 52 || rh < 38;

    let pattern = "";
    if (HATCH_ROOMS.has(room.id)) {
      pattern = `<pattern id="hatch_${room.id}" width="6" height="6" patternUnits="userSpaceOnUse">
        <path d="M 0 6 L 6 0" stroke="#cde" stroke-width="0.8"/>
      </pattern>`;
    }
    if (DOTS_ROOMS.has(room.id)) {
      pattern = `<pattern id="dots_${room.id}" width="8" height="8" patternUnits="userSpaceOnUse">
        <circle cx="4" cy="4" r="1.2" fill="#bbb"/>
      </pattern>`;
    }

    const patFill = HATCH_ROOMS.has(room.id)
      ? `url(#hatch_${room.id})`
      : DOTS_ROOMS.has(room.id)
      ? `url(#dots_${room.id})`
      : "none";

    const labelLines = room.label.split(" / ");
    const labelFontSize = isSmall ? 8 : 10;
    const dimFontSize = isSmall ? 7 : 9;
    const labelY = labelLines.length > 1 ? cy - 10 : cy - 5;

    return `
      <defs>${pattern}</defs>
      <rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" fill="${fill}" stroke="#222" stroke-width="1.8"/>
      ${patFill !== "none" ? `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" fill="${patFill}" opacity="0.5"/>` : ""}
      ${labelLines.map((line, i) =>
        `<text x="${cx}" y="${labelY + i * (labelFontSize + 2)}"
          text-anchor="middle" dominant-baseline="middle"
          font-size="${labelFontSize}" font-family="Georgia,serif"
          font-weight="bold" fill="#1a1a1a">${line}</text>`
      ).join("")}
      ${!isSmall ? `<text x="${cx}" y="${cy + (labelLines.length > 1 ? 12 : 8)}"
        text-anchor="middle" dominant-baseline="middle"
        font-size="${dimFontSize}" font-family="monospace" fill="#555">
        ${room.widthFt.toFixed(1)}' × ${room.depthFt.toFixed(1)}'
      </text>` : ""}
    `;
  }).join("");

  const renderWalls = () => {
    if (!walls) return "";
    const outer = walls.slice(0, 4);
    const inner = walls.slice(4);
    return [
      ...outer.map(([x1,y1,x2,y2]) =>
        `<line x1="${tx(x1)}" y1="${ty(y1)}" x2="${tx(x2)}" y2="${ty(y2)}" stroke="#111" stroke-width="3.5"/>`),
      ...inner.map(([x1,y1,x2,y2]) =>
        `<line x1="${tx(x1)}" y1="${ty(y1)}" x2="${tx(x2)}" y2="${ty(y2)}" stroke="#333" stroke-width="2"/>`),
    ].join("");
  };

  const renderDoors = () => {
    const entrance = rooms.find(r => r.id === "sitout" || r.id === "living");
    if (!entrance) return "";
    const dr = 18;
    const dx = tx(entrance.x) + ts(entrance.w) * 0.65;
    const dy = ty(entrance.y);
    return `<g stroke="#444" stroke-width="1.6" fill="none">
      <line x1="${dx}" y1="${dy}" x2="${dx}" y2="${dy + dr}"/>
      <path d="M ${dx} ${dy} A ${dr} ${dr} 0 0 1 ${dx + dr} ${dy + dr}"/>
    </g>`;
  };

  const renderDimensions = () => {
    const px1 = planAreaX + (planAreaW - scaledW) / 2;
    const py1 = planAreaY + (planAreaH - scaledH) / 2;
    const px2 = px1 + scaledW;
    const py2 = py1 + scaledH;
    const wFt = (rawW / 7).toFixed(0);
    const dFt = (rawH / 7).toFixed(0);
    return `
      <line x1="${px1}" y1="${py1 - 14}" x2="${px2}" y2="${py1 - 14}"
        stroke="#888" stroke-width="1" stroke-dasharray="4,3"/>
      <text x="${(px1+px2)/2}" y="${py1 - 18}" text-anchor="middle"
        font-size="9.5" fill="#666" font-family="monospace">${wFt}'-0"</text>
      <line x1="${px1 - 14}" y1="${py1}" x2="${px1 - 14}" y2="${py2}"
        stroke="#888" stroke-width="1" stroke-dasharray="4,3"/>
      <text x="${px1 - 18}" y="${(py1+py2)/2}" text-anchor="middle"
        font-size="9.5" fill="#666" font-family="monospace"
        transform="rotate(-90 ${px1-18} ${(py1+py2)/2})">${dFt}'-0"</text>
    `;
  };

  const renderAreaTable = () => {
    const TABLE_X = SVG_W - TABLE_W - PAD;
    const ROW_H = 20;
    const HEADER_H = 28;
    const TABLE_H = HEADER_H + rooms.length * ROW_H + 8;
    const TABLE_Y = (SVG_H - TABLE_H) / 2;
    const totalArea = rooms.reduce((s, r) => s + r.widthFt * r.depthFt, 0).toFixed(0);

    const rows = rooms.map((room, i) => {
      const area = (room.widthFt * room.depthFt).toFixed(0);
      const ry = TABLE_Y + HEADER_H + i * ROW_H;
      const bg = i % 2 === 0 ? "#fafafa" : "#fff";
      return `
        <rect x="${TABLE_X}" y="${ry}" width="${TABLE_W}" height="${ROW_H}" fill="${bg}"/>
        <text x="${TABLE_X + 6}" y="${ry + 13}" font-size="9" fill="#333" font-family="Georgia,serif">${room.label}</text>
        <text x="${TABLE_X + TABLE_W - 6}" y="${ry + 13}" text-anchor="end" font-size="9" fill="#555" font-family="monospace">${room.widthFt.toFixed(1)}' × ${room.depthFt.toFixed(1)}' = ${area} sq.ft</text>
      `;
    });

    return `
      <rect x="${TABLE_X}" y="${TABLE_Y}" width="${TABLE_W}" height="${TABLE_H}" fill="#fff" stroke="#bbb" stroke-width="1.2" rx="3"/>
      <rect x="${TABLE_X}" y="${TABLE_Y}" width="${TABLE_W}" height="${HEADER_H}" fill="#1a1a2e" rx="3"/>
      <text x="${TABLE_X + TABLE_W/2}" y="${TABLE_Y + 17}" text-anchor="middle" font-size="11" font-weight="bold" fill="#fff" font-family="Georgia,serif">AREA STATEMENT</text>
      ${rows.join("")}
      <line x1="${TABLE_X}" y1="${TABLE_Y + HEADER_H + rooms.length * ROW_H}" x2="${TABLE_X + TABLE_W}" y2="${TABLE_Y + HEADER_H + rooms.length * ROW_H}" stroke="#bbb" stroke-width="1"/>
      <text x="${TABLE_X + TABLE_W - 6}" y="${TABLE_Y + HEADER_H + rooms.length * ROW_H + 16}" text-anchor="end" font-size="9" font-weight="bold" fill="#1a1a2e" font-family="monospace">Total: ${totalArea} sq.ft</text>
    `;
  };

  const renderLegend = () => {
    const LX = SVG_W - TABLE_W - PAD;
    const LY = SVG_H - 90;
    return `
      <rect x="${LX}" y="${LY}" width="200" height="80" fill="#fff" stroke="#bbb" stroke-width="1.2" rx="3"/>
      <text x="${LX+8}" y="${LY+16}" font-size="10" font-weight="bold" fill="#1a1a2e" font-family="Georgia,serif">LEGEND</text>
      <line x1="${LX+8}" y1="${LY+28}" x2="${LX+38}" y2="${LY+28}" stroke="#111" stroke-width="3.5"/>
      <text x="${LX+44}" y="${LY+32}" font-size="9" fill="#444">Outer Wall (9")</text>
      <line x1="${LX+8}" y1="${LY+44}" x2="${LX+38}" y2="${LY+44}" stroke="#333" stroke-width="2"/>
      <text x="${LX+44}" y="${LY+48}" font-size="9" fill="#444">Inner Wall (4.5")</text>
      <path d="M ${LX+8} ${LY+60} L ${LX+22} ${LY+60} A 14 14 0 0 0 ${LX+22} ${LY+74}" fill="none" stroke="#444" stroke-width="1.6"/>
      <text x="${LX+44}" y="${LY+70}" font-size="9" fill="#444">Door swing</text>
    `;
  };

  const CX = SVG_W - TABLE_W - PAD - 36;
  const CY = 32;
  const compass = `
    <circle cx="${CX}" cy="${CY}" r="${COMPASS_R}" fill="#f8f8f8" stroke="#888" stroke-width="1.2"/>
    <polygon points="${CX},${CY-COMPASS_R+4} ${CX-5},${CY} ${CX},${CY-8} ${CX+5},${CY}" fill="#c00"/>
    <polygon points="${CX},${CY+COMPASS_R-4} ${CX-5},${CY} ${CX},${CY+8} ${CX+5},${CY}" fill="#888"/>
    <text x="${CX}" y="${CY - COMPASS_R - 4}" text-anchor="middle" font-size="10" font-weight="bold" fill="#c00">N</text>
    <text x="${CX}" y="${CY + COMPASS_R + 12}" text-anchor="middle" font-size="9" fill="#888">S</text>
    <text x="${CX - COMPASS_R - 6}" y="${CY+4}" text-anchor="middle" font-size="9" fill="#888">W</text>
    <text x="${CX + COMPASS_R + 6}" y="${CY+4}" text-anchor="middle" font-size="9" fill="#888">E</text>
  `;

  const totalSqft = rooms.reduce((s, r) => s + r.widthFt * r.depthFt, 0).toFixed(0);
  const titleBar = `
    <rect x="0" y="${SVG_H - 32}" width="${SVG_W - TABLE_W - PAD * 2}" height="32" fill="#1a1a2e"/>
    <text x="14" y="${SVG_H - 12}" font-size="11" fill="#fff" font-family="Georgia,serif" font-weight="bold">
      ${bhk} FLOOR PLAN — ${totalSqft} SQ.FT — SCALE 1:75
    </text>
  `;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SVG_W}" height="${SVG_H}" viewBox="0 0 ${SVG_W} ${SVG_H}">
    <rect width="${SVG_W}" height="${SVG_H}" fill="#ffffff"/>
    <defs>
      <pattern id="grid" width="14" height="14" patternUnits="userSpaceOnUse">
        <path d="M 14 0 L 0 0 0 14" fill="none" stroke="#f0f0f0" stroke-width="0.5"/>
      </pattern>
    </defs>
    <rect x="${planAreaX - PAD}" y="${planAreaY - PAD}"
      width="${SVG_W - TABLE_W - PAD * 2 - DIM_OFFSET}"
      height="${SVG_H - 32}"
      fill="url(#grid)"/>
    ${renderRooms()}
    ${renderWalls()}
    ${renderDoors()}
    ${renderDimensions()}
    ${renderAreaTable()}
    ${renderLegend()}
    ${compass}
    ${titleBar}
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const PAGE_SIZE = 60;

export default function Step4AI() {
  const navigate  = useNavigate();
  const { state } = useLocation();

  if (!state?.buildingType) {
    return <div className="s4-error">❌ Invalid Flow — restart from Step 1.<button onClick={() => navigate("/")}>Go Home</button></div>;
  }

  const { buildingType = "house", subOption = "1BHK", userRules = {}, score = 100, safetyRules = [], analysis = {}, step2 = {}, sessionId, budget = "mid" } = state;
  const subOpt = subOption || "1BHK";
  const budgetKey = (budget || "mid").toLowerCase();
  const budgetInfo = BUDGET_MAP[budgetKey] || BUDGET_MAP.mid;

  const computedVastuBase = useMemo(() => {
    if (!userRules || Object.keys(userRules).length === 0) return score || 85;
    const ideal = { living:"North-East", master_bedroom:"South-West", kitchen:"South-East", toilet:"North-West", water:"North-East", entrance:"North-East" };
    let correct = 0, total = 0;
    Object.entries(ideal).forEach(([k, v]) => { if (userRules[k] !== undefined) { total++; if (userRules[k] === v) correct++; } });
    return total > 0 ? Math.round(60 + (correct / total) * 39) : (score || 85);
  }, [userRules, score]);

  const allModels = useMemo(() => generateModels(subOpt, budgetKey, userRules, computedVastuBase, 420), [subOpt, budgetKey, userRules, computedVastuBase]);
  const [selectedModel, setSelectedModel] = useState(null);
  const [filterVastu, setFilterVastu] = useState(false);
  const [sortBy, setSortBy] = useState("default");
  const [page, setPage] = useState(0);
  const [backendModels, setBackendModels] = useState([]);
  const [backendLoading, setBackendLoading] = useState(true);
  const [loadingFloorplans, setLoadingFloorplans] = useState(false);

  // ✅ Save selected model to localStorage whenever it changes
  useEffect(() => {
    if (selectedModel) {
      localStorage.setItem("selectedModel", JSON.stringify(selectedModel));
    }
  }, [selectedModel]);

  useEffect(() => {
    setBackendLoading(true);
    axios.get(`${API}/models?sub_option=${subOpt}&budget=${budgetKey}&limit=420&offset=0`)
      .then(res => setBackendModels(res.data.models || []))
      .catch(() => setBackendModels([]))
      .finally(() => setBackendLoading(false));
    setSelectedModel(null);
    setPage(0);
  }, [subOpt, budgetKey]);

  const mergedModels = useMemo(() => {
    let base = backendModels.length > 0 ? backendModels : allModels;
    return base.map(model => {
      if (!model.layoutConfig) {
        let seed = 0;
        const str = model.id || model.name || `${model.sub_option}_${model.sqft}_${Math.random()}`;
        for (let i = 0; i < str.length; i++) {
          seed = (seed * 31 + str.charCodeAt(i)) & 0xffffffff;
        }
        seed = Math.abs(seed);
        model.layoutConfig = generateLayout(model.sub_option || subOpt, model.sqft || 800, seed);
      }
      return model;
    });
  }, [backendModels, allModels, subOpt]);

  const displayModels = useMemo(() => {
    let list = [...mergedModels];
    if (filterVastu) list = list.filter(m => (m.vastu_score ?? 85) >= 70);
    if (sortBy === "vastu") list.sort((a,b) => (b.vastu_score??85) - (a.vastu_score??85));
    if (sortBy === "sqft") list.sort((a,b) => a.sqft - b.sqft);
    if (sortBy === "sqft_desc") list.sort((a,b) => b.sqft - a.sqft);
    return list;
  }, [mergedModels, filterVastu, sortBy]);

  const paged = displayModels.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const totalPages = Math.ceil(displayModels.length / PAGE_SIZE);
  const vastuMatched = mergedModels.filter(m => (m.vastu_score ?? 85) >= 70).length;
  const totalCount = mergedModels.length;

  const goToInterior = useCallback(() => {
    if (!selectedModel) { alert("Please select a model first"); return; }
    const features = typeof selectedModel.features === "string" ? selectedModel.features.split(",").map(f => f.trim()) : (selectedModel.features || []);
    navigate("/interior-ai", { state: { detectedBuildingType: buildingType, buildingType, selectedModel: { ...selectedModel, features }, subOption: subOpt, budget: budgetKey, userRules, score: computedVastuBase, safetyRules, analysis, step2, sessionId, configType: "AI Generated" } });
  }, [selectedModel, buildingType, subOpt, budgetKey, userRules, computedVastuBase, safetyRules, analysis, step2, sessionId, navigate]);

  const modelImageSrc = useCallback((model) => {
    if (model.image_path) return `${API}/dataset-image?path=${encodeURIComponent(model.image_path)}`;
    return gen2D(model.sub_option || subOpt, model.sqft, userRules, model.layoutConfig);
  }, [subOpt, userRules]);

  const selectedFloorplan = useMemo(() => {
    if (!selectedModel) return null;
    if (!selectedModel.layoutConfig) {
      let seed = 0;
      const str = selectedModel.id || selectedModel.name;
      for (let i = 0; i < str.length; i++) seed = (seed * 31 + str.charCodeAt(i)) & 0xffffffff;
      seed = Math.abs(seed);
      selectedModel.layoutConfig = generateLayout(selectedModel.sub_option, selectedModel.sqft, seed);
    }
    return gen2D(selectedModel.sub_option, selectedModel.sqft, userRules, selectedModel.layoutConfig);
  }, [selectedModel, userRules, subOpt]);

  return (
    <div className="s4-wrap">
      <div className="s4-header">
        <div className="s4-header-left">
          <div className="s4-breadcrumb">Step 4 of 5</div>
          <h1>🏠 {subOpt} House Models</h1>
          <p className="s4-header-sub"><span className="s4-budget-chip" style={{ background: `${budgetInfo.accentColor}22`, color: budgetInfo.accentColor, border: `1px solid ${budgetInfo.accentColor}44` }}>{budgetInfo.label} · {budgetInfo.priceRange}</span>&nbsp;&nbsp;<span className="s4-count-chip">{totalCount} models available</span></p>
        </div>
        <div className="s4-header-stats">
          <div className="s4-hstat"><strong style={{ color: "#10b981" }}>{vastuMatched}</strong><span>Vastu ✓</span></div>
          <div className="s4-hstat"><strong style={{ color: budgetInfo.accentColor }}>{subOpt}</strong><span>BHK Type</span></div>
          <div className="s4-hstat"><strong style={{ color: vsColor(computedVastuBase) }}>{computedVastuBase}%</strong><span>Your Vastu</span></div>
        </div>
      </div>

      <div className="s4-filters">
        <label className="s4-filter-toggle"><input type="checkbox" checked={filterVastu} onChange={e => { setFilterVastu(e.target.checked); setPage(0); }} /><span>Vastu 70%+ only</span></label>
        <div className="s4-sort-row"><span className="s4-sort-lbl">Sort:</span>
          {[{ key:"default", label:"Default" }, { key:"vastu", label:"Best Vastu" }, { key:"sqft", label:"Area ↑" }, { key:"sqft_desc", label:"Area ↓" }].map(s => (
            <button key={s.key} className={`s4-sort-btn ${sortBy === s.key ? "s4-sort-active" : ""}`} style={sortBy === s.key ? { borderColor: budgetInfo.accentColor, color: budgetInfo.accentColor } : {}} onClick={() => { setSortBy(s.key); setPage(0); }}>{s.label}</button>
          ))}
        </div>
        <span className="s4-showing-txt">Showing {paged.length} of {displayModels.length}</span>
      </div>

      <div className="s4-model-grid">
        {paged.map((model) => {
          const active = selectedModel?.id === model.id;
          const vs = model.vastu_score ?? 85;
          return (
            <div key={model.id} className={`s4-model-card ${active ? "s4-card-active" : ""}`} style={active ? { borderColor: budgetInfo.accentColor, boxShadow: `0 0 0 2px ${budgetInfo.accentColor}44` } : {}} onClick={() => setSelectedModel(model)}>
              <div className="s4-thumb-wrap">
                <img src={modelImageSrc(model)} alt={model.name} className="s4-thumb" loading="lazy" onError={e => { e.target.onerror = null; e.target.src = gen2D(model.sub_option || subOpt, model.sqft, userRules, model.layoutConfig); }} />
                {active && <div className="s4-selected-badge" style={{ background: budgetInfo.accentColor }}>✓ Selected</div>}
                <div className="s4-vastu-chip" style={{ color: vsColor(vs) }}>🧭 {vs}%</div>
              </div>
              <div className="s4-card-body"><p className="s4-card-name">{model.name}</p><div className="s4-card-meta"><span>📐 {model.sqft} sq.ft</span><span>🏠 {model.floors}F</span></div><div className="s4-vastu-bar"><div className="s4-vastu-fill" style={{ width: `${vs}%`, background: vsColor(vs) }} /></div></div>
            </div>
          );
        })}
      </div>

      {totalPages > 1 && (
        <div className="s4-pagination">
          <button className="s4-page-btn" disabled={page === 0} onClick={() => { setPage(p => p-1); window.scrollTo(0,0); }}>← Prev</button>
          <div className="s4-page-nums">{Array.from({ length: Math.min(totalPages, 7) }, (_, i) => { const pg = page <= 3 ? i : page >= totalPages-4 ? totalPages-7+i : page-3+i; if (pg < 0 || pg >= totalPages) return null; return <button key={pg} className={`s4-page-num ${page === pg ? "s4-page-active" : ""}`} style={page === pg ? { background: budgetInfo.accentColor } : {}} onClick={() => { setPage(pg); window.scrollTo(0,0); }}>{pg+1}</button>; })}</div>
          <button className="s4-page-btn" disabled={page >= totalPages-1} onClick={() => { setPage(p => p+1); window.scrollTo(0,0); }}>Next →</button>
        </div>
      )}

      {selectedModel && (
        <div className="s4-preview-panel" style={{ borderColor: `${budgetInfo.accentColor}44` }}>
          <div className="s4-preview-header"><div><h3>📐 {selectedModel.name}</h3><div className="s4-preview-chips"><span>📏 {selectedModel.sqft} sq.ft</span><span>🏠 {selectedModel.floors} Floor{selectedModel.floors > 1 ? "s" : ""}</span><span style={{ color: vsColor(selectedModel.vastu_score ?? 85) }}>🧭 Vastu {selectedModel.vastu_score ?? 85}%</span><span style={{ color: budgetInfo.accentColor }}>💰 {budgetInfo.label}</span></div></div></div>
          <div className="s4-pv-vastu"><span>Vastu Compatibility</span><span style={{ color: vsColor(selectedModel.vastu_score ?? 85), fontWeight: 700 }}>{selectedModel.vastu_score ?? 85}%</span></div>
          <div className="s4-pv-bar"><div style={{ width: `${selectedModel.vastu_score ?? 85}%`, background: vsColor(selectedModel.vastu_score ?? 85), height: "100%", borderRadius: 99 }} /></div>
          <div className="s4-preview-row">
            <div className="s4-preview-box">
              <div className="s4-preview-label"><span>📋 2D Floor Plan</span><span className="s4-preview-tag">Generated · Deterministic</span></div>
              {selectedFloorplan ? (
                <img src={selectedFloorplan} alt="2D Floor Plan" style={{ width: "100%", borderRadius: "8px", border: "1px solid #ddd" }} />
              ) : (
                <div style={{ textAlign: "center", padding: "40px" }}>Loading...</div>
              )}
            </div>
            <div className="s4-preview-box">
              <div className="s4-preview-label"><span>🏗 3D View</span><span className="s4-preview-tag">Interactive · Real 3D</span></div>
              <ThreeDViewer layout={selectedModel.layoutConfig} floors={selectedModel.floors} budget={selectedModel.budget || budgetKey} />
            </div>
          </div>
          {selectedModel.features && (<div className="s4-model-details">{(typeof selectedModel.features === "string" ? selectedModel.features.split(",").map(f => f.trim()) : selectedModel.features || []).map((f,i) => (<span key={i} className="s4-feature-tag" style={{ borderColor: `${budgetInfo.accentColor}44`, color: budgetInfo.accentColor }}>✅ {f}</span>))}</div>)}
          <button className="s4-next-btn" style={{ background: `linear-gradient(135deg, ${budgetInfo.accentColor}, ${budgetInfo.accentColor}bb)` }} onClick={goToInterior}>Continue with This Model →</button>
        </div>
      )}
    </div>
  );
}