import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import ThreeDViewer from "./ThreeDViewer";
import "./Step5.css";

// ------------------------------------------------------------
// Helper: Build layoutConfig from user rooms (arranged in grid)
// ------------------------------------------------------------
function buildLayoutFromRooms(rooms) {
  if (!rooms.length) return { rooms: [], walls: [] };

  // Pack rooms in feet (similar to Step4 layout logic)
  const MARGIN_FT = 1.2;
  let currX = 0, currZ = 0, rowH = 0;
  const placed = [];

  for (const room of rooms) {
    const w = Number(room.width);
    const d = Number(room.height);
    if (isNaN(w) || isNaN(d) || w <= 0 || d <= 0) continue;
    if (currX + w + MARGIN_FT > 28 && currX > 0) {
      currX = 0;
      currZ += rowH + MARGIN_FT;
      rowH = d;
    } else {
      rowH = Math.max(rowH, d);
    }
    placed.push({
      id: String(room.id || room.name?.toLowerCase().replace(/\s/g, '') || Math.random()),
      label: room.name,
      widthFt: w,
      depthFt: d,
      x: currX,
      y: currZ,
      w: w,
      h: d,
    });
    currX += w + MARGIN_FT;
  }

  // Convert to pixel coordinates (scale = 8, margin = 30) – same as ThreeDViewer
  const scale = 8;
  const margin = 30;
  const layoutRooms = placed.map(r => ({
    id: r.id,
    label: r.label,
    widthFt: r.widthFt,
    depthFt: r.depthFt,
    x: margin + r.x * scale,
    y: margin + r.y * scale,
    w: r.widthFt * scale,
    h: r.depthFt * scale,
  }));

  return { rooms: layoutRooms, walls: [] };
}

