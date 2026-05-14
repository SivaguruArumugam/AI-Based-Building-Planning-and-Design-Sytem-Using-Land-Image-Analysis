import { useNavigate } from "react-router-dom";
import "./ProjectConstructionPreview.css";

export default function ProjectConstructionPreview() {
  const navigate = useNavigate();

  return (
    <div className="pcp-container">

      <div className="pcp-header">
        <h1>🏠 Your Future Home Construction Preview</h1>
        <p>AI presents how your dream home evolves stage-by-stage</p>
      </div>

      <div className="pcp-card">

        <div className="pcp-greeting">
          ✨ Congratulations! Based on your selected house model, here is your personalized construction journey preview.
        </div>

        <div className="pcp-grid">

          {/* FOUNDATION */}
          <div className="pcp-stage">
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/House_foundation_construction.jpg/640px-House_foundation_construction.jpg"
              alt="Foundation"
            />
            <div className="pcp-content">
              <div className="pcp-title">🏗 Foundation Stage</div>
              <div className="pcp-time">📅 Month 1 — Month 2</div>
              <div className="pcp-line">🧱 Strong footing and base framework completed</div>
              <div className="pcp-line">👷 Excavation and structural groundwork finished</div>
              <div className="pcp-line">⚙ Load-bearing capacity prepared</div>
              <div className="pcp-line">🛡 Risk Level: Very Low</div>
            </div>
          </div>

          {/* STRUCTURE */}
          <div className="pcp-stage">
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Building_under_construction.jpg/640px-Building_under_construction.jpg"
              alt="Structure"
            />
            <div className="pcp-content">
              <div className="pcp-title">🏢 Structure Stage</div>
              <div className="pcp-time">📅 Month 3 — Month 5</div>
              <div className="pcp-line">🏗 Columns, beams, and slabs constructed</div>
              <div className="pcp-line">📐 House skeleton fully formed</div>
              <div className="pcp-line">⚡ Major structural progress achieved</div>
              <div className="pcp-line">🛡 Risk Level: Low</div>
            </div>
          </div>

          {/* FINISHING */}
          <div className="pcp-stage">
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Interior_under_construction.jpg/640px-Interior_under_construction.jpg"
              alt="Finishing"
            />
            <div className="pcp-content">
              <div className="pcp-title">🎨 Finishing Stage</div>
              <div className="pcp-time">📅 Month 6 — Month 8</div>
              <div className="pcp-line">🖌 Interior plastering and painting completed</div>
              <div className="pcp-line">🚪 Doors, windows, fittings installed</div>
              <div className="pcp-line">💡 House appearance becomes beautiful</div>
              <div className="pcp-line">🛡 Risk Level: Very Low</div>
            </div>
          </div>

          {/* COMPLETED */}
          <div className="pcp-stage">
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Modern_house.jpg/640px-Modern_house.jpg"
              alt="Completed"
            />
            <div className="pcp-content">
              <div className="pcp-title">🏡 Completed House</div>
              <div className="pcp-time">📅 Month 9</div>
              <div className="pcp-line">🎉 Construction fully completed</div>
              <div className="pcp-line">🛋 Ready for interior setup and move-in</div>
              <div className="pcp-line">🌟 Your dream home becomes reality</div>
              <div className="pcp-line">🛡 Risk Level: None</div>
            </div>
          </div>

        </div>

        <div className="pcp-footer">
          🤖 <b>AI Insight:</b> Construction started in this period ensures fastest completion with minimum delays and highest structural safety.
        </div>

        <div className="pcp-navigation">
          <button
            className="pcp-btn back-btn"
            onClick={() => navigate("/construction-advisorr")}
          >
            ⬅ Back
          </button>

          <button
            className="pcp-btn next-btn"
            onClick={() => navigate("/Final")}
          >
            Next ➜
          </button>
        </div>

      </div>

    </div>
  );
}