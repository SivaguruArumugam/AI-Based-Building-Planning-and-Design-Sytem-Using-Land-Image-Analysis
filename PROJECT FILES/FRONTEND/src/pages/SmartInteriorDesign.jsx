import { useLocation, useNavigate } from "react-router-dom";
import "./SmartInteriorDesign.css";

export default function SmartInteriorDesign() {
  const { state } = useLocation();
  const navigate = useNavigate();

  // 🔥 Hard stop if no navigation state
  if (!state) {
    return (
      <div className="smart-interior-wrapper">
        <h2>No Data Found</h2>
        <button onClick={() => navigate("/")}>Go Back</button>
      </div>
    );
  }

  // ✅ Safe destructuring with fallback
  const buildingType = state?.buildingType || "house";
  const configType = state?.configType || "Standard";
  const rooms = Array.isArray(state?.rooms) ? state.rooms : [];

  const INTERIOR_CONFIG = {
    house: {
      Hall: ["Sofa", "TV Unit", "Center Table", "Fan", "Lights"],
      Living: ["Sofa", "TV Unit", "Decor Shelf"],
      Kitchen: [
        "Kitchen Slab",
        "Storage Cabinets",
        "Sink",
        "Gas Stove",
        "Pipeline",
        "Exhaust Fan"
      ],
      Bedroom: ["Bed", "Wardrobe", "Side Table", "Fan", "Lights"],
      Bathroom: ["Shower", "Toilet", "Wash Basin", "Water Pipeline"]
    },

    apartment: {
      Hall: ["Sofa", "TV Unit", "Center Table", "Fan", "Lights"],
      Kitchen: ["Kitchen Slab", "Cabinets", "Sink", "Gas Stove", "Exhaust"],
      Bedroom: ["Bed", "Wardrobe", "Side Table", "Fan"],
      Bathroom: ["Shower", "Toilet", "Wash Basin"],
      Common: [
        "Lift",
        "Staircase",
        "EB Box",
        "Water Tank",
        "Motor Machine"
      ]
    },

    office: {
      Reception: ["Reception Desk", "Waiting Chairs", "Lights"],
      Cabin: ["Office Table", "Chair", "Storage Drawer", "Fan"],
      Conference: ["Conference Table", "Projector", "Lights"],
      "Work Area": ["Desks", "Computers", "Server Rack", "EB Box"]
    },

    factory: {
      "Production Area": ["Machines", "Motor", "Power Panel", "Heavy Wiring"],
      Storage: ["Racks", "Pallet Area"],
      Office: ["Table", "Chair", "Files Storage"]
    },

    hospital: {
      Reception: ["Reception Desk", "Waiting Chairs", "Token Display"],
      "OP Room": ["Doctor Table", "Patient Bed", "Medical Storage"],
      Ward: ["Hospital Beds", "Curtains", "IV Stand"],
      ICU: ["ICU Bed", "Ventilator", "Monitoring System"],
      Common: ["Pharmacy Storage", "EB Backup Generator"]
    }
  };

  const roomFurniture = INTERIOR_CONFIG[buildingType] || {};

  // ✅ Safe floor data build
  const floorsData = [
    {
      floorName: "Ground Floor",
      rooms: rooms.map((room) => ({
        name: room?.name || "Unknown Room",
        furniture: roomFurniture[room?.name] || []
      }))
    }
  ];

  return (
    <div className="smart-interior-wrapper">
      <h2 className="smart-interior-title">
        {(buildingType || "house").toUpperCase()} Interior Design
      </h2>

      <h4 className="smart-interior-sub">{configType}</h4>

      {floorsData.map((floor, floorIndex) => (
        <div key={floorIndex} className="smart-floor-section">
          <h2 className="smart-floor-title">{floor.floorName}</h2>

          {floor.rooms.map((room, index) => (
            <div key={index} className="smart-room-block">
              <h3 className="smart-room-title">{room.name}</h3>

              <div className="smart-furniture-grid">
                {room.furniture.map((item, i) => (
                  <div key={i} className="smart-furniture-card">
                    <img
                      src={`/interior/${item
                        ?.toLowerCase()
                        ?.replace(/ /g, "-")}.jpg`}
                      alt={item}
                      className="smart-furniture-img"
                      onError={(e) => {
                        e.target.src = "/preview/interior-3d-sample.jpg";
                      }}
                    />
                    <p className="smart-furniture-name">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ))}

      {/* Common Utilities */}
      {roomFurniture?.Common && (
        <div className="smart-room-block">
          <h3 className="smart-room-title">Common Utilities</h3>
          <div className="smart-furniture-grid">
            {roomFurniture.Common.map((item, i) => (
              <div key={i} className="smart-furniture-card">
                <img
                  src={`/interior/${item
                    ?.toLowerCase()
                    ?.replace(/ /g, "-")}.jpg`}
                  alt={item}
                  className="smart-furniture-img"
                  onError={(e) => {
                    e.target.src = "/preview/interior-3d-sample.jpg";
                  }}
                />
                <p className="smart-furniture-name">{item}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Preview Section */}
      <div className="smart-preview-section">
        <h3>3D Interior Preview</h3>
        <img
          src="/preview/interior-3d-sample.jpg"
          alt="3D Interior"
          className="smart-preview-img"
        />
      </div>

      {/* Navigation Button */}
      <div className="smart-btn-row">
        <button
          className="smart-next-btn"
          onClick={() =>
            navigate("/color-lighting-smart", {
              state: { buildingType, configType, floorsData }
            })
          }
        >
          Next → Color & Lighting
        </button>
      </div>
    </div>
  );
}