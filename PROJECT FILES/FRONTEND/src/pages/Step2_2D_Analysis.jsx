import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import "./Step2_2D.css";

export default function Step2_2D_Analysis() {
  const location = useLocation();
  const navigate = useNavigate();

  const state = location.state || {};

  /* ---------- SAFE STATE ---------- */
  const [analysis, setAnalysis] = useState(() => {
    try {
      return state.analysis || JSON.parse(localStorage.getItem("analysis")) || null;
    } catch {
      return null;
    }
  });

  const [preview, setPreview] = useState(state.planImage || null);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [score, setScore] = useState(0);

  /* ---------- SAFETY REDIRECT ---------- */
  useEffect(() => {
    if (!analysis) {
      navigate("/");
    } else {
      localStorage.setItem("analysis", JSON.stringify(analysis));
    }
  }, [analysis, navigate]);

  /* ---------- FAKE AI ANALYSIS ---------- */
  useEffect(() => {
    if (!preview) {
      setLoading(false);
      return;
    }

    setLoading(true);

    setTimeout(() => {
      const fakeRooms = [
        { name: "Living Room", width: 14, height: 16 },
        { name: "Bedroom", width: 12, height: 12 },
        { name: "Kitchen", width: 8, height: 10 },
        { name: "Bathroom", width: 6, height: 8 }
      ];

      setRooms(fakeRooms);
      setLoading(false);
    }, 1000);
  }, [preview]);

  /* ---------- SCORE ---------- */
  useEffect(() => {
    if (!rooms || rooms.length === 0) {
      setScore(0);
      return;
    }

    let total = 0;

    rooms.forEach(() => {
      total += 100;
    });

    setScore(Math.round(total / rooms.length));
  }, [rooms]);

  /* ---------- NAVIGATION ---------- */
  const handleGenerate3D = () => {
    if (!rooms || rooms.length === 0) return;

    navigate("/step2-2d/preview3d", {
      state: {
        rooms,
        preview,
        score,
        area: analysis.size,
        detectedBuildingType: "House", // temp
        finalRules: analysis.rules,
        safetyRules: {
          soil: analysis.soil,
          foundation: analysis.depth
        }
      }
    });
  };

  /* ---------- HARD STOP ---------- */
  if (!analysis) return null;

  return (
    <div className="twoD-wrapper">
      <div className="twoD-card">

        <h2>2D Plan Analysis</h2>

        {/* IMAGE */}
        <div className="twoD-preview">
          {preview ? (
            <img src={preview} alt="2D Plan" />
          ) : (
            <p>No Image Uploaded</p>
          )}
        </div>

        {/* BASIC INFO */}
        <div>
          <p><b>Area:</b> {analysis.size || "N/A"} sq.ft</p>
          <p><b>Soil:</b> {analysis.soil || "N/A"}</p>
        </div>

        {/* LOADING */}
        {loading && <p>Analyzing plan...</p>}

        {/* ROOMS */}
        {!loading && (
          <div>
            <h3>Rooms</h3>

            {rooms.length === 0 ? (
              <p>No rooms detected</p>
            ) : (
              rooms.map((room, i) => (
                <div key={i}>
                  {room.name} - {room.width} x {room.height}
                </div>
              ))
            )}
          </div>
        )}

        {/* SCORE */}
        {!loading && (
          <h3>Score: {score}/100</h3>
        )}

        {/* NEXT */}
        {!loading && rooms.length > 0 && (
          <button onClick={handleGenerate3D}>
            Generate 3D →
          </button>
        )}

      </div>
    </div>
  );
}