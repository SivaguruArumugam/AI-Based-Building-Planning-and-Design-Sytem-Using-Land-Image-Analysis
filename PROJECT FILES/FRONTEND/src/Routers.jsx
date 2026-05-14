import React, { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";

// 🔐 AUTH PAGES
import Login from "./pages/Login";
import Forget from "./pages/Forget";
import Otp from "./pages/Otp";
import ResetPassword from "./pages/Password";
import Create from "./pages/Create"

// 🚀 Lazy load main heavy pages
const Step1Upload = lazy(() => import("./pages/Step1Upload"));
const Step2Details = lazy(() => import("./pages/Step2Details"));
const Step5 = lazy(() => import("./pages/Step5"));
const CostEstimation = lazy(() => import("./pages/CostEstimation"));

// ✅ Normal imports (stable)
import Step2_2D_Analysis from "./pages/Step2_2D_Analysis";
import Step2_2D_Customize from "./pages/Step2_2D_Customize";
import Step2_2D_3DPreview from "./pages/Step2_2D_3DPreview";
import Step2_2D_Models from "./pages/Step2_2D_Models";
import Step3rules from "./pages/Step3rules";
import Step4AI from "./pages/Step4AI";
import Step4Custom from "./pages/Step4Custom";
import Step5Preview from "./pages/Step5Preview";
import InteriorAI from "./pages/InteriorAI";
import InteriorCustom from "./pages/InteriorCustom";
import ColorLightingAI from "./pages/ColorLightingAI";
import InteriorPreview from "./pages/InteriorPreview";
import ModelShow from "./pages/ModelShow";
import ColorLightingCustom from "./pages/ColorLightingCustom";
import InteriorPreviewCustom from "./pages/InteriorPreviewCustom";
import UserCustomizationCost from "./pages/UserCustomizationCost";
import ConstructionAdvisor from "./pages/ConstructionAdvisor";
import ConstructionPreview from "./pages/ConstructionPreview";
import DreamHomeSuccess from "./pages/DreamHomeSuccess";
import BudgetSelection from "./pages/BudgetSelection";
import InteriorAII from "./pages/InteriorAII";
import Step3Rules2D from "./pages/Step3Rules2D";
import Step4SmartModels from "./pages/Step4SmartModels";
import SmartInteriorDesign from "./pages/SmartInteriorDesign";
import SmartColorLighting from "./pages/SmartColorLighting";
import InteriorSummary from "./pages/InteriorSummary";
import ProjectCostBreakdown from "./pages/ProjectCostBreakdown";
import ProjectConstructionAdvisor from "./pages/ProjectConstructionAdvisor";
import ProjectConstructionPreview from "./pages/ProjectConstructionPreview";
import DreamHomeProjectSuccess from "./pages/DreamhomeprojectSuccess";
import ProjectFinalReport from "./pages/ProjectFinalReport";
import ProjectFeedback from "./pages/Projectfeedback";
import ProjectReport from "./pages/projectReport";

const Routers = () => {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Routes>

        {/* 🔐 AUTH FLOW */}
        <Route path="/" element={<Login />} />
        <Route path="/forget" element={<Forget />} />
        <Route path="/otp" element={<Otp />} />
        <Route path="/password" element={<ResetPassword />} />
        <Route path="/create" element={<Create />} />

        {/* 🚀 MAIN APP (ONLY AFTER LOGIN) */}
        <Route path="/step1" element={<Step1Upload />} />
        <Route path="/step2" element={<Step2Details />} />

        <Route path="/step2-2d" element={<Step2_2D_Analysis />} />
        <Route path="/step2-2d/customize" element={<Step2_2D_Customize />} />
        <Route path="/step2-2d/preview3d" element={<Step2_2D_3DPreview />} />
        <Route path="/step2-2d/models" element={<Step2_2D_Models />} />

        <Route path="/step3" element={<Step3rules />} />
        <Route path="/step4" element={<Step4AI />} />
        <Route path="/step4-1" element={<Step4Custom />} />

        <Route path="/budget-selection" element={<BudgetSelection />} />

        <Route path="/step5" element={<Step5 />} />
        <Route path="/step4-preview" element={<Step5Preview />} />

        <Route path="/interior-ai" element={<InteriorAI />} />
        <Route path="/interior-aii" element={<InteriorAII />} />
        <Route path="/interior-custom" element={<InteriorCustom />} />
        <Route path="/color-lighting" element={<ColorLightingAI />} />
        <Route path="/interior-preview" element={<InteriorPreview />} />

        <Route path="/cost-estimation" element={<CostEstimation />} />
        <Route path="/model-show" element={<ModelShow />} />

        <Route path="/color-lighting-custom" element={<ColorLightingCustom />} />
        <Route path="/interior-preview-custom" element={<InteriorPreviewCustom />} />
        <Route path="/cost-estimation-Custom" element={<UserCustomizationCost />} />

        <Route path="/construction-Advisor" element={<ConstructionAdvisor />} />
        <Route path="/construction-preview" element={<ConstructionPreview />} />

        <Route path="/success" element={<DreamHomeSuccess />} />

        <Route path="/step32D" element={<Step3Rules2D />} />
        <Route path="/stepsmart" element={<Step4SmartModels />} />

        <Route path="/interior-2D" element={<SmartInteriorDesign />} />
        <Route path="/color-lighting-smart" element={<SmartColorLighting />} />
        <Route path="/interior-preview2D" element={<InteriorSummary />} />

        <Route path="/costestimatee" element={<ProjectCostBreakdown />} />

        <Route path="/construction-Advisorr" element={<ProjectConstructionAdvisor />} />
        <Route path="/construction-previeww" element={<ProjectConstructionPreview />} />

        <Route path="/Final" element={<DreamHomeProjectSuccess />} />

        <Route path="/project-final-report" element={<ProjectFinalReport />} />
        <Route path="/project-feedback" element={<ProjectFeedback />} />
        <Route path="/final-report" element={<ProjectReport />} />

      </Routes>
    </Suspense>
  );
};

export default Routers;