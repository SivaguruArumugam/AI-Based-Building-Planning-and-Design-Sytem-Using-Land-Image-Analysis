// floorPlanGenerator.js
// ✅ FIXED: Proper 2D floor plan + isometric 3D view
// Drop this file in your frontend src/ folder
// Usage: import { generate2DSVG, generate3DSVG } from './floorPlanGenerator'

// ─────────────────────────────────────────────
// ROOM LAYOUTS per BHK type
// Each room: { name, x%, y%, w%, h%, color, vastuOk }
// All values are 0–100 percentages of total canvas
// ─────────────────────────────────────────────
const LAYOUTS = {
  "1BHK": {
    rooms: [
      { name: "Living Room",  x: 0,   y: 0,   w: 55,  h: 50,  color: "#FFF8E7", border: "#C8A96E", vastuDir: "NE" },
      { name: "Bedroom",      x: 55,  y: 0,   w: 45,  h: 55,  color: "#E8F4FD", border: "#5B9BD5", vastuDir: "SW" },
      { name: "Kitchen",      x: 0,   y: 50,  w: 35,  h: 30,  color: "#FFF0E0", border: "#E8A050", vastuDir: "SE" },
      { name: "Dining",       x: 35,  y: 50,  w: 20,  h: 30,  color: "#F0FFF0", border: "#70B870", vastuDir: "W"  },
      { name: "Bathroom",     x: 55,  y: 55,  w: 22,  h: 25,  color: "#E8F8FF", border: "#50A8C8", vastuDir: "NW" },
      { name: "Toilet",       x: 77,  y: 55,  w: 23,  h: 25,  color: "#F0F8FF", border: "#7099BB", vastuDir: "NW" },
      { name: "Entrance",     x: 10,  y: 80,  w: 25,  h: 20,  color: "#FFF5F5", border: "#C87070", vastuDir: "N"  },
    ],
    vastuNotes: "Kitchen SE ✓  |  Bedroom SW ✓  |  Entrance N ✓",
    totalRooms: 1
  },
  "2BHK": {
    rooms: [
      { name: "Living Room",  x: 0,   y: 5,   w: 45,  h: 45,  color: "#FFF8E7", border: "#C8A96E", vastuDir: "NE" },
      { name: "Master Bed",   x: 55,  y: 0,   w: 45,  h: 48,  color: "#E8F4FD", border: "#5B9BD5", vastuDir: "SW" },
      { name: "Bedroom 2",    x: 55,  y: 48,  w: 45,  h: 35,  color: "#EEE8FF", border: "#9B7BD5", vastuDir: "NW" },
      { name: "Kitchen",      x: 0,   y: 50,  w: 30,  h: 28,  color: "#FFF0E0", border: "#E8A050", vastuDir: "SE" },
      { name: "Dining",       x: 30,  y: 50,  w: 25,  h: 28,  color: "#F0FFF0", border: "#70B870", vastuDir: "W"  },
      { name: "Bathroom 1",   x: 45,  y: 25,  w: 10,  h: 23,  color: "#E8F8FF", border: "#50A8C8", vastuDir: "NW" },
      { name: "Bathroom 2",   x: 45,  y: 48,  w: 10,  h: 23,  color: "#E8F8FF", border: "#50A8C8", vastuDir: "NW" },
      { name: "Entrance",     x: 0,   y: 0,   w: 45,  h: 5,   color: "#FFF5F5", border: "#C87070", vastuDir: "N"  },
      { name: "Balcony",      x: 0,   y: 78,  w: 55,  h: 22,  color: "#F5FFF5", border: "#88BB88", vastuDir: "E"  },
    ],
    vastuNotes: "Master SW ✓  |  Kitchen SE ✓  |  Balcony E ✓",
    totalRooms: 2
  },
  "3BHK": {
    rooms: [
      { name: "Living Room",  x: 0,   y: 10,  w: 40,  h: 40,  color: "#FFF8E7", border: "#C8A96E", vastuDir: "NE" },
      { name: "Master Bed",   x: 55,  y: 0,   w: 45,  h: 38,  color: "#E8F4FD", border: "#5B9BD5", vastuDir: "SW" },
      { name: "Bedroom 2",    x: 0,   y: 50,  w: 40,  h: 35,  color: "#EEE8FF", border: "#9B7BD5", vastuDir: "NW" },
      { name: "Bedroom 3",    x: 55,  y: 38,  w: 45,  h: 35,  color: "#FFE8F0", border: "#D57B9B", vastuDir: "SE" },
      { name: "Kitchen",      x: 40,  y: 55,  w: 15,  h: 30,  color: "#FFF0E0", border: "#E8A050", vastuDir: "SE" },
      { name: "Dining",       x: 40,  y: 25,  w: 15,  h: 30,  color: "#F0FFF0", border: "#70B870", vastuDir: "W"  },
      { name: "Master Bath",  x: 40,  y: 0,   w: 15,  h: 25,  color: "#E8F8FF", border: "#50A8C8", vastuDir: "NW" },
      { name: "Toilet",       x: 40,  y: 85,  w: 15,  h: 15,  color: "#F0F8FF", border: "#7099BB", vastuDir: "NW" },
      { name: "Entrance",     x: 0,   y: 0,   w: 40,  h: 10,  color: "#FFF5F5", border: "#C87070", vastuDir: "N"  },
      { name: "Balcony",      x: 0,   y: 85,  w: 40,  h: 15,  color: "#F5FFF5", border: "#88BB88", vastuDir: "E"  },
      { name: "Pooja Room",   x: 55,  y: 73,  w: 20,  h: 22,  color: "#FFF5E0", border: "#D4A030", vastuDir: "NE" },
      { name: "Store",        x: 75,  y: 73,  w: 25,  h: 22,  color: "#F5F5F0", border: "#999977", vastuDir: ""   },
    ],
    vastuNotes: "Master SW ✓  |  Kitchen SE ✓  |  Pooja NE ✓  |  Balcony E ✓",
    totalRooms: 3
  }
};

// ─────────────────────────────────────────────
// VASTU direction colors
// ─────────────────────────────────────────────
const VASTU_COLORS = {
  "N": "#4A90D9", "NE": "#7ED321", "E": "#F5A623",
  "SE": "#D0021B", "S": "#9B59B6", "SW": "#E67E22",
  "W": "#1ABC9C", "NW": "#3498DB", "": "#999"
};

// ─────────────────────────────────────────────
// 2D FLOOR PLAN GENERATOR
// ─────────────────────────────────────────────
export function generate2DSVG(model, buildingType = "house") {
  const W = 500, H = 500;
  const MARGIN = 30;
  const PW = W - MARGIN * 2;
  const PH = H - MARGIN * 2 - 60; // 60px for bottom info bar

  const subOption = model.sub_option || "1BHK";
  const sqft = model.sqft || 600;
  const vastuScore = model.vastu_score || 75;
  const layout = LAYOUTS[subOption] || LAYOUTS["1BHK"];
  const rooms = layout.rooms;

  // Room rectangles
  const roomsSVG = rooms.map((r, i) => {
    const rx = MARGIN + (r.x / 100) * PW;
    const ry = MARGIN + (r.y / 100) * PH;
    const rw = (r.w / 100) * PW;
    const rh = (r.h / 100) * PH;
    const roomSqft = Math.round(sqft * (r.w * r.h) / 10000);
    const cx = rx + rw / 2;
    const cy = ry + rh / 2;
    const dirColor = VASTU_COLORS[r.vastuDir] || "#999";

    return `
      <!-- Room ${i}: ${r.name} -->
      <rect x="${rx}" y="${ry}" width="${rw}" height="${rh}"
            fill="${r.color}" stroke="${r.border}" stroke-width="2" rx="2"/>

      <!-- Vastu direction dot -->
      <circle cx="${rx + 8}" cy="${ry + 8}" r="5" fill="${dirColor}" opacity="0.8"/>
      ${r.vastuDir ? `<text x="${rx + 8}" y="${ry + 12}" text-anchor="middle" font-size="5" fill="white" font-weight="bold">${r.vastuDir}</text>` : ''}

      <!-- Room name -->
      <text x="${cx}" y="${cy - 6}" text-anchor="middle"
            font-size="${rw < 60 ? 7 : 10}" font-family="Arial" font-weight="bold"
            fill="#333">${r.name}</text>

      <!-- Sqft -->
      <text x="${cx}" y="${cy + 8}" text-anchor="middle"
            font-size="${rw < 60 ? 6 : 9}" font-family="Arial"
            fill="#666">${roomSqft} sq.ft</text>

      <!-- Dimensions hint -->
      ${rw > 70 && rh > 35 ? `
      <text x="${cx}" y="${ry + rh - 5}" text-anchor="middle"
            font-size="7" font-family="Arial" fill="#aaa">
        ${Math.round(rw * 0.3)}' × ${Math.round(rh * 0.3)}'
      </text>` : ''}
    `;
  }).join("");

  // Door symbols (small arcs at room edges)
  const doorsSVG = rooms.slice(0, 5).map((r, i) => {
    const rx = MARGIN + (r.x / 100) * PW;
    const ry = MARGIN + (r.y / 100) * PH;
    const rh = (r.h / 100) * PH;
    const doorSize = 12;
    const dy = ry + rh * 0.7;
    return `
      <line x1="${rx}" y1="${dy}" x2="${rx + doorSize}" y2="${dy}" stroke="#888" stroke-width="1.5"/>
      <path d="M ${rx} ${dy} A ${doorSize} ${doorSize} 0 0 1 ${rx + doorSize} ${dy - doorSize}"
            fill="none" stroke="#888" stroke-width="1" stroke-dasharray="2,2"/>
    `;
  }).join("");

  // Compass rose
  const compassSVG = `
    <g transform="translate(${W - 45}, 45)">
      <circle r="18" fill="white" stroke="#ddd" stroke-width="1"/>
      <!-- N arrow -->
      <polygon points="0,-15 -5,5 0,0 5,5" fill="#D0021B"/>
      <!-- S arrow -->
      <polygon points="0,15 -5,-5 0,0 5,-5" fill="#999"/>
      <text y="-17" text-anchor="middle" font-size="8" font-weight="bold" fill="#D0021B">N</text>
      <text y="24" text-anchor="middle" font-size="7" fill="#999">S</text>
      <text x="20" y="4" text-anchor="middle" font-size="7" fill="#999">E</text>
      <text x="-20" y="4" text-anchor="middle" font-size="7" fill="#999">W</text>
    </g>
  `;

  // Bottom info bar
  const vastuColor = vastuScore >= 80 ? "#27AE60" : vastuScore >= 70 ? "#F39C12" : "#E74C3C";
  const infoBarY = MARGIN + PH + 8;
  const infoSVG = `
    <rect x="${MARGIN}" y="${infoBarY}" width="${PW}" height="44"
          fill="#1A1A2E" rx="6"/>
    <text x="${MARGIN + 10}" y="${infoBarY + 16}" font-size="10" fill="white" font-family="Arial" font-weight="bold">
      ${subOption} Floor Plan
    </text>
    <text x="${MARGIN + 10}" y="${infoBarY + 30}" font-size="9" fill="#aaa" font-family="Arial">
      Total: ${sqft} sq.ft  |  ${layout.rooms.length} rooms  |  ${model.floors || 1} floor(s)
    </text>
    <!-- Vastu score -->
    <rect x="${W - MARGIN - 80}" y="${infoBarY + 5}" width="75" height="34" fill="${vastuColor}" rx="4" opacity="0.9"/>
    <text x="${W - MARGIN - 42}" y="${infoBarY + 20}" text-anchor="middle" font-size="9" fill="white" font-family="Arial" font-weight="bold">
      VASTU
    </text>
    <text x="${W - MARGIN - 42}" y="${infoBarY + 33}" text-anchor="middle" font-size="12" fill="white" font-family="Arial" font-weight="bold">
      ${vastuScore}%
    </text>
  `;

  // Vastu notes strip
  const vastuStripSVG = `
    <text x="${W/2}" y="${H - 3}" text-anchor="middle" font-size="8" fill="#888" font-family="Arial">
      ${layout.vastuNotes}
    </text>
  `;

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
      <!-- Background -->
      <rect width="100%" height="100%" fill="#F8F6F0"/>

      <!-- Title -->
      <text x="${W/2}" y="18" text-anchor="middle" font-size="11" fill="#555"
            font-family="Arial" font-weight="bold">
        2D FLOOR PLAN — ${subOption} (${model.budget?.toUpperCase() || 'STANDARD'})
      </text>

      <!-- Outer wall -->
      <rect x="${MARGIN - 3}" y="${MARGIN - 3}" width="${PW + 6}" height="${PH + 6}"
            fill="none" stroke="#333" stroke-width="4" rx="2"/>

      ${roomsSVG}
      ${doorsSVG}
      ${compassSVG}
      ${infoSVG}
      ${vastuStripSVG}
    </svg>
  `;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}


// ─────────────────────────────────────────────
// 3D ISOMETRIC FLOOR PLAN GENERATOR
// ─────────────────────────────────────────────
export function generate3DSVG(model, buildingType = "house") {
  const W = 500, H = 500;
  const subOption = model.sub_option || "1BHK";
  const sqft = model.sqft || 600;
  const floors = model.floors || 1;
  const budget = model.budget || "mid";
  const layout = LAYOUTS[subOption] || LAYOUTS["1BHK"];

  // Isometric transforms
  const ISO_ANGLE = 30; // degrees
  const CELL = 5; // px per unit
  const WALL_H = floors === 1 ? 60 : 100; // wall height in px

  // Color themes by budget
  const themes = {
    low:      { wall: "#D4C5A9", roof: "#C0A882", floor: "#E8DDD0", accent: "#A08060" },
    economy:  { wall: "#D4C5A9", roof: "#C0A882", floor: "#E8DDD0", accent: "#A08060" },
    mid:      { wall: "#B8D4C8", roof: "#7BA898", floor: "#D8EDE8", accent: "#5A8878" },
    standard: { wall: "#B8D4C8", roof: "#7BA898", floor: "#D8EDE8", accent: "#5A8878" },
    high:     { wall: "#C8C0E0", roof: "#9888C8", floor: "#E8E4F4", accent: "#7060A8" },
    luxury:   { wall: "#C8C0E0", roof: "#9888C8", floor: "#E8E4F4", accent: "#7060A8" },
  };
  const theme = themes[budget] || themes.mid;

  // Build isometric house
  // Origin point (center-bottom of drawing)
  const OX = W / 2;
  const OY = H * 0.72;

  // House dimensions based on sqft
  const scale = Math.sqrt(sqft) * 0.9;
  const HW = scale; // half-width
  const HD = scale * 0.6; // half-depth
  const HH = WALL_H; // wall height

  // Isometric projection helper
  function iso(x, y, z) {
    return {
      px: OX + (x - y) * Math.cos(Math.PI / 6),
      py: OY - z + (x + y) * Math.sin(Math.PI / 6) * 0.5
    };
  }

  // 8 corners of house box
  // Base: x: -HW..HW, y: -HD..HD, z: 0
  // Top:  same but z: HH
  const pts = {
    // bottom face
    b0: iso(-HW, -HD, 0), b1: iso( HW, -HD, 0),
    b2: iso( HW,  HD, 0), b3: iso(-HW,  HD, 0),
    // top face
    t0: iso(-HW, -HD, HH), t1: iso( HW, -HD, HH),
    t2: iso( HW,  HD, HH), t3: iso(-HW,  HD, HH),
    // roof peak
    rp: iso(0, 0, HH + HW * 0.5),
  };

  const p = (pt) => `${pt.px.toFixed(1)},${pt.py.toFixed(1)}`;

  // Faces
  const frontFace = `
    <polygon points="${p(b3)} ${p(b2)} ${p(t2)} ${p(t3)}"
             fill="${theme.wall}" stroke="${theme.accent}" stroke-width="1.5"/>
  `;
  const rightFace = `
    <polygon points="${p(b2)} ${p(b1)} ${p(t1)} ${p(t2)}"
             fill="${theme.wall}" stroke="${theme.accent}" stroke-width="1.5"
             opacity="0.85"/>
  `;
  const topFace = `
    <polygon points="${p(t0)} ${p(t1)} ${p(t2)} ${p(t3)}"
             fill="${theme.floor}" stroke="${theme.accent}" stroke-width="1"/>
  `;

  // Roof (two triangular faces + ridge)
  const roofL = `
    <polygon points="${p(t3)} ${p(t0)} ${p(pts.rp)}"
             fill="${theme.roof}" stroke="${theme.accent}" stroke-width="1.5"/>
  `;
  const roofR = `
    <polygon points="${p(t0)} ${p(t1)} ${p(pts.rp)}"
             fill="${theme.roof}" stroke="${theme.accent}" stroke-width="1.5" opacity="0.8"/>
  `;
  const roofFront = `
    <polygon points="${p(t3)} ${p(t2)} ${p(pts.rp)}"
             fill="${theme.roof}" stroke="${theme.accent}" stroke-width="1.5" opacity="0.9"/>
  `;

  // Windows on front face
  const win = (wx, wy, ww, wh) => {
    const wa = iso(wx, HD, wy), wb = iso(wx + ww, HD, wy),
          wc = iso(wx + ww, HD, wy + wh), wd = iso(wx, HD, wy + wh);
    return `
      <polygon points="${p(wa)} ${p(wb)} ${p(wc)} ${p(wd)}"
               fill="#A8D8EA" stroke="#6699BB" stroke-width="1" opacity="0.8"/>
      <line x1="${((wa.px+wb.px)/2).toFixed(1)}" y1="${((wa.py+wc.py)/2).toFixed(1)}"
            x2="${((wa.px+wb.px)/2).toFixed(1)}" y2="${((wb.py+wc.py)/2).toFixed(1)}"
            stroke="#6699BB" stroke-width="0.5"/>
    `;
  };

  // Door on front face
  const doorPt1 = iso(-HW * 0.15, HD, 0);
  const doorPt2 = iso( HW * 0.15, HD, 0);
  const doorPt3 = iso( HW * 0.15, HD, HH * 0.45);
  const doorPt4 = iso(-HW * 0.15, HD, HH * 0.45);
  const doorSVG = `
    <polygon points="${p(doorPt1)} ${p(doorPt2)} ${p(doorPt3)} ${p(doorPt4)}"
             fill="#8B6914" stroke="#5A4000" stroke-width="1.5"/>
    <circle cx="${((doorPt2.px + doorPt3.px)/2).toFixed(1)}"
            cy="${((doorPt2.py + doorPt3.py)/2).toFixed(1)}"
            r="3" fill="#C8A830"/>
  `;

  // Trees (simple)
  function tree(x, y) {
    const b = iso(x, y, 0), t = iso(x, y, 35);
    return `
      <line x1="${b.px.toFixed(1)}" y1="${b.py.toFixed(1)}"
            x2="${t.px.toFixed(1)}" y2="${t.py.toFixed(1)}"
            stroke="#8B6914" stroke-width="3"/>
      <circle cx="${t.px.toFixed(1)}" cy="${(t.py - 15).toFixed(1)}"
              r="18" fill="#3A8A3A" opacity="0.85"/>
      <circle cx="${t.px.toFixed(1)}" cy="${(t.py - 22).toFixed(1)}"
              r="12" fill="#4CAF50" opacity="0.9"/>
    `;
  }

  // Ground / lawn
  const groundSVG = `
    <ellipse cx="${OX}" cy="${OY + 10}" rx="${HW * 2.2}" ry="${HD * 1.3}"
             fill="#A8D58A" opacity="0.4"/>
    <ellipse cx="${OX}" cy="${OY + 10}" rx="${HW * 2.2}" ry="${HD * 1.3}"
             fill="none" stroke="#7AAA5A" stroke-width="1" opacity="0.5"/>
  `;

  // Windows
  const windowsSVG = [
    win(-HW * 0.65, HH * 0.45, HW * 0.25, HH * 0.22),
    win( HW * 0.4,  HH * 0.45, HW * 0.25, HH * 0.22),
  ].join("");

  // Right side windows
  const rwin = (ry, rz, rww, rwh) => {
    const wa = iso(HW, ry, rz), wb = iso(HW, ry + rww, rz),
          wc = iso(HW, ry + rww, rz + rwh), wd = iso(HW, ry, rz + rwh);
    return `<polygon points="${p(wa)} ${p(wb)} ${p(wc)} ${p(wd)}"
               fill="#A8D8EA" stroke="#6699BB" stroke-width="1" opacity="0.7"/>`;
  };
  const rightWindowsSVG = rwin(-HD * 0.6, HH * 0.45, HD * 0.3, HH * 0.22);

  // Floor number label
  const floorLabel = floors > 1 ? `
    <text x="${OX}" y="${OY - HH - 25}" text-anchor="middle"
          font-size="11" fill="#555" font-family="Arial" font-weight="bold">
      ${floors}-Floor Building
    </text>
  ` : "";

  // Info panel
  const infoSVG = `
    <rect x="10" y="${H - 60}" width="${W - 20}" height="52" fill="#1A1A2E" rx="8" opacity="0.9"/>
    <text x="20" y="${H - 42}" font-size="11" fill="white" font-family="Arial" font-weight="bold">
      ${subOption} — ${(model.budget || "mid").toUpperCase()} | 3D View
    </text>
    <text x="20" y="${H - 25}" font-size="9" fill="#aaa" font-family="Arial">
      ${sqft} sq.ft  ·  ${layout.rooms.length} rooms  ·  Vastu Score: ${model.vastu_score || 75}%  ·  ${floors} floor(s)
    </text>
    <text x="20" y="${H - 12}" font-size="8" fill="#7aaa77" font-family="Arial">
      ${layout.vastuNotes}
    </text>
  `;

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
      <!-- Sky gradient -->
      <defs>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#C8E6F5"/>
          <stop offset="100%" stop-color="#F0F8FF"/>
        </linearGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#skyGrad)"/>

      ${groundSVG}

      <!-- Trees -->
      ${tree(-HW * 1.5, HD * 0.3)}
      ${tree( HW * 1.6, HD * 0.2)}
      ${tree(-HW * 1.6, -HD * 0.5)}

      <!-- Building: back faces first -->
      ${topFace}
      ${rightFace}
      ${frontFace}

      <!-- Windows & Door -->
      ${windowsSVG}
      ${rightWindowsSVG}
      ${doorSVG}

      <!-- Roof -->
      ${roofL}
      ${roofR}
      ${roofFront}

      <!-- Labels -->
      ${floorLabel}

      <!-- Title -->
      <text x="${W/2}" y="22" text-anchor="middle" font-size="12" fill="#334"
            font-family="Arial" font-weight="bold">
        3D EXTERIOR VIEW — ${subOption}
      </text>

      ${infoSVG}
    </svg>
  `;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// ─────────────────────────────────────────────
// HELPER: Get both views for a model
// ─────────────────────────────────────────────
export function getFloorPlanViews(model) {
  return {
    plan2D: generate2DSVG(model, model.building_type || "house"),
    view3D: generate3DSVG(model, model.building_type || "house"),
  };
}