import { useLocation, useNavigate } from "react-router-dom";
import "./InteriorCustom.css";

export default function InteriorCustom() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state) return <h2>No Data</h2>;

  const { buildingType, configType, rooms } = state;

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
      Common: ["Lift", "Staircase", "EB Box", "Water Tank", "Motor Machine"]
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

  const floorsData = [
    {
      floorName: "Ground Floor",
      rooms: rooms.map((room) => ({
        name: room.name,
        furniture: roomFurniture[room.name] || []
      }))
    }
  ];

  return (
    <div className="interiorcustom-wrapper">
      <h2>{buildingType.toUpperCase()} Interior Design</h2>
      <h4>{configType}</h4>

      {floorsData.map((floor, floorIndex) => (
        <div key={floorIndex} className="floor-section">
          <h2>{floor.floorName}</h2>

          {floor.rooms.map((room, index) => (
            <div key={index} className="room-section">
              <h3>{room.name}</h3>

              <div className="furniture-grid">
                {room.furniture.map((item, i) => (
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
          ))}
        </div>
      ))}

      {roomFurniture.Common && (
        <div className="room-section">
          <h3>Common Utilities</h3>
          <div className="furniture-grid">
            {roomFurniture.Common.map((item, i) => (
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
      )}

      <div className="preview-section">
        <h3>3D Interior Preview</h3>
        <img
          src="/preview/interior-3d-sample.jpg"
          alt="3D Interior"
          className="preview-img"
        />
      </div>

      <div className="btn-row">
        <button
          className="next-btn"
          onClick={() =>
            navigate("/color-lighting-custom", {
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