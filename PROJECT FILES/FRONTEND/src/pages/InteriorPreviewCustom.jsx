import { useLocation, useNavigate } from "react-router-dom";
import "./InteriorPreviewCustom.css";

export default function InteriorPreviewCustom() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state) return <h2>No Interior Data Found</h2>;

  const { buildingType, configType, floorsData, colorConfig } = state;

  return (
    <div className="previewcustom-wrapper">
      <h2>{buildingType.toUpperCase()} User Customized Interior</h2>
      <h4>{configType}</h4>

      {floorsData.map((floor, floorIndex) => (
        <div key={floorIndex} className="previewcustom-floor">
          <h2>{floor.floorName}</h2>

          {floor.rooms.map((room, index) => {
            const config =
              colorConfig?.[floor.floorName + "_" + room.name] || {};

            return (
              <div key={index} className="previewcustom-room">
                <h3>{room.name}</h3>

                {/* Room Image */}
                <div
                  className="previewcustom-image"
                  style={{
                    backgroundColor: config.wall || "#ffffff",
                    borderTop: `14px solid ${
                      config.ceiling || "#e5e5e5"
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

                {/* Floor + Lighting Info */}
                <div className="previewcustom-details">
                  <p>
                    <strong>Floor Finish:</strong>{" "}
                    {config.floor || "Default Finish"}
                  </p>
                  <p>
                    <strong>Lighting Style:</strong>{" "}
                    {config.lighting || "Default Lighting"}
                  </p>
                </div>

                {/* Furniture */}
                <div className="previewcustom-furniture">
                  {room.furniture.map((item, i) => (
                    <div key={i} className="previewcustom-card">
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

      <div className="previewcustom-btnrow">
        <button
          className="previewcustom-back"
          onClick={() =>
            navigate("/color-lighting-custom", {
              state: { buildingType, configType, floorsData }
            })
          }
        >
          ← Back
        </button>

        <button
          className="previewcustom-next"
          onClick={() =>
            navigate("/cost-estimation-Custom", {
              state: { buildingType, configType, floorsData, colorConfig }
            })
          }
        >
          Proceed to Cost Estimation →
        </button>
      </div>
    </div>
  );
}