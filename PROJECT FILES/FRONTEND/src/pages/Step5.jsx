import { useLocation, useNavigate } from "react-router-dom";
import "./Step5.css";

export default function Step5() {
    const { state } = useLocation();
    const navigate = useNavigate();

    if (!state || !state.model) {
        return (
            <h2 style={{ textAlign: "center", marginTop: "40px" }}>
                No Model Selected
            </h2>
        );
    }

    const { model } = state;

    return (
        <div className="step5-wrapper">
            <h2>Final AI Generated Layout</h2>

            <div className="model-title">
                <h3>{model.name}</h3>
            </div>

            <div className="preview-grid">
                <div className="preview-box">
                    <h4>2D Layout</h4>
                    <img
                        src="/preview/2d-sample.jpg"
                        alt="2D Layout"
                    />
                </div>

                <div className="preview-box">
                    <h4>3D View</h4>
                    <img
                        src="/preview/3d-sample.jpg"
                        alt="3D View"
                    />
                </div>
            </div>

            <div className="btn-row">
                <button
                    className="modify-btn"
                    onClick={() => navigate(-1)}
                >
                    Back
                </button>

                <button
                    className="go-next-btn"
                    onClick={() =>
                        navigate("/interior-ai", {
                            state: {
                                model,
                                buildingType: "house", // or dynamic
                                configType: "2BHK",    // pass properly from previous step
                                rooms: [
                                    { name: "Hall" },
                                    { name: "Kitchen" },
                                    { name: "Bedroom" },
                                    { name: "Bathroom" }
                                ]
                            }
                        })
                    }
                >
                    Generate Interior →
                </button>


            </div>
        </div>
    );
}
