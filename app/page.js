"use client";
import { useState, useRef, useEffect } from "react";

export default function Home() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [activeSample, setActiveSample] = useState(null);
  const terminalEndRef = useRef(null);
  const formRef = useRef(null);

  // --- Typewriter / Hero States ---
  const [step, setStep] = useState(0);
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [line3, setLine3] = useState("");
  const [line4, setLine4] = useState("");
  const [showHeroContent, setShowHeroContent] = useState(false);

  // --- Form & Interaction States ---
  const [showInteractiveForm, setShowInteractiveForm] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    category: "",
    projectType: "",
    description: "",
  });

  const sampleProjects = [
    {
      title: "AI Resume Analyzer",
      score: "8/10",
      feedback: "Unique take on placement prep; focus on ATS parsing.",
      category: "AI/ML",
      status: "border-green-500/50",
      fullAnalysis: "Technical Difficulty: Moderate-High\nRecruiter Appeal: High\nInnovation: 7/10\nVerdict: This will actually get you an interview if you host it properly."
    },
    {
      title: "Campus Food Delivery",
      score: "5/10",
      feedback: "Too saturated, needs a hyper-local niche angle.",
      category: "Mobile App",
      status: "border-yellow-500/50",
      fullAnalysis: "Technical Difficulty: Low\nRecruiter Appeal: Moderate\nInnovation: 3/10\nVerdict: Don't make another Swiggy clone. Add a 'Delivery to Library Desk' feature."
    },
    {
      title: "Blockchain Voting",
      score: "4/10",
      feedback: "Overcomplicated for portfolio; UX friction is high.",
      category: "Web3",
      status: "border-red-500/50",
      fullAnalysis: "Technical Difficulty: High\nRecruiter Appeal: Low\nInnovation: 5/10\nVerdict: Overkill. Use Blockchain only if decentralization is actually required."
    }
  ];

  // 1. Initial Typewriter Sequence
  useEffect(() => {
    const sequence = async () => {
      await typeText("validate-project --college", setLine1, 50);
      setStep(1);
      await new Promise(r => setTimeout(r, 600));
      await typeText("> Checking recruiter signal...", setLine2, 30);
      setStep(2);
      await new Promise(r => setTimeout(r, 400));
      await typeText("> Analyzing idea originality...", setLine3, 30);
      setStep(3);
      await new Promise(r => setTimeout(r, 400));
      await typeText("> Estimating real-world impact...", setLine4, 30);
      setStep(4);
      setShowHeroContent(true);
    };
    sequence();
  }, []);

  // 2. Cooldown Timer Logic
  useEffect(() => {
    if (cooldown > 0) {
      const timer = setInterval(() => setCooldown((prev) => prev - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [cooldown]);

  const typeText = (text, setter, speed) => {
    return new Promise((resolve) => {
      let i = 0;
      const interval = setInterval(() => {
        setter(text.substring(0, i + 1));
        i++;
        if (i === text.length) {
          clearInterval(interval);
          resolve();
        }
      }, speed);
    });
  };

  const scrollToForm = () => {
    setShowInteractiveForm(true);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  };

  const downloadLog = () => {
    const logContent = `--- IDEA VALIDATOR LOG ---\nProject: ${formData.title}\nAnalysis: ${JSON.stringify(result, null, 2)}`;
    const blob = new Blob([logContent], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${formData.title || "analysis"}.log`;
    link.click();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cooldown > 0) return;
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      
      if (res.status === 429) {
        setCooldown(data.cooldown || 30);
      } else {
        setResult(data);
        setTimeout(() => terminalEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
      }
    } catch (err) {
      setResult({ error: "System Uplink Failure" });
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#0d1117] text-gray-300 font-mono selection:bg-cyan-500/30">
      
      {/* HERO SECTION */}
      <section className="flex flex-col items-center justify-center min-h-screen px-4 border-b border-gray-800">
        <div className="w-full max-w-3xl">
          <div className="bg-[#161b22] border border-gray-700 rounded-t-lg p-3 flex items-center gap-2">
            <div className="flex gap-1.5"><div className="w-3 h-3 rounded-full bg-[#ff5f56]"></div><div className="w-3 h-3 rounded-full bg-[#ffbd2e]"></div><div className="w-3 h-3 rounded-full bg-[#27c93f]"></div></div>
            <span className="text-xs text-gray-500 ml-4 uppercase">boot --sequence</span>
          </div>
          <div className="bg-[#0d1117] border-x border-b border-gray-700 p-6 shadow-2xl min-h-[400px]">
            <p className="flex gap-2"><span className="text-green-400">$</span><span>{line1}{step === 0 && <span className="w-2 h-5 bg-white animate-pulse inline-block"></span>}</span></p>
            {step >= 1 && <p className="text-cyan-400 opacity-90 mt-1">{line2}</p>}
            {step >= 2 && <p className="text-cyan-400 opacity-90 mt-1">{line3}</p>}
            {step >= 3 && <p className="text-cyan-400 opacity-90 mt-1">{line4}</p>}
            {showHeroContent && (
              <div className="mt-8 animate-in fade-in duration-1000">
                <h1 className="text-3xl font-bold text-white mb-4">Will your college project impress recruiters?</h1>
                <button onClick={scrollToForm} className="px-6 py-4 bg-white/5 border border-cyan-500/30 hover:border-cyan-400 transition-all rounded text-white font-bold tracking-widest uppercase text-xs font-mono">
                  $ validate-my-idea --interactive
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* INTERACTIVE FORM SECTION */}
      {showInteractiveForm && (
        <section ref={formRef} className="py-24 px-4 bg-[#0d1117] border-b border-gray-800">
          <div className="max-w-2xl mx-auto border border-gray-800 rounded-lg bg-[#161b22] shadow-2xl">
            <div className="bg-[#1c2128] px-6 py-3 border-b border-gray-800 flex justify-between uppercase text-[10px] font-bold">
              <span>input_stream: shrey@validator</span>
              <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse"></div>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="space-y-1">
                <label className="text-blue-400 text-[10px] tracking-widest uppercase">--project-title</label>
                <input name="title" className="w-full bg-transparent border-b border-gray-700 focus:border-cyan-500 outline-none p-2 text-white" placeholder="Project Title" onChange={(e) => setFormData({...formData, title: e.target.value})} required />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-blue-400 text-[10px] tracking-widest uppercase">--category</label>
                  <select name="category" className="w-full bg-[#0d1117] border-b border-gray-700 focus:border-cyan-500 outline-none p-2 text-white" onChange={(e) => setFormData({...formData, category: e.target.value})} required>
                    <option value="">Select...</option>
                    <option value="AI/ML">AI/ML</option>
                    <option value="Web App">Web App</option>
                    <option value="Blockchain">Blockchain</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-blue-400 text-[10px] tracking-widest uppercase">--type</label>
                  <select name="projectType" className="w-full bg-[#0d1117] border-b border-gray-700 focus:border-cyan-500 outline-none p-2 text-white" onChange={(e) => setFormData({...formData, projectType: e.target.value})} required>
                    <option value="">Select...</option>
                    <option value="Final Year">Final Year</option>
                    <option value="Mini Project">Mini Project</option>
                    <option value="Hackathon">Hackathon</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between">
                   <label className="text-blue-400 text-[10px] tracking-widest uppercase">--description</label>
                   <span className={`text-[10px] ${formData.description.length < 100 ? 'text-red-500' : 'text-green-500'}`}>{formData.description.length}/500</span>
                </div>
                <textarea name="description" className="w-full bg-transparent border border-gray-800 rounded p-3 h-32 focus:border-cyan-500 outline-none" placeholder="Describe your project (min 100 chars)..." onChange={(e) => setFormData({...formData, description: e.target.value})} required />
              </div>

              <button disabled={loading || cooldown > 0} className="w-full py-4 border border-cyan-500 text-cyan-500 font-bold hover:bg-cyan-500/10 transition-all disabled:opacity-30">
                {loading ? ">>> ANALYZING..." : cooldown > 0 ? `COOLDOWN: ${cooldown}s` : ">>> RUN_VALIDATION"}
              </button>

              {result && (
                <div className="mt-8 border-t border-gray-800 pt-6 animate-in fade-in duration-500">
                   <div className="flex justify-between items-center mb-4">
                      <span className="text-xs text-yellow-500 uppercase tracking-widest">[ STDOUT / ANALYSIS ]</span>
                      <button type="button" onClick={downloadLog} className="text-[10px] text-gray-500 border border-gray-700 px-2 py-1 rounded hover:bg-gray-800 hover:text-white">SAVE_OUTPUT.LOG</button>
                    </div>
                  <div className="bg-black/40 p-4 border border-gray-700 text-xs text-green-400 whitespace-pre-wrap leading-relaxed">{JSON.stringify(result, null, 2)}</div>
                </div>
              )}
            </form>
          </div>
          <div ref={terminalEndRef} />
        </section>
      )}

      {/* SAMPLE VALIDATIONS SECTION */}
      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-white mb-8 tracking-tighter">[ cdc ./recent-results ]</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {sampleProjects.map((card, idx) => (
              <div key={idx} onClick={() => setActiveSample(card)} className={`group cursor-pointer bg-[#161b22] border ${card.status} p-6 rounded-xl hover:scale-[1.03] transition-all`}>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-[10px] text-gray-500 tracking-widest">ID: 00${idx}</span>
                  <span className={`text-xs font-black border ${card.status} px-2 py-1`}>{card.score}</span>
                </div>
                <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors">{card.title}</h3>
                <p className="text-sm text-gray-400 mt-2 italic">"{card.feedback}"</p>
                <div className="mt-6 flex justify-between items-center">
                  <span className="text-[10px] bg-gray-800 px-2 py-1 rounded text-gray-400 uppercase tracking-widest font-bold">{card.category}</span>
                  <span className="text-cyan-500 text-[10px] font-bold">CLICK_TO_LOAD →</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MODAL SYSTEM */}
      {activeSample && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-[#161b22] border border-gray-700 w-full max-w-lg rounded-lg shadow-2xl overflow-hidden">
            <div className="bg-[#1c2128] p-4 flex justify-between items-center border-b border-gray-700">
              <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">Analysis_Log: {activeSample.title}</span>
              <button onClick={() => setActiveSample(null)} className="text-gray-500 hover:text-white text-xl">&times;</button>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-black/50 p-4 rounded border border-gray-800 text-sm leading-relaxed text-gray-300 whitespace-pre-wrap italic">
                {activeSample.fullAnalysis}
              </div>
              <button onClick={() => setActiveSample(null)} className="w-full py-2 bg-gray-800 text-white text-xs uppercase tracking-widest hover:bg-gray-700">Close_Log</button>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
      `}</style>
    </div>
  );
}