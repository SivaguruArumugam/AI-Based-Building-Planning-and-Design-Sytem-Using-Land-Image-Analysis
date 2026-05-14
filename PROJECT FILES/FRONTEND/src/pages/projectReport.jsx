import { useNavigate } from "react-router-dom";
import { jsPDF } from "jspdf";
import "./ProjectReport.css";

export default function ProjectReport() {
  const navigate = useNavigate();

  const handleDownload = () => {
    const data = JSON.parse(localStorage.getItem("projectData")) || {};

    const pdf = new jsPDF("p", "mm", "a4");
    pdf.setFontSize(18);
    pdf.text("AI Smart Building Project Report", 20, 20);

    // Dynamic steps: whatever steps exist in localStorage, include all
    const steps = data.steps || [];

    steps.forEach((step, idx) => {
      if (idx > 0) pdf.addPage();

      pdf.setFontSize(16);
      pdf.text(step.title || `Step ${idx + 1}`, 20, 20);

      let yOffset = 30;

      if (step.image) {
        pdf.addImage(step.image, "JPEG", 15, 30, 180, 100);
        yOffset = 140;
      }

      pdf.setFontSize(12);
      if (step.details) {
        pdf.text(JSON.stringify(step.details, null, 2), 20, yOffset);
      } else {
        pdf.text("No data available", 20, yOffset);
      }
    });

    pdf.save("AI_Smart_Building_Report.pdf");

    navigate("/project-feedback");
  };

  return (
    <div className="report-container">
      <h2>Download Your Complete Project Report</h2>
      <button className="report-btn" onClick={handleDownload}>
        ⬇ Download Full Report
      </button>
    </div>
  );
}