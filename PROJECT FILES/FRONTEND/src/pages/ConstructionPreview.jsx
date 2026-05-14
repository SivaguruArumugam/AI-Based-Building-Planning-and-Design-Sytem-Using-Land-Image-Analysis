import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "./ConstructionPreview.css";

const API = "http://127.0.0.1:8000";

const stages = [
  {
    key: "foundation",
    title: "🧱 FOUNDATION STAGE",
    time: "1–3 MONTHS",
    desc: "Excavation, footing, plinth beam – base ready.",
    prompt: (model) =>
      `construction site foundation stage excavation rebar concrete footing ${model.floors} floor ${model.style || "modern"} house workers heavy machinery professional architectural photography realistic no text`,
  },
  {
    key: "structure",
    title: "🏗️ STRUCTURE STAGE",
    time: "3–8 MONTHS",
    desc: "Concrete columns, beams, slabs – raw skeleton.",
    prompt: (model) =>
      `house under construction structure stage exposed brick concrete columns beams skeleton ${model.floors} floor ${model.style || "modern"} building scaffolding realistic architectural photo no text`,
  },
  {
    key: "finishing",
    title: "🎨 FINISHING STAGE",
    time: "8–12 MONTHS",
    desc: "White plaster, smooth finish – no colors yet.",
    prompt: (model) =>
      `house finishing stage construction white plaster exterior walls windows installed ${model.floors} floor ${model.style || "contemporary"} home nearly complete daylight realistic photo no text`,
  },
  {
    key: "completed",
    title: "🏡 COMPLETED HOME",
    time: "12–15 MONTHS",
    desc: "Your fully finished home – ready to move in!",
    prompt: (model) =>
      `beautiful completed modern ${model.style || "contemporary"} house exterior ${model.floors} floor ${model.sqft || 2000} sqft landscaped garden luxury architecture golden hour lighting architectural photography no text`,
    isFinal: true,
  },
];

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=900&q=80",
  "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=900&q=80",
  "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=900&q=80",
  "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=900&q=80",
];

const AI_TIPS = {
  foundation: "Ensure proper soil testing before excavation. Reinforce plinth beam and footing with quality TMT steel bars. Waterproofing at this stage prevents costly repairs later.",
  structure: "Column and beam placement must follow structural drawings exactly. Use M20 grade concrete for slabs and cure for 28 days for maximum strength.",
  finishing: "Apply two coats of putty before painting. Use ISI-marked electrical fittings and plumbing materials for longevity. Tile grouting quality makes a big difference.",
  completed: "Final checklist: waterproofing test, electrical load test, plumbing pressure test, and door/window alignment. Your dream home is ready! 🎉",
};

export default function ConstructionPreview() {
  const navigate = useNavigate();
  const canvasRef = useRef(null);

  const [selectedModel, setSelectedModel] = useState(null);
  const [currentStage, setCurrentStage] = useState(0);

  // imgSrcs: { foundation: url, structure: url, ... }
  const [imgSrcs, setImgSrcs] = useState({});
  // imgReady: { foundation: true/false, ... } — true once onLoad fires
  const [imgReady, setImgReady] = useState({});

  const [aiInsights, setAiInsights] = useState({});
  const [loadingAI, setLoadingAI] = useState(false);
  const [transitioning, setTransitioning] = useState(false);

  // ── Load model ────────────────────────────────────────────────────
  useEffect(() => {
    const stored = localStorage.getItem("selectedModel");
    if (stored) {
      try {
        const m = JSON.parse(stored);
        if (!m.style) m.style = "modern";
        setSelectedModel(m);
      } catch {
        setSelectedModel({ name: "Modern Villa", sqft: 2400, floors: 2, style: "modern" });
      }
    } else {
      setSelectedModel({ name: "Modern Villa", sqft: 2400, floors: 2, style: "modern" });
    }
  }, []);

  // ── Build Pollinations URLs for ALL 4 stages once model loads ─────
  // We set the src immediately and let the <img> tag handle loading.
  // onLoad → mark ready. onError → swap to fallback.
  useEffect(() => {
    if (!selectedModel) return;
    const urls = {};
    stages.forEach((s, idx) => {
      const prompt = s.prompt(selectedModel);
      urls[s.key] = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=900&height=600&seed=${idx * 137 + 42}&nologo=true`;
    });
    setImgSrcs(urls);
    // reset ready flags for new model
    setImgReady({});
  }, [selectedModel]);

  // ── AI tip for current stage ──────────────────────────────────────
  useEffect(() => {
    if (!selectedModel) return;
    const stage = stages[currentStage];
    if (aiInsights[stage.key]) return;

    setLoadingAI(true);
    const apiKey = typeof import.meta !== "undefined" ? import.meta.env?.VITE_ANTHROPIC_API_KEY : undefined;
    const modelDesc = `${selectedModel.name}, ${selectedModel.sqft} sq.ft, ${selectedModel.floors} floor(s), ${selectedModel.style} style`;

    if (apiKey) {
      fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-3-sonnet-20240229",
          max_tokens: 300,
          messages: [{
            role: "user",
            content: `For the ${stage.key} stage of building ${modelDesc}: give practical tips under 60 words.`,
          }],
        }),
      })
        .then((r) => r.json())
        .then((d) => {
          setAiInsights((p) => ({ ...p, [stage.key]: d?.content?.[0]?.text || AI_TIPS[stage.key] }));
          setLoadingAI(false);
        })
        .catch(() => {
          setAiInsights((p) => ({ ...p, [stage.key]: AI_TIPS[stage.key] }));
          setLoadingAI(false);
        });
    } else {
      // No API key – show fallback tip immediately
      setTimeout(() => {
        setAiInsights((p) => ({ ...p, [stage.key]: AI_TIPS[stage.key] }));
        setLoadingAI(false);
      }, 600);
    }
  }, [currentStage, selectedModel]);

  // ── Canvas fallback when Pollinations completely fails ────────────
  const applyCanvasFallback = (stageKey, stageIdx) => {
    const src = selectedModel?.image_path
      ? `${API}/dataset-image?path=${encodeURIComponent(selectedModel.image_path)}`
      : FALLBACK_IMAGES[stageIdx];

    const image = new Image();
    image.crossOrigin = "Anonymous";
    image.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) {
        setImgSrcs((p) => ({ ...p, [stageKey]: FALLBACK_IMAGES[stageIdx] }));
        setImgReady((p) => ({ ...p, [stageKey]: true }));
        return;
      }
      const ctx = canvas.getContext("2d");
      canvas.width = 900;
      canvas.height = 600;
      const f = ["grayscale(0.9) brightness(0.55)", "grayscale(0.4) brightness(0.7)", "brightness(0.85) saturate(0.6)", "brightness(1.05) saturate(1.1)"];
      ctx.filter = f[stageIdx] || "none";
      ctx.drawImage(image, 0, 0, 900, 600);
      ctx.filter = "none";
      setImgSrcs((p) => ({ ...p, [stageKey]: canvas.toDataURL() }));
      setImgReady((p) => ({ ...p, [stageKey]: true }));
    };
    image.onerror = () => {
      setImgSrcs((p) => ({ ...p, [stageKey]: FALLBACK_IMAGES[stageIdx] }));
      setImgReady((p) => ({ ...p, [stageKey]: true }));
    };
    image.src = src;
  };

  const goToStage = (idx) => {
    if (idx === currentStage || transitioning) return;
    setTransitioning(true);
    setTimeout(() => {
      setCurrentStage(idx);
      setTransitioning(false);
    }, 280);
  };

  const stage = stages[currentStage];
  const src = imgSrcs[stage.key];
  const ready = imgReady[stage.key];

  if (!selectedModel) {
    return (
      <div className="preview-container" style={{ textAlign: "center", padding: "2rem" }}>
        <h2>⚠️ No Model Selected</h2>
        <button onClick={() => navigate("/step4")}>← Go Back to Step 4</button>
      </div>
    );
  }

  return (
    <div className="construction-preview-wrapper">
      {/* Hidden canvas for fallback image processing */}
      <canvas ref={canvasRef} style={{ display: "none" }} />

      {/* Header */}
      <div className="preview-header">
        <h1>🏠 HOUSE CONSTRUCTION – 4 STAGES</h1>
        <p className="preview-subtitle">
          {selectedModel.name} · {selectedModel.sqft} sq.ft · {selectedModel.floors} Floor(s)
        </p>
      </div>

      {/* Progress Steps */}
      <div className="stage-progress">
        {stages.map((s, i) => (
          <div
            key={s.key}
            className={`stage-step ${i === currentStage ? "active" : i < currentStage ? "completed" : ""}`}
            onClick={() => goToStage(i)}
          >
            <span className="step-icon">
              {i < currentStage ? "✓" : s.key === "foundation" ? "🧱" : s.key === "structure" ? "🏗️" : s.key === "finishing" ? "🎨" : "🏡"}
            </span>
            <span className="step-label">{s.title.split(" ")[0]}</span>
          </div>
        ))}
      </div>

      {/* Stage Card */}
      <div
        className="preview-card"
        style={{
          opacity: transitioning ? 0 : 1,
          transform: transitioning ? "translateY(10px)" : "translateY(0)",
          transition: "opacity 0.28s ease, transform 0.28s ease",
        }}
      >
        <div className="stage-content">

          {/* ── Image Section ── */}
          <div className="stage-image-container">

            {/* Loading spinner — shown until image is ready */}
            {!ready && (
              <div className="stage-loading">
                <div className="spinner" />
                <p>AI generating {stage.title.toLowerCase()} image...</p>
              </div>
            )}

            {/*
              Key trick: we render ALL 4 images at once (hidden),
              so all 4 start loading in parallel from the first render.
              Only the current stage's image is visible.
            */}
            {stages.map((s, idx) => {
              const url = imgSrcs[s.key];
              const isVisible = s.key === stage.key;
              const isRdy = imgReady[s.key];
              if (!url) return null;
              return (
                <img
                  key={s.key}
                  src={url}
                  alt={s.title}
                  className="stage-image"
                  style={{
                    display: isVisible && isRdy ? "block" : "none",
                    opacity: isVisible && isRdy ? 1 : 0,
                    transition: "opacity 0.5s ease",
                    position: isVisible ? "relative" : "absolute",
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                  onLoad={() =>
                    setImgReady((p) => ({ ...p, [s.key]: true }))
                  }
                  onError={() => {
                    // Only trigger fallback once
                    if (!imgReady[s.key]) {
                      applyCanvasFallback(s.key, idx);
                    }
                  }}
                />
              );
            })}

            <div className="stage-badge">{stage.time}</div>
          </div>

          {/* ── Text Section ── */}
          <div className="stage-text">
            <h2>{stage.title}</h2>
            <p className="stage-desc">{stage.desc}</p>

            {loadingAI && !aiInsights[stage.key] ? (
              <div className="ai-loading">🤖 AI generating tip...</div>
            ) : (
              <div className="ai-insight">
                <span className="ai-icon">🤖</span>
                <p>{aiInsights[stage.key]}</p>
              </div>
            )}

            {stage.isFinal && (
              <div className="final-badge">🎉 This is your selected home</div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <div className="preview-nav">
          <button
            className="prev-btn"
            onClick={() => goToStage(currentStage - 1)}
            disabled={currentStage === 0}
          >
            ← Previous Stage
          </button>
          <button
            className="next-btn"
            onClick={() => {
              if (currentStage < stages.length - 1) {
                goToStage(currentStage + 1);
              } else {
                // localStorage is intentionally kept here.
                // DreamHomeSuccess will read selectedModel, then clear it.
                navigate("/success");
              }
            }}
          >
            {currentStage === stages.length - 1 ? "Finish →" : "Next Stage →"}
          </button>
        </div>
      </div>
    </div>
  );
}