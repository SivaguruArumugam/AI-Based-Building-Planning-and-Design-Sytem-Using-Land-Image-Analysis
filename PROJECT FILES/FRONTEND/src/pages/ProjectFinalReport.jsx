import { useNavigate } from "react-router-dom";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

export default function ProjectFinalReport() {

  const navigate = useNavigate();

  const handleDownload = async () => {

    const data = JSON.parse(localStorage.getItem("projectData"));

    const pdf = new jsPDF("p", "mm", "a4");

    pdf.setFontSize(18);
    pdf.text("AI Smart Building Project Report", 20, 20);

    pdf.setFontSize(12);
    pdf.text("Generated Summary", 20, 30);

    // Page 1 – 2D Plan
    pdf.addPage();
    pdf.text("2D Floor Plan", 20, 20);
    if (data?.floorPlan2D) {
      pdf.addImage(data.floorPlan2D, "JPEG", 15, 30, 180, 100);
    }

    // Page 2 – Vastu
    pdf.addPage();
    pdf.text("Vastu Analysis", 20, 20);
    pdf.text(JSON.stringify(data?.vastuData || {}), 20, 30);

    // Page 3 – 3D Elevation
    pdf.addPage();
    pdf.text("3D Elevation", 20, 20);
    if (data?.elevation3D) {
      pdf.addImage(data.elevation3D, "JPEG", 15, 30, 180, 100);
    }

    // Page 4 – Interior
    pdf.addPage();
    pdf.text("Interior Design", 20, 20);
    pdf.text(JSON.stringify(data?.interiorData || {}), 20, 30);

    // Page 5 – Cost Estimation
    pdf.addPage();
    pdf.text("Cost Estimation", 20, 20);
    pdf.text(JSON.stringify(data?.costEstimation || {}), 20, 30);

    // Page 6 – Period Advisor
    pdf.addPage();
    pdf.text("Construction Period Advisor", 20, 20);
    pdf.text(JSON.stringify(data?.periodAdvisor || {}), 20, 30);

    // Page 7 – Preview
    pdf.addPage();
    pdf.text("Project Preview", 20, 20);
    pdf.text(JSON.stringify(data?.previewData || {}), 20, 30);

    // Final Page
    pdf.addPage();
    pdf.text("Final Completion Summary", 20, 20);
    pdf.text("Project Successfully Generated", 20, 30);

    pdf.save("AI_Smart_Building_Report.pdf");

    navigate("/feedback");
  };

  return (
    <div style={{ padding: "40px", textAlign: "center" }}>
      <h2>Download Your Complete Project Report</h2>
      <button
        onClick={handleDownload}
        style={{
          padding: "12px 20px",
          background: "#2563eb",
          color: "white",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer"
        }}
      >
        Download Full Report
      </button>
    </div>
  );
}