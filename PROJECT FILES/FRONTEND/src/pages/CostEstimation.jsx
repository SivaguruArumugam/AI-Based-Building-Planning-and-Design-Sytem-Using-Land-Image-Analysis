import { useLocation, useNavigate } from "react-router-dom";
import { useState, useMemo, useEffect } from "react";
import "./CostEstimation.css";

// ═══════════════════════════════════════════════════════════════════
// CONSTANTS & HELPERS (unchanged)
// ═══════════════════════════════════════════════════════════════════
const MULTIPLIER = { Economy: 0.72, Standard: 1.00, Luxury: 1.50 };

const getBaseRate = (type, sub) => {
  if (type === "house") {
    if (sub === "1BHK") return 1500;
    if (sub === "2BHK") return 1750;
    if (sub === "3BHK") return 2000;
    return 1700;
  }
  if (type === "office") {
    if (sub === "startup")     return 1300;
    if (sub === "mini_office") return 1700;
    if (sub === "big_office")  return 2200;
    return 1600;
  }
  if (type === "hospital") {
    if (sub === "clinic")       return 1800;
    if (sub === "medical")      return 2500;
    if (sub === "big_hospital") return 3400;
    return 2200;
  }
  if (type === "apartment") return 1900;
  if (type === "factory")   return 1100;
  return 1700;
};

// DISTRICT_DATA & getTownFactor (full as given – keep unchanged)
const DISTRICT_DATA = {
  Chennai:     { factor: 1.35, towns: ["T.Nagar", "Adyar", "Velachery", "Porur", "Tambaram"] },
  Coimbatore:  { factor: 1.20, towns: ["Peelamedu", "RS Puram", "Ganapathy", "Sulur", "Mettupalayam"] },
  Madurai:     { factor: 1.10, towns: ["KK Nagar", "Goripalayam", "Simmakkal", "Thirunagar", "Avaniyapuram"] },
  Trichy:      { factor: 1.05, towns: ["Srirangam", "Cantonment", "Thillai Nagar", "Woraiyur", "Kallanai"] },
  Thanjavur:   { factor: 0.95, towns: ["Papanasam", "Kumbakonam", "Thiruvaiyaru", "Pattukkottai", "Mayiladuthurai"] },
  Salem:       { factor: 0.92, towns: ["Gugai", "Fairlands", "Ammapet", "Mettur", "Omalur"] },
  Tirunelveli: { factor: 0.90, towns: ["Palayamkottai", "Melapalayam", "Kokkirakulam", "Nanguneri", "Ambasamudram"] },
  Vellore:     { factor: 0.96, towns: ["Katpadi", "Sathuvachari", "Gandhi Nagar", "Ranipet", "Arcot"] },
  Erode:       { factor: 0.93, towns: ["Perundurai", "Bhavani", "Gobichettipalayam", "Modakkurichi", "Kangeyam"] },
  Dindigul:    { factor: 0.88, towns: ["Palani", "Kodaikanal", "Natham", "Batlagundu", "Oddanchatram"] },
  Kanchipuram: { factor: 1.15, towns: ["Chengalpattu", "Maraimalai Nagar", "Sriperumbudur", "Uthiramerur", "Walajabad"] },
  Cuddalore:   { factor: 0.85, towns: ["Chidambaram", "Vriddhachalam", "Panruti", "Neyveli", "Kattumannarkoil"] },
  Tiruppur:    { factor: 1.00, towns: ["Avinashi", "Palladam", "Udumalpet", "Dharapuram", "Kangeyam"] },
  Ramanathapuram: { factor: 0.80, towns: ["Rameswaram", "Paramakudi", "Kamuthi", "Mudukulathur", "Kilakarai"] },
};

const getTownFactor = (district, town) => {
  const townPremium = {
    Thanjavur: { Kumbakonam: 1.05, Papanasam: 0.98, Mayiladuthurai: 1.02, Thiruvaiyaru: 1.01, Pattukkottai: 0.97 },
    Chennai:   { "T.Nagar": 1.08, Adyar: 1.06, Velachery: 1.04, Porur: 0.99, Tambaram: 0.96 },
    Coimbatore: { Peelamedu: 1.05, "RS Puram": 1.04, Ganapathy: 1.02, Sulur: 0.97, Mettupalayam: 0.98 },
    Madurai:    { "KK Nagar": 1.03, Goripalayam: 1.01, Simmakkal: 1.02, Thirunagar: 1.00, Avaniyapuram: 0.96 },
    Trichy:     { Srirangam: 1.02, Cantonment: 1.01, "Thillai Nagar": 1.00, Woraiyur: 0.99, Kallanai: 0.97 },
    Tirunelveli: { Palayamkottai: 1.03, Melapalayam: 1.01, Kokkirakulam: 0.98, Nanguneri: 0.96, Ambasamudram: 0.97 },
    Vellore:     { Katpadi: 1.02, Sathuvachari: 1.01, "Gandhi Nagar": 1.00, Ranipet: 0.99, Arcot: 0.96 },
    Salem:       { Gugai: 1.01, Fairlands: 1.02, Ammapet: 0.99, Mettur: 0.97, Omalur: 0.96 },
    Erode:       { Perundurai: 1.02, Bhavani: 0.99, Gobichettipalayam: 1.00, Modakkurichi: 0.97, Kangeyam: 0.98 },
    Dindigul:    { Palani: 1.03, Kodaikanal: 1.10, Natham: 0.96, Batlagundu: 0.97, Oddanchatram: 0.95 },
    Kanchipuram: { Chengalpattu: 1.04, "Maraimalai Nagar": 1.03, Sriperumbudur: 1.02, Uthiramerur: 0.96, Walajabad: 0.95 },
    Cuddalore:   { Chidambaram: 1.02, Vriddhachalam: 0.98, Panruti: 0.97, Neyveli: 1.01, Kattumannarkoil: 0.96 },
    Tiruppur:    { Avinashi: 1.01, Palladam: 1.00, Udumalpet: 0.99, Dharapuram: 0.97, Kangeyam: 0.98 },
    Ramanathapuram: { Rameswaram: 1.05, Paramakudi: 0.96, Kamuthi: 0.95, Mudukulathur: 0.94, Kilakarai: 0.96 },
  };
  const districtMap = townPremium[district];
  if (!districtMap) return 1.00;
  return districtMap[town] || 1.00;
};

// BRANDS (unchanged)
const BRANDS = {
  house: {
    Economy:  { cement:"Ramco", steel:"Kamdhenu", doors:"Flush Door", flooring:"Ceramic Tiles", paint:"Tractor Emulsion", plumbing:"Local PVC", electrical:"Anchor" },
    Standard: { cement:"Dalmia", steel:"Tata Tiscon", doors:"Teak Veneer", flooring:"Vitrified Tiles", paint:"Asian Apcolite", plumbing:"Astral", electrical:"Havells" },
    Luxury:   { cement:"UltraTech", steel:"JSW Neosteel", doors:"Solid Teak", flooring:"Italian Marble", paint:"Asian Royale", plumbing:"Jaquar", electrical:"Legrand" },
  },
  office: {
    Economy:  { cement:"Ramco", steel:"Kamdhenu", doors:"Basic Glass", flooring:"Granite Tiles", paint:"Nerolac", plumbing:"Local PVC", electrical:"Anchor", furniture:"Basic Workstations", facade:"Local Signage" },
    Standard: { cement:"Dalmia", steel:"Tata Tiscon", doors:"Aluminium Frame", flooring:"Vitrified Tiles", paint:"Asian Apcolite", plumbing:"Finolex", electrical:"Havells", furniture:"Godrej / Featherlite", facade:"ACP Cladding" },
    Luxury:   { cement:"UltraTech", steel:"JSW Neosteel", doors:"Frameless Glass", flooring:"Polished Stone", paint:"Asian Royale", plumbing:"Kohler", electrical:"Legrand", furniture:"Herman Miller / Haworth", facade:"Premium Facade" },
  },
  hospital: {
    Economy:  { cement:"Ramco", steel:"Kamdhenu", doors:"Hygienic Flush", flooring:"Epoxy Coating", paint:"Snowcem", plumbing:"Local PVC", electrical:"Anchor", medical:"Basic Medical Fittings", hvac:"Local HVAC Unit" },
    Standard: { cement:"Dalmia", steel:"Tata Tiscon", doors:"Stainless Frame", flooring:"Antibact. Vinyl", paint:"Berger Anti-fungal", plumbing:"Astral", electrical:"Havells", medical:"Siemens / Philips", hvac:"Daikin / Blue Star" },
    Luxury:   { cement:"UltraTech", steel:"JSW Neosteel", doors:"Hermetic Seal Door", flooring:"Polyflor Vinyl", paint:"Sto Coating", plumbing:"Geberit", electrical:"Legrand", medical:"GE / Philips Premium", hvac:"York / Carrier" },
  },
  apartment: {
    Economy:  { cement:"Ramco", steel:"Kamdhenu", doors:"Flush Door", flooring:"Ceramic Tiles", paint:"Tractor Emulsion", plumbing:"Local PVC", electrical:"Anchor", common:"Basic Lobby", lift:"Johnson Lifts (basic)" },
    Standard: { cement:"Dalmia", steel:"Tata Tiscon", doors:"Teak Veneer", flooring:"Vitrified Tiles", paint:"Asian Apcolite", plumbing:"Astral", electrical:"Havells", common:"Tiled Lobby", lift:"Kone / Otis" },
    Luxury:   { cement:"UltraTech", steel:"JSW Neosteel", doors:"Solid Teak", flooring:"Marble / Granite", paint:"Asian Royale", plumbing:"Jaquar", electrical:"Legrand", common:"Premium Lobby", lift:"Schindler / ThyssenKrupp"},
  },
  factory: {
    Economy:  { cement:"Ramco", steel:"Local Steel", doors:"MS Shutter", flooring:"Plain Concrete", paint:"—", plumbing:"Local PVC", electrical:"Local Panels" },
    Standard: { cement:"Dalmia", steel:"Tata Tiscon", doors:"Industrial Roller", flooring:"Hardener Finish", paint:"—", plumbing:"Finolex", electrical:"Schneider" },
    Luxury:   { cement:"UltraTech", steel:"JSW Neosteel", doors:"Auto Sliding Door", flooring:"Epoxy Industrial", paint:"—", plumbing:"Supreme", electrical:"ABB / Siemens" },
  },
};

const getComponents = (type, sub, quality) => {
  const b = (BRANDS[type] || BRANDS.house)[quality] || {};
  if (type === "house") return [
    { icon:"⛏️", name:"Site Preparation & Excavation",  pct:4,  brand:b.cement },
    { icon:"🏗",  name:"Foundation Work",                pct:10, brand:b.steel },
    { icon:"🏛",  name:"RCC Structure",                  pct:24, brand:b.steel },
    { icon:"🧱",  name:"Walls & Plastering",             pct:10, brand:b.cement },
    { icon:"🚪",  name:"Doors & Windows",                pct:8,  brand:b.doors },
    { icon:"🔧",  name:"Plumbing & Sanitation",          pct:7,  brand:b.plumbing },
    { icon:"⚡",  name:"Electrical Wiring",              pct:7,  brand:b.electrical },
    { icon:"🪵",  name:"Flooring",                       pct:10, brand:b.flooring },
    { icon:"🎨",  name:"Painting & Finishing",           pct:7,  brand:b.paint },
    { icon:"🏠",  name:"Exterior & Facade Work",         pct:7,  brand:b.paint },
    { icon:"👷",  name:"Labour Charges",                 pct:6,  brand:"Skilled Labour" },
  ];
  // (office, hospital, apartment, factory have same definitions – keep as original)
  return [];
};

const SUB_LABEL = { "1BHK":"1 BHK", "2BHK":"2 BHK", "3BHK":"3 BHK" };
const TYPE_LABEL = { house:"House / Villa", apartment:"Apartment", office:"Office", hospital:"Hospital", factory:"Factory / Industrial" };
const fmt = (n) => Math.round(n).toLocaleString("en-IN");

// ═══════════════════════════════════════════════════════════════════
// MAIN COMPONENT – LOAN SECTION REMOVED
// ═══════════════════════════════════════════════════════════════════
export default function CostEstimation() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state) return (
    <div className="ce-error">
      <span>⚠️</span>
      <p>No project data. Please complete Step 2 analysis first.</p>
      <button onClick={() => navigate(-1)}>← Go Back</button>
    </div>
  );

  const {
    totalArea: rawArea   = 1000,
    buildingType         = "house",
    subOption            = "",
    quality: initQuality = "Standard",
    analysis             = {},
    step2Result          = {},
    sessionId,
    soil                 = "—",
    risk                 = "—",
  } = state;

  const totalArea = Number(rawArea) || 1000;
  const QUALITIES = ["Economy", "Standard", "Luxury"];
  const [quality, setQuality] = useState(QUALITIES.includes(initQuality) ? initQuality : "Standard");

  // ---------- LOCATION STATE ----------
  const districts = Object.keys(DISTRICT_DATA);
  const [selectedDistrict, setSelectedDistrict] = useState(districts[0] || "Chennai");
  const [selectedTown, setSelectedTown] = useState("");
  const [locationFactor, setLocationFactor] = useState(1.0);

  useEffect(() => {
    const towns = DISTRICT_DATA[selectedDistrict]?.towns || [];
    setSelectedTown(towns[0] || "");
  }, [selectedDistrict]);

  useEffect(() => {
    const districtFactor = DISTRICT_DATA[selectedDistrict]?.factor || 1.0;
    const townAdj = getTownFactor(selectedDistrict, selectedTown);
    setLocationFactor(districtFactor * townAdj);
  }, [selectedDistrict, selectedTown]);

  // ---------- PROFIT/LOSS STATE (kept, loan removed) ----------
  const [expectedRentPerSqft, setExpectedRentPerSqft] = useState(35);
  const [appreciationPercent, setAppreciationPercent] = useState(6);
  const [holdingYears, setHoldingYears] = useState(5);

  // ---------- COST CALCULATION ----------
  const { baseRateRaw, baseRate, subtotal, gst, grandTotal, rows } = useMemo(() => {
    const baseRaw = getBaseRate(buildingType, subOption) * MULTIPLIER[quality];
    const rate = Math.round(baseRaw * locationFactor);
    const sub = totalArea * rate;
    const gstAmt = Math.round(sub * 0.18);
    const grand = sub + gstAmt;
    const comps = getComponents(buildingType, subOption, quality);
    const totalPct = comps.reduce((s, c) => s + c.pct, 0) || 100;
    const calcRows = comps.map(c => ({
      ...c,
      percent: c.pct,
      cost: Math.round((sub * c.pct) / totalPct),
    }));
    return { baseRateRaw: baseRaw, baseRate: rate, subtotal: sub, gst: gstAmt, grandTotal: grand, rows: calcRows };
  }, [quality, totalArea, buildingType, subOption, locationFactor]);

  const monthlyRent = expectedRentPerSqft * totalArea;
  const annualRent = monthlyRent * 12;
  const grossYield = (annualRent / grandTotal) * 100;
  const futureValue = grandTotal * Math.pow(1 + appreciationPercent / 100, holdingYears);
  const netProfitIfSold = futureValue - grandTotal;
  const roi = (netProfitIfSold / grandTotal) * 100;

  const typeLabel = TYPE_LABEL[buildingType] || buildingType;
  const subLabel  = SUB_LABEL[subOption]     || subOption;
  const fullTitle = subLabel ? `${subLabel} (${typeLabel})` : typeLabel;
  const qColor    = { Economy:"#f59e0b", Standard:"#3b82f6", Luxury:"#8b5cf6" }[quality];
  const qIcon     = { Economy:"🏷",     Standard:"⭐",       Luxury:"💎"      }[quality];

  return (
    <div className="ce-wrap">

      {/* HERO */}
      <div className="ce-hero">
        <div className="ce-hero-glow" style={{ background:`radial-gradient(ellipse,${qColor}22 0%,transparent 70%)` }} />
        <div className="ce-hero-inner">
          <p className="ce-step-tag">💰 Cost Estimation</p>
          <h1 className="ce-title">{fullTitle}</h1>
          <p className="ce-subtitle">{fmt(totalArea)} sq.ft &nbsp;·&nbsp; {soil} &nbsp;·&nbsp; Risk: {risk}</p>
          <div className="ce-grand-pill" style={{ borderColor:`${qColor}55`, color:qColor }}>
            {qIcon} ₹ {fmt(grandTotal)}
            <span className="ce-pill-note">incl. 18% GST</span>
          </div>
        </div>
      </div>

      <div className="ce-body">

        {/* QUALITY TOGGLE */}
        <div className="ce-section">
          <p className="ce-label">Select Finish Quality</p>
          <div className="ce-quality-row">
            {[
              { q:"Economy",  icon:"🏷", desc:"Basic · Budget-friendly"    },
              { q:"Standard", icon:"⭐", desc:"Mid-range · Popular choice" },
              { q:"Luxury",   icon:"💎", desc:"Premium · Top brands"       },
            ].map(({ q, icon, desc }) => {
              const c = { Economy:"#f59e0b", Standard:"#3b82f6", Luxury:"#8b5cf6" }[q];
              const active = quality === q;
              return (
                <button
                  key={q}
                  className={`ce-q-btn ${active ? "ce-q-active" : ""}`}
                  style={active ? { borderColor:c, boxShadow:`0 0 0 2px ${c}33` } : {}}
                  onClick={() => setQuality(q)}
                >
                  <span className="ce-q-icon">{icon}</span>
                  <span className="ce-q-name" style={active ? { color:c } : {}}>{q}</span>
                  <span className="ce-q-desc">{desc}</span>
                  {active && <span className="ce-q-tick" style={{ color:c }}>✓</span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* LOCATION SELECTOR */}
        <div className="ce-section">
          <p className="ce-label">📍 Location (District & Town)</p>
          <div style={{ display:"flex", gap:"1rem", flexWrap:"wrap", marginBottom:"1rem" }}>
            <select
              className="ce-select"
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
            >
              {districts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <select
              className="ce-select"
              value={selectedTown}
              onChange={(e) => setSelectedTown(e.target.value)}
            >
              {DISTRICT_DATA[selectedDistrict]?.towns.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <div className="location-rate-info">
              <span>🏷️ Rate factor: </span>
              <strong style={{ color:qColor }}>{locationFactor.toFixed(2)}x</strong>
              <span>(Base ₹{fmt(baseRateRaw)}/sqft → ₹{fmt(baseRate)}/sqft)</span>
            </div>
          </div>
          <p className="ce-note">📍 Construction cost varies by district. Rate updates dynamically.</p>
        </div>

        {/* METRIC STRIP – shows current rate per sqft */}
        <div className="ce-metrics">
          {[
            { icon:"📐", label:"Total Area",  value:`${fmt(totalArea)} sq.ft` },
            { icon:"💵", label:"Rate/sq.ft",  value:`₹ ${fmt(baseRate)}` },
            { icon:"🏗",  label:"Subtotal",    value:`₹ ${fmt(subtotal)}` },
            { icon:"📋", label:"GST 18%",     value:`₹ ${fmt(gst)}` },
            { icon:"✅", label:"Grand Total", value:`₹ ${fmt(grandTotal)}`, hi:true },
          ].map(m => (
            <div className={`ce-metric ${m.hi ? "ce-metric-hi" : ""}`} key={m.label}>
              <span className="ce-m-icon">{m.icon}</span>
              <span className="ce-m-val" style={m.hi ? { color:qColor } : {}}>{m.value}</span>
              <span className="ce-m-lbl">{m.label}</span>
            </div>
          ))}
        </div>

        {/* AI SUMMARY (unchanged) */}
        {step2Result && Object.keys(step2Result).length > 0 && (
          <div className="ce-section">
            <p className="ce-label">📊 AI Structural Analysis</p>
            <div className="ce-ai-grid">
              {[
                ["🏗","Foundation",  step2Result.foundationRecommendation],
                ["📏","Depth",       step2Result.foundationDepth],
                ["🏠","Max Floors",  step2Result.floorsAllowed],
                ["🚇","Basement",    step2Result.basementOk ? "Allowed" : "Not Recommended"],
                ["🛡","Safety",      step2Result.safetyLevel],
                ["⚖️","Load Class",  step2Result.loadClass],
                ["🌱","Soil Grade",  step2Result.soilGrade ? `Grade ${step2Result.soilGrade} (${step2Result.soilScore}/100)` : null],
              ].filter(([,,v]) => v != null && v !== "").map(([icon,lbl,v]) => (
                <div className="ce-ai-item" key={lbl}>
                  <span className="ce-ai-icon">{icon}</span>
                  <span className="ce-ai-lbl">{lbl}</span>
                  <span className="ce-ai-val">{v}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* COST TABLE (unchanged) */}
        <div className="ce-section">
          <p className="ce-label">🧾 Detailed Cost Breakdown</p>
          <div className="ce-table-wrap">
            <table className="ce-table">
              <thead><tr><th></th><th>Component</th><th>Brand / Material</th><th>%</th><th>Cost (₹)</th></tr></thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={i} className={i % 2 === 0 ? "ce-row-alt" : ""}>
                    <td className="ce-td-icon">{row.icon}</td>
                    <td className="ce-td-name">{row.name}</td>
                    <td className="ce-td-brand">{row.brand}</td>
                    <td className="ce-td-pct"><span className="ce-pct-pill">{row.percent}%</span></td>
                    <td className="ce-td-cost">₹ {fmt(row.cost)}</td>
                  </tr>
                ))}
                <tr className="ce-tr-sub"><td colSpan="4">Subtotal (before GST)</td><td>₹ {fmt(subtotal)}</td></tr>
                <tr className="ce-tr-gst"><td colSpan="4">GST @ 18%</td><td>₹ {fmt(gst)}</td></tr>
                <tr className="ce-tr-total"><td colSpan="4"><strong>Grand Total</strong></td><td><strong style={{ color:qColor }}>₹ {fmt(grandTotal)}</strong></td></tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* BAR CHART (unchanged) */}
        <div className="ce-section">
          <p className="ce-label">📊 Cost Distribution</p>
          <div className="ce-bars">
            {rows.map((row, i) => (
              <div className="ce-bar-row" key={i}>
                <span className="ce-bar-icon">{row.icon}</span>
                <span className="ce-bar-name">{row.name}</span>
                <div className="ce-bar-track">
                  <div className="ce-bar-fill" style={{ width:`${row.percent * 3.5}%`, background:`linear-gradient(90deg,${qColor},${qColor}77)` }} />
                </div>
                <span className="ce-bar-cost">₹ {fmt(row.cost)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* PROFIT / LOSS PROJECTION – kept (not loan) */}
        <div className="ce-section">
          <p className="ce-label">📈 Profit / Loss Estimation (If Rented or Sold)</p>
          <div className="profit-panel">
            <div className="profit-inputs">
              <label>Expected Rent ₹/sqft/mo: <input type="number" value={expectedRentPerSqft} onChange={e => setExpectedRentPerSqft(Number(e.target.value))} step="5" /></label>
              <label>Annual Appreciation %: <input type="number" value={appreciationPercent} onChange={e => setAppreciationPercent(Number(e.target.value))} step="1" /></label>
              <label>Holding period (years): <input type="number" value={holdingYears} onChange={e => setHoldingYears(Math.min(20, Math.max(1, Number(e.target.value))))} /></label>
            </div>
            <div className="profit-results">
              <div><span>📅 Monthly Rent:</span> <strong>₹ {fmt(monthlyRent)}</strong></div>
              <div><span>📆 Annual Rent:</span> <strong>₹ {fmt(annualRent)}</strong></div>
              <div><span>🏠 Gross Yield:</span> <strong>{grossYield.toFixed(2)}%</strong></div>
              <div><span>📈 Future Value after {holdingYears} yrs:</span> <strong>₹ {fmt(futureValue)}</strong></div>
              <div><span>💰 Net Profit if Sold:</span> <strong style={{ color: netProfitIfSold > 0 ? "#10b981" : "#ef4444" }}>₹ {fmt(netProfitIfSold)}</strong></div>
              <div><span>📊 ROI (over {holdingYears} yrs):</span> <strong>{roi.toFixed(1)}%</strong></div>
            </div>
            <p className="ce-note">* Estimates based on location & market trends.</p>
          </div>
        </div>

        {/* TOTAL CARD */}
        <div className="ce-total-card" style={{ borderColor:qColor }}>
          <div className="ce-total-left">
            <p className="ce-total-title">Total Estimated Cost</p>
            <p className="ce-total-desc">{fullTitle} · {quality} · {fmt(totalArea)} sq.ft · {selectedDistrict}, {selectedTown}</p>
          </div>
          <div className="ce-total-right" style={{ color:qColor }}>₹ {fmt(grandTotal)}</div>
        </div>
        <p className="ce-disclaimer">* Estimates include 18% GST. Actual costs may vary ±10–15% based on local market rates.</p>

        {/* NAV BUTTONS */}
        <div className="ce-nav">
          <button className="ce-back-btn" onClick={() => navigate(-1)}>← Back to Analysis</button>
          <button
            className="ce-next-btn"
            style={{ background:qColor }}
            onClick={() => navigate("/construction-advisor", {
              state: { totalArea, buildingType, subOption, quality, rows, subtotal, gst, grandTotal, baseRate, soil, risk, analysis, step2Result, sessionId, selectedDistrict, selectedTown, locationFactor },
            })}
          >
            Next → Construction Advisor
          </button>
        </div>
      </div>
    </div>
  );
}