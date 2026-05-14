import { useLocation, useNavigate } from "react-router-dom";
import "./Step2_3D.css";

export default function Step2_2D_3DPreview() {

  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state || !state.rooms || !state.detectedBuildingType) {
    return (
      <h2 style={{ textAlign: "center" }}>
        Invalid Flow
      </h2>
    );
  }

  const {
    rooms,
    area,
    detectedBuildingType,
    finalRules,
    safetyRules,
    score,
    preview
  } = state;

  return (
    <div className="preview3D-wrapper">
      <div className="preview3D-card">

        <h2 className="preview3D-title">
          Generated 3D View from Your 2D Plan
        </h2>

        <div className="preview3D-image-container">
          <img
            className="preview3D-image"
            src={preview || "/images/houses2.jpg"}
            alt="Generated 3D Model"
          />
        </div>

        <div className="preview3D-info">
          <p><b>Building Type:</b> {detectedBuildingType}</p>
          <p><b>Total Area:</b> {area} sq.ft</p>
          <p><b>Compatibility Score:</b> {score} / 100</p>
        </div>

        <div className="preview3D-button-group">

          <button
            className="preview3D-btn-secondary"
            onClick={() =>
              navigate(-1)
            }
          >
            Modify Again
          </button>

          <button
            className="preview3D-btn-primary"
            onClick={() =>
              navigate("/stepsmart", {
                state: {
                  rooms,
                  area,
                  detectedBuildingType,
                  finalRules,
                  safetyRules,
                  score,
                  preview
                }
              })
            }
          >
            Continue to Model →
          </button>

        </div>

      </div>
    </div>
  );
}