// ------------------------------------------------------------
// Generate 2D SVG in the same professional style as Step4AI
// ------------------------------------------------------------
function generate2DSVGFromCustom(rooms, totalSqft, subOption = "CUSTOM") {
  if (!rooms || rooms.length === 0) return null;

  const SVG_W = 860;
  const SVG_H = 640;

  // Compute raw bounds (pixel coordinates)
  const rawMinX = Math.min(...rooms.map(r => r.x));
  const rawMinY = Math.min(...rooms.map(r => r.y));
  const rawMaxX = Math.max(...rooms.map(r => r.x + r.w));
  const rawMaxY = Math.max(...rooms.map(r => r.y + r.h));
  const rawW = rawMaxX - rawMinX;
  const rawH = rawMaxY - rawMinY;

  const LEGEND_W = 160;
  const TABLE_W = 220;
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

  // Room color mapping (same as Step4AI) – ✅ FIX: ensure id is string
  const ROOM_COLORS = {
    living: "#f0f4f8", dining: "#f5f0eb", master: "#eef3ee", bedroom: "#eef3ee",
    bed2: "#f0eeee", bed3: "#f0eeee", kitchen: "#fdf6ec", bathroom: "#eaf2fa",
    bath1: "#eaf2fa", bath2: "#eaf2fa", toilet: "#eaf2fa", sitout: "#f8f8f0",
    balcony: "#f8f8f0", pooja: "#fdf0f0", study: "#f0eef8", utility: "#f5f5f0",
  };

  const HATCH_ROOMS = new Set(["bathroom", "bath1", "bath2", "toilet"]);
  const DOTS_ROOMS = new Set(["sitout", "balcony"]);

  function getRoomColor(id) {
    const idStr = String(id).toLowerCase();
    if (idStr.includes("living")) return ROOM_COLORS.living;
    if (idStr.includes("dining")) return ROOM_COLORS.dining;
    if (idStr.includes("master")) return ROOM_COLORS.master;
    if (idStr.includes("bed")) return ROOM_COLORS.bedroom;
    if (idStr.includes("kitchen")) return ROOM_COLORS.kitchen;
    if (idStr.includes("bath") || idStr.includes("toilet")) return ROOM_COLORS.bathroom;
    if (idStr.includes("sitout")) return ROOM_COLORS.sitout;
    if (idStr.includes("balcony")) return ROOM_COLORS.balcony;
    return "#f8f8f8";
  }

  // Render rooms
  const roomsSVG = rooms.map((room, idx) => {
    const rx = tx(room.x);
    const ry = ty(room.y);
    const rw = ts(room.w);
    const rh = ts(room.h);
    const cx = rx + rw / 2;
    const cy = ry + rh / 2;
    const fill = getRoomColor(room.id);
    const isSmall = rw < 52 || rh < 38;

    let pattern = "";
    if (HATCH_ROOMS.has(room.id)) {
      pattern = `<pattern id="hatch_${idx}" width="6" height="6" patternUnits="userSpaceOnUse">
        <path d="M 0 6 L 6 0" stroke="#cde" stroke-width="0.8"/>
      </pattern>`;
    }
    if (DOTS_ROOMS.has(room.id)) {
      pattern = `<pattern id="dots_${idx}" width="8" height="8" patternUnits="userSpaceOnUse">
        <circle cx="4" cy="4" r="1.2" fill="#bbb"/>
      </pattern>`;
    }

    const patFill = HATCH_ROOMS.has(room.id) ? `url(#hatch_${idx})` :
                    DOTS_ROOMS.has(room.id) ? `url(#dots_${idx})` : "none";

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
        ${(room.widthFt).toFixed(1)}' × ${(room.depthFt).toFixed(1)}'
      </text>` : ""}
    `;
  }).join("");

  // Generate walls (simple bounding box + inner walls from room edges)
  const wallSegments = new Set();
  const addWall = (x1, y1, x2, y2) => {
    const key = `${Math.min(x1,x2)},${Math.min(y1,y2)},${Math.max(x1,x2)},${Math.max(y1,y2)}`;
    if (wallSegments.has(key)) return null;
    wallSegments.add(key);
    return `<line x1="${tx(x1)}" y1="${ty(y1)}" x2="${tx(x2)}" y2="${ty(y2)}" stroke="#111" stroke-width="3.5"/>`;
  };

  // Outer walls
  const outerWalls = [];
  const outerX1 = rawMinX, outerY1 = rawMinY, outerX2 = rawMaxX, outerY2 = rawMaxY;
  outerWalls.push(addWall(outerX1, outerY1, outerX2, outerY1));
  outerWalls.push(addWall(outerX2, outerY1, outerX2, outerY2));
  outerWalls.push(addWall(outerX2, outerY2, outerX1, outerY2));
  outerWalls.push(addWall(outerX1, outerY2, outerX1, outerY1));

  // Inner walls: where rooms touch
  for (let i = 0; i < rooms.length; i++) {
    for (let j = i+1; j < rooms.length; j++) {
      const a = rooms[i], b = rooms[j];
      // Check adjacency (touching horizontally or vertically)
      if (Math.abs(a.x + a.w - b.x) < 0.1 && (a.y < b.y + b.h && a.y + a.h > b.y)) {
        const y1 = Math.max(a.y, b.y);
        const y2 = Math.min(a.y + a.h, b.y + b.h);
        addWall(a.x + a.w, y1, a.x + a.w, y2);
      }
      if (Math.abs(b.x + b.w - a.x) < 0.1 && (a.y < b.y + b.h && a.y + a.h > b.y)) {
        const y1 = Math.max(a.y, b.y);
        const y2 = Math.min(a.y + a.h, b.y + b.h);
        addWall(b.x + b.w, y1, b.x + b.w, y2);
      }
      if (Math.abs(a.y + a.h - b.y) < 0.1 && (a.x < b.x + b.w && a.x + a.w > b.x)) {
        const x1 = Math.max(a.x, b.x);
        const x2 = Math.min(a.x + a.w, b.x + b.w);
        addWall(x1, a.y + a.h, x2, a.y + a.h);
      }
      if (Math.abs(b.y + b.h - a.y) < 0.1 && (a.x < b.x + b.w && a.x + a.w > b.x)) {
        const x1 = Math.max(a.x, b.x);
        const x2 = Math.min(a.x + a.w, b.x + b.w);
        addWall(x1, b.y + b.h, x2, b.y + b.h);
      }
    }
  }

  const wallsSVG = Array.from(wallSegments).map(seg => seg).join("");

  // Simple door indicator (front face of first room)
  const entranceRoom = rooms.find(r => r.label.toLowerCase().includes("living") || r.label.toLowerCase().includes("hall"));
  let doorsSVG = "";
  if (entranceRoom) {
    const dr = 18;
    const dx = tx(entranceRoom.x + entranceRoom.w * 0.65);
    const dy = ty(entranceRoom.y);
    doorsSVG = `<g stroke="#444" stroke-width="1.6" fill="none">
      <line x1="${dx}" y1="${dy}" x2="${dx}" y2="${dy + dr}"/>
      <path d="M ${dx} ${dy} A ${dr} ${dr} 0 0 1 ${dx + dr} ${dy + dr}"/>
    </g>`;
  }

  // Dimensions
  const px1 = planAreaX + (planAreaW - scaledW) / 2;
  const py1 = planAreaY + (planAreaH - scaledH) / 2;
  const px2 = px1 + scaledW;
  const py2 = py1 + scaledH;
  const wFt = (rawW / 7).toFixed(0);
  const dFt = (rawH / 7).toFixed(0);
  const dimensionsSVG = `
    <line x1="${px1}" y1="${py1 - 14}" x2="${px2}" y2="${py1 - 14}" stroke="#888" stroke-width="1" stroke-dasharray="4,3"/>
    <text x="${(px1+px2)/2}" y="${py1 - 18}" text-anchor="middle" font-size="9.5" fill="#666" font-family="monospace">${wFt}'-0"</text>
    <line x1="${px1 - 14}" y1="${py1}" x2="${px1 - 14}" y2="${py2}" stroke="#888" stroke-width="1" stroke-dasharray="4,3"/>
    <text x="${px1 - 18}" y="${(py1+py2)/2}" text-anchor="middle" font-size="9.5" fill="#666" font-family="monospace" transform="rotate(-90 ${px1-18} ${(py1+py2)/2})">${dFt}'-0"</text>
  `;

  // Area table
  const TABLE_X = SVG_W - TABLE_W - PAD;
  const ROW_H = 20;
  const HEADER_H = 28;
  const TABLE_H = HEADER_H + rooms.length * ROW_H + 8;
  const TABLE_Y = (SVG_H - TABLE_H) / 2;
  const totalArea = rooms.reduce((s, r) => s + r.widthFt * r.depthFt, 0).toFixed(0);
  const areaRows = rooms.map((room, i) => {
    const area = (room.widthFt * room.depthFt).toFixed(0);
    const ry = TABLE_Y + HEADER_H + i * ROW_H;
    const bg = i % 2 === 0 ? "#fafafa" : "#fff";
    return `
      <rect x="${TABLE_X}" y="${ry}" width="${TABLE_W}" height="${ROW_H}" fill="${bg}"/>
      <text x="${TABLE_X + 6}" y="${ry + 13}" font-size="9" fill="#333" font-family="Georgia,serif">${room.label}</text>
      <text x="${TABLE_X + TABLE_W - 6}" y="${ry + 13}" text-anchor="end" font-size="9" fill="#555" font-family="monospace">${room.widthFt.toFixed(1)}' × ${room.depthFt.toFixed(1)}' = ${area} sq.ft</text>
    `;
  }).join("");
  const areaTableSVG = `
    <rect x="${TABLE_X}" y="${TABLE_Y}" width="${TABLE_W}" height="${TABLE_H}" fill="#fff" stroke="#bbb" stroke-width="1.2" rx="3"/>
    <rect x="${TABLE_X}" y="${TABLE_Y}" width="${TABLE_W}" height="${HEADER_H}" fill="#1a1a2e" rx="3"/>
    <text x="${TABLE_X + TABLE_W/2}" y="${TABLE_Y + 17}" text-anchor="middle" font-size="11" font-weight="bold" fill="#fff" font-family="Georgia,serif">AREA STATEMENT</text>
    ${areaRows}
    <line x1="${TABLE_X}" y1="${TABLE_Y + HEADER_H + rooms.length * ROW_H}" x2="${TABLE_X + TABLE_W}" y2="${TABLE_Y + HEADER_H + rooms.length * ROW_H}" stroke="#bbb" stroke-width="1"/>
    <text x="${TABLE_X + TABLE_W - 6}" y="${TABLE_Y + HEADER_H + rooms.length * ROW_H + 16}" text-anchor="end" font-size="9" font-weight="bold" fill="#1a1a2e" font-family="monospace">Total: ${totalArea} sq.ft</text>
  `;

  // Legend
  const LX = SVG_W - TABLE_W - PAD;
  const LY = SVG_H - 90;
  const legendSVG = `
    <rect x="${LX}" y="${LY}" width="200" height="80" fill="#fff" stroke="#bbb" stroke-width="1.2" rx="3"/>
    <text x="${LX+8}" y="${LY+16}" font-size="10" font-weight="bold" fill="#1a1a2e" font-family="Georgia,serif">LEGEND</text>
    <line x1="${LX+8}" y1="${LY+28}" x2="${LX+38}" y2="${LY+28}" stroke="#111" stroke-width="3.5"/>
    <text x="${LX+44}" y="${LY+32}" font-size="9" fill="#444">Outer Wall (9")</text>
    <line x1="${LX+8}" y1="${LY+44}" x2="${LX+38}" y2="${LY+44}" stroke="#333" stroke-width="2"/>
    <text x="${LX+44}" y="${LY+48}" font-size="9" fill="#444">Inner Wall (4.5")</text>
    <path d="M ${LX+8} ${LY+60} L ${LX+22} ${LY+60} A 14 14 0 0 0 ${LX+22} ${LY+74}" fill="none" stroke="#444" stroke-width="1.6"/>
    <text x="${LX+44}" y="${LY+70}" font-size="9" fill="#444">Door swing</text>
  `;

  // Compass
  const CX = SVG_W - TABLE_W - PAD - 36;
  const CY = 32;
  const compassSVG = `
    <circle cx="${CX}" cy="${CY}" r="${COMPASS_R}" fill="#f8f8f8" stroke="#888" stroke-width="1.2"/>
    <polygon points="${CX},${CY-COMPASS_R+4} ${CX-5},${CY} ${CX},${CY-8} ${CX+5},${CY}" fill="#c00"/>
    <polygon points="${CX},${CY+COMPASS_R-4} ${CX-5},${CY} ${CX},${CY+8} ${CX+5},${CY}" fill="#888"/>
    <text x="${CX}" y="${CY - COMPASS_R - 4}" text-anchor="middle" font-size="10" font-weight="bold" fill="#c00">N</text>
    <text x="${CX}" y="${CY + COMPASS_R + 12}" text-anchor="middle" font-size="9" fill="#888">S</text>
    <text x="${CX - COMPASS_R - 6}" y="${CY+4}" text-anchor="middle" font-size="9" fill="#888">W</text>
    <text x="${CX + COMPASS_R + 6}" y="${CY+4}" text-anchor="middle" font-size="9" fill="#888">E</text>
  `;

  // Title bar
  const titleBarSVG = `
    <rect x="0" y="${SVG_H - 32}" width="${SVG_W - TABLE_W - PAD * 2}" height="32" fill="#1a1a2e"/>
    <text x="14" y="${SVG_H - 12}" font-size="11" fill="#fff" font-family="Georgia,serif" font-weight="bold">
      CUSTOM FLOOR PLAN — ${totalSqft} SQ.FT — SCALE 1:75
    </text>
  `;

  const svgString = `<svg xmlns="http://www.w3.org/2000/svg" width="${SVG_W}" height="${SVG_H}" viewBox="0 0 ${SVG_W} ${SVG_H}">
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
    ${roomsSVG}
    ${wallsSVG}
    ${doorsSVG}
    ${dimensionsSVG}
    ${areaTableSVG}
    ${legendSVG}
    ${compassSVG}
    ${titleBarSVG}
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svgString)}`;
}

// ------------------------------------------------------------
// Main Component
// ------------------------------------------------------------
export default function Step5Preview() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [layoutConfig, setLayoutConfig] = useState(null);
  const [svg2D, setSvg2D] = useState(null);

  if (!state || !state.rooms || !state.buildingType || !state.configType) {
    return (
      <div className="step5-wrapper error">
        <h2>⚠️ Invalid Flow</h2>
        <button onClick={() => navigate(-1)}>← Go Back</button>
      </div>
    );
  }

  const { rooms, buildingType, configType } = state;
  const totalUsed = rooms.reduce((sum, r) => sum + (r.width * r.height), 0);

  // Build layoutConfig and generate SVG
  useEffect(() => {
    if (!rooms.length) return;
    const layout = buildLayoutFromRooms(rooms);
    setLayoutConfig(layout);
    const svg = generate2DSVGFromCustom(layout.rooms, totalUsed, configType);
    setSvg2D(svg);
  }, [rooms, totalUsed, configType]);

  if (!layoutConfig || !svg2D) {
    return <div className="step5-wrapper loading">Generating 2D plan & 3D view...</div>;
  }

  return (
    <div className="step5-wrapper">
      <h2>🏠 Final Layout – {buildingType.toUpperCase()}</h2>
      <div className="model-title">
        <h4>{configType} • Total built‑up area: {totalUsed} sq.ft</h4>
      </div>

      <div className="preview-grid">
        <div className="preview-box">
          <h4>📋 2D Floor Plan (SVG)</h4>
          <img src={svg2D} alt="2D Floor Plan" className="floorplan-img" />
        </div>
        <div className="preview-box">
          <h4>🏗 3D View (Drag to rotate / Zoom)</h4>
          <ThreeDViewer layout={layoutConfig} floors={1} budget="mid" />
        </div>
      </div>

      <div className="room-summary">
        <h4>📋 Room Details</h4>
        <div className="room-list">
          {rooms.map((room) => (
            <div key={room.id} className="room-chip">
              <span className="room-name">{room.name}</span>
              <span className="room-dims">{room.width}' × {room.height}'</span>
              {room.required && <span className="required-badge">required</span>}
            </div>
          ))}
        </div>
      </div>

      <div className="btn-row">
        <button className="modify-btn" onClick={() => navigate(-1)}>
          ← Modify Rooms
        </button>
        <button
          className="go-next-btn"
          onClick={() =>
            navigate("/model-show", {
              state: {
                buildingType,
                configType,
                rooms,
                totalArea: totalUsed,
                source: "custom",
              },
            })
          }
        >
          Continue to Model Selection →
        </button>
      </div>
    </div>
  );
}