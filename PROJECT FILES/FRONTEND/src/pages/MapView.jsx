// import { MapContainer, TileLayer, GeoJSON } from "react-leaflet";
// import "leaflet/dist/leaflet.css";

// export default function MapView({ geojson }) {
//   if (!geojson) return null;

//   return (
//     <MapContainer
//       center={[12.97, 77.59]}
//       zoom={18}
//       style={{ height: "400px", width: "100%", marginTop: "20px" }}
//     >
//       <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
//       <GeoJSON data={geojson} />
//     </MapContainer>
//   );
// }