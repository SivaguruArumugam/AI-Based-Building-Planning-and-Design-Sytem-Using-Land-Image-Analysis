import { useLocation, useNavigate } from "react-router-dom";
import { useState, useMemo } from "react";
import "./ProjectCostBreakdown.css";

export default function ProjectCostBreakdown() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state) return <h2>No Project Data Found</h2>;

  const { totalArea: incomingArea, buildingType = "Building" } = state;

  const totalArea = Number(incomingArea) || 1000;

  const allowedQualities = ["Basic", "Standard", "Premium"];
  const [quality, setQuality] = useState("Standard");

  const RATE_PER_SQFT = {
    Basic: 1600,
    Standard: 2000,
    Premium: 2800
  };

  const BRAND_CONFIG = {
    Basic: {
      cement: "Ramco Cement",
      steel: "Kamdhenu Steel",
      paint: "Nerolac",
      plumbing: "Astral",
      electrical: "Anchor",
      flooring: "Local Tiles",
      doors: "Local Wood"
    },
    Standard: {
      cement: "Dalmia Cement",
      steel: "Tata Steel",
      paint: "Asian Paints",
      plumbing: "Finolex",
      electrical: "Havells",
      flooring: "Kajaria Tiles",
      doors: "Century Ply"
    },
    Premium: {
      cement: "UltraTech Cement",
      steel: "JSW Steel",
      paint: "Asian Royale",
      plumbing: "Supreme Pipes",
      electrical: "Legrand",
      flooring: "Italian Marble",
      doors: "Greenply"
    }
  };

  const components = [
    { name: "Site Preparation", percent: 5, brandKey: "cement" },
    { name: "Foundation Work", percent: 10, brandKey: "steel" },
    { name: "Structure (RCC)", percent: 25, brandKey: "steel" },
    { name: "Walls & Plastering", percent: 10, brandKey: "cement" },
    { name: "Doors & Windows", percent: 8, brandKey: "doors" },
    { name: "Plumbing", percent: 7, brandKey: "plumbing" },
    { name: "Electrical", percent: 7, brandKey: "electrical" },
    { name: "Flooring", percent: 10, brandKey: "flooring" },
    { name: "Painting", percent: 6, brandKey: "paint" },
    { name: "Exterior Work", percent: 6, brandKey: "paint" },
    { name: "Labour Charges", percent: 6, brandKey: null }
  ];

  const { baseTotal, rows } = useMemo(() => {
    const safeQuality = allowedQualities.includes(quality)
      ? quality
      : "Standard";

    const rate = RATE_PER_SQFT[safeQuality];
    const total = totalArea * rate;

    const calculatedRows = components.map((comp) => {
      const cost = (total * comp.percent) / 100;
      const brand = comp.brandKey
        ? BRAND_CONFIG[safeQuality]?.[comp.brandKey] || "Standard Brand"
        : "Standard Labour";

      return { ...comp, cost, brand };
    });

    return { baseTotal: total, rows: calculatedRows };
  }, [quality, totalArea]);

  return (
    <div className="pcb-wrapper">
      <h1 className="pcb-title">
        {buildingType.toUpperCase()} Construction Cost Estimator
      </h1>

      <p className="pcb-subtitle">
        Total Area: <strong>{totalArea} sq.ft</strong>
      </p>

      <div className="pcb-quality-toggle">
        {allowedQualities.map((q) => (
          <button
            key={q}
            className={quality === q ? "active" : ""}
            onClick={() => setQuality(q)}
          >
            {q}
          </button>
        ))}
      </div>

      <div className="pcb-table-container">
        <table>
          <thead>
            <tr>
              <th>Component</th>
              <th>Brand</th>
              <th>%</th>
              <th>Cost (₹)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                <td>{row.name}</td>
                <td>{row.brand}</td>
                <td>{row.percent}%</td>
                <td>₹ {row.cost.toLocaleString()}</td>
              </tr>
            ))}
            <tr className="pcb-total-row">
              <td colSpan="3"><strong>Total</strong></td>
              <td><strong>₹ {baseTotal.toLocaleString()}</strong></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="pcb-estimate-box">
        <h2>Total Estimated Cost</h2>
        <h1>₹ {baseTotal.toLocaleString()}</h1>
      </div>

      <div className="pcb-action-btns">
        <button className="pcb-back-btn" onClick={() => navigate(-1)}>
          ← Back
        </button>

        <button
          className="pcb-next-btn"
          onClick={() =>
            navigate("/construction-advisorr", {
              state: {
                totalArea,
                buildingType,
                quality,
                components: rows,
                baseTotal
              },
            })
          }
        >
          Next → Construction Advisor
        </button>
      </div>
    </div>
  );
}