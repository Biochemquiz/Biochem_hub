"use client"
import { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, ArrowRight, RefreshCcw, Sparkles } from 'lucide-react';

// --- API Key Logic for Client Side ---
// In a real app, you might use an environment variable or a backend proxy.
// For this decentralized model, we stick to the user-provided key pattern or a hardcoded free key if safe.
const getApiKey = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem("biochem_api_key") || "";
  }
  return "";
};

async function callGemini(prompt, systemInstruction = "") {
    const key = getApiKey();
    if (!key) return "⚠️ API Key missing. Please go to the 'AI Tutor' tab to enter your key.";

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${key}`;
    try {
        const response = await fetch(url, { 
            method: 'POST', 
            headers: { 'Content-Type': 'application/json' }, 
            body: JSON.stringify({ 
                contents: [{ parts: [{ text: prompt }] }], 
                systemInstruction: { parts: [{ text: systemInstruction }] } 
            }) 
        });
        if (!response.ok) throw new Error(`HTTP error!`);
        const data = await response.json();
        return data.candidates?.[0]?.content?.parts?.[0]?.text || "No response generated.";
    } catch (e) { return "AI Tutor is currently unavailable."; }
}

export default function MCQClient({ initialQuestions, topicId }) {
  const [questions, setQuestions] = useState([]);
  const [page, setPage] = useState(1);
  const QUESTIONS_PER_PAGE = 15;

  // Shuffle on mount or when topic changes
  useEffect(() => {
    if (!initialQuestions) return;
    
    // Create a copy to shuffle
    let shuffled = [...initialQuestions];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setQuestions(shuffled);
    setPage(1);
  }, [initialQuestions, topicId]);

  const displayedQuestions = useMemo(() => {
    const start = (page - 1) * QUESTIONS_PER_PAGE;
    return questions.slice(start, start + QUESTIONS_PER_PAGE);
  }, [questions, page]);

  const totalPages = Math.ceil(questions.length / QUESTIONS_PER_PAGE);

  return (
    <div className="animate-in fade-in duration-500">
      {/* Header */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 mb-6 flex justify-between items-center">
        <div>
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-1 block">Module</span>
          <h2 className="text-2xl font-bold serif text-slate-900 capitalize">
            {topicId === 'enz' ? 'Enzymology' : topicId}
          </h2>
        </div>
        <div className="text-right">
          <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded text-sm font-mono border border-slate-200 block mb-1">
            {questions.length} Qs
          </span>
          <span className="text-xs text-slate-400 flex items-center justify-end gap-1">
            <RefreshCcw className="w-3 h-3" /> Randomized
          </span>
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-6 pb-20">
        {displayedQuestions.map((q, idx) => (
          <MCQCard key={idx} q={q} idx={(page - 1) * QUESTIONS_PER_PAGE + idx + 1} />
        ))}
        
        {questions.length === 0 && (
           <div className="p-12 text-center text-slate-400 italic bg-white border border-dashed rounded-lg">
             No questions loaded for this topic yet. Check the sheet link.
           </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 mt-8 pt-8 border-t border-slate-200">
          <button 
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 bg-white border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-50 flex items-center gap-2 font-bold text-slate-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Prev
          </button>
          <span className="font-mono text-sm text-slate-500">Page {page} of {totalPages}</span>
          <button 
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 bg-[#003366] text-white rounded hover:bg-[#002244] disabled:opacity-50 flex items-center gap-2 font-bold shadow-sm transition-colors"
          >
            Next <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

function MCQCard({ q, idx }) {
  const [selected, setSelected] = useState(null);
  const [showExpl, setShowExpl] = useState(false);
  
  // AI States
  const [aiExpl, setAiExpl] = useState(null);
  const [generatedQ, setGeneratedQ] = useState(null);
  const [clinical, setClinical] = useState(null);
  
  // Loading States
  const [loadingAi, setLoadingAi] = useState(false);
  const [loadingGen, setLoadingGen] = useState(false);
  const [loadingClin, setLoadingClin] = useState(false);

  const askAI = async () => {
    if (loadingAi) return;
    setLoadingAi(true);
    const ans = await callGemini(`Explain this biochemistry question: "${q.Question}". The correct answer is "${q.CorrectAnswer}". Explain why this is correct and why the distractors are wrong. Be concise.`, "You are a biochemistry professor.");
    setAiExpl(ans);
    setLoadingAi(false);
  };

  const generateSimilar = async () => {
    if (loadingGen) return;
    setLoadingGen(true);
    const prompt = `Generate a NEW multiple-choice question similar to this one: '${q.Question}'. Include 4 options and the correct answer. Format the response exactly like this:\nQuestion: [Question Text]\nA) [Option 1]\nB) [Option 2]\nC) [Option 3]\nD) [Option 4]\nCorrect: [Correct Option Letter]\nExplanation: [Brief Explanation]`;
    const ans = await callGemini(prompt, "You are a biochemistry professor creating exam questions.");
    setGeneratedQ(ans);
    setLoadingGen(false);
  };

  const getClinicalLink = async () => {
    if (loadingClin) return;
    setLoadingClin(true);
    const prompt = `Connect this biochemistry concept to a real clinical scenario or disease state: "${q.Question}". Correct Answer: "${q.CorrectAnswer}". Keep it short, relevant to medical practice (USMLE style).`;
    const res = await callGemini(prompt, "You are a medical doctor teaching biochemistry.");
    setClinical(res);
    setLoadingClin(false);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
      <div className="flex gap-3 mb-4">
        <span className="font-bold text-blue-600 font-mono text-sm mt-1">#{idx}</span>
        <p className="font-medium text-lg text-slate-800">{q.Question}</p>
      </div>
      
      <div className="space-y-2 pl-8">
        {[q.Option1, q.Option2, q.Option3, q.Option4].filter(Boolean).map((opt, i) => {
          let style = "w-full text-left p-3 rounded-lg border text-sm transition-all duration-200 ";
          if (selected) {
            if (opt === q.CorrectAnswer) style += "bg-green-50 border-green-500 text-green-800 font-bold shadow-sm";
            else if (opt === selected) style += "bg-red-50 border-red-400 text-red-800";
            else style += "border-slate-100 text-slate-400 opacity-60";
          } else {
            style += "border-slate-200 text-slate-600 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-800";
          }
          
          return (
            <button 
              key={i} 
              onClick={() => { setSelected(opt); setShowExpl(true); }}
              disabled={!!selected}
              className={style}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {showExpl && (
        <div className="mt-4 ml-8 p-5 bg-blue-50 text-blue-900 text-sm rounded-lg border border-blue-100 animate-in fade-in slide-in-from-top-2">
          <strong className="block mb-2 text-blue-800 uppercase text-xs tracking-wider">Standard Explanation</strong>
          {q.Explanation}

          {/* AI Action Buttons */}
          <div className="mt-4 pt-3 border-t border-blue-200 flex flex-wrap gap-2">
            
            {/* 1. Deep Dive */}
            <button onClick={askAI} disabled={loadingAi || aiExpl} className="text-xs font-bold uppercase text-white bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded transition-colors flex items-center gap-2 disabled:opacity-50">
               {loadingAi ? 'Thinking...' : <><Sparkles className="w-3 h-3" /> AI Deep Dive</>}
            </button>

            {/* 2. Generate Similar */}
            <button onClick={generateSimilar} disabled={loadingGen || generatedQ} className="text-xs font-bold uppercase text-blue-700 bg-blue-100 hover:bg-blue-200 px-3 py-1.5 rounded transition-colors disabled:opacity-50">
                {loadingGen ? 'Generating...' : 'Generate Similar Q'}
            </button>

            {/* 3. Clinical Context */}
            <button onClick={getClinicalLink} disabled={loadingClin || clinical} className="text-xs font-bold uppercase text-red-700 bg-red-100 hover:bg-red-200 px-3 py-1.5 rounded transition-colors disabled:opacity-50">
                {loadingClin ? 'Loading...' : '🏥 Clinical Context'}
            </button>
          </div>

          {/* AI Responses Display Areas */}
          {aiExpl && (
            <div className="mt-3 text-slate-700 bg-white p-4 rounded border border-blue-100 shadow-sm whitespace-pre-wrap">
                <div className="text-xs font-bold text-indigo-600 uppercase mb-2">✨ AI Analysis</div>
                {aiExpl}
            </div>
          )}

          {generatedQ && (
            <div className="mt-3 bg-green-50 p-4 rounded border border-green-200 text-slate-800 text-sm whitespace-pre-wrap">
                <strong className="text-green-800 block mb-2 uppercase text-xs tracking-wider">New Practice Question</strong>
                {generatedQ}
            </div>
          )}

          {clinical && (
            <div className="mt-3 bg-red-50 p-4 rounded border border-red-200 text-slate-800 text-sm">
                <strong className="text-red-800 block mb-2 uppercase text-xs tracking-wider">🏥 Clinical Relevance</strong>
                {clinical}
            </div>
          )}
        </div>
      )}
    </div>
  );
}