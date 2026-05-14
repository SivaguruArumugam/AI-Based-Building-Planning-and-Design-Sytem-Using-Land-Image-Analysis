import { useLocation, useNavigate } from "react-router-dom";
import "./InteriorSummary.css";

export default function InteriorSummary() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state) return <h2>No Interior Data Found</h2>;

  const { buildingType, configType, floorsData, colorConfig } = state;

  return (
    <div className="interior-summary-wrapper">
      <h2>{buildingType?.toUpperCase()} Updated Interior</h2>
      <h4>{configType}</h4>

      {floorsData?.map((floor, floorIndex) => (
        <div key={floorIndex} className="floor-section">
          <h2>{floor.floorName}</h2>

          {floor.rooms?.map((room, index) => {
            const config =
              colorConfig?.[floor.floorName + "_" + room.name] || {};

            return (
              <div key={index} className="room-section">
                <h3>{room.name}</h3>

                {/* ROOM IMAGE */}
                <div
                  className="room-preview-image"
                  style={{
                    backgroundColor: config.wall || "#ffffff",
                    borderTop: `12px solid ${
                      config.ceiling || "#f5f5f5"
                    }`
                  }}
                >
                  <img
                    src={`/rooms/${room.name
                      .toLowerCase()
                      .replace(/ /g, "-")}.jpg`}
                    alt={room.name}
                  />
                </div>

                {/* FLOOR + LIGHTING */}
                <div className="room-extra-details">
                  <p>
                    <strong>Floor:</strong>{" "}
                    {config.floor || "Default Floor"}
                  </p>
                  <p>
                    <strong>Lighting:</strong>{" "}
                    {config.lighting || "Default Lighting"}
                  </p>
                </div>

                {/* FURNITURE */}
                <div className="furniture-grid">
                  {room.furniture?.map((item, i) => (
                    <div key={i} className="furniture-card">
                      <img
                        src={`/interior/${item
                          .toLowerCase()
                          .replace(/ /g, "-")}.jpg`}
                        alt={item}
                      />
                      <p>{item}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ))}

      <div className="btn-row">
        <button
          className="back-btn"
          onClick={() =>
            navigate("/color-lighting-smart", {
              state: { buildingType, configType, floorsData }
            })
          }
        >
          ← Back
        </button>

        <button
          className="next-btn"
          onClick={() =>
            navigate("/costestimatee", {
              state: { buildingType, configType, floorsData, colorConfig }
            })
          }
        >
          Next → Cost Estimation
        </button>
      </div>
    </div>
  );
}