"use client"
import { useState, useEffect, useRef } from 'react';
import { Send, Key, Trash2, User, Bot } from 'lucide-react';

// Shared API Helper (You could move this to a utility file later)
const getApiKey = () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem("biochem_api_key") || "";
    }
    return "";
};

async function callGemini(prompt, systemInstruction = "") {
    const key = getApiKey();
    if (!key) return "⚠️ API Key missing. Please enter it above.";
    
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
    } catch (e) { 
        return "AI Tutor is currently unavailable. Please check your Key or internet connection."; 
    }
}

export default function AITutor() {
    const [key, setKey] = useState("");
    const [messages, setMessages] = useState([
        { role: 'system', text: "Hello! I am your AI Biochemistry Professor. Ask me anything about enzymes, metabolism, or molecular biology!" }
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const scrollRef = useRef(null);

    // Load Key on Mount
    useEffect(() => {
        setKey(localStorage.getItem("biochem_api_key") || "");
    }, []);

    // Auto-scroll to bottom
    useEffect(() => { 
        if(scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; 
    }, [messages]);

    const saveKey = (val) => {
        setKey(val);
        localStorage.setItem("biochem_api_key", val);
    };

    const handleSend = async () => {
        if (!input.trim() || loading) return;
        
        const userMsg = input; 
        setInput("");
        setMessages(prev => [...prev, { role: 'user', text: userMsg }]); 
        setLoading(true);
        
        const response = await callGemini(
            `Student Question: ${userMsg}`, 
            "You are an expert Biochemistry Professor. Answer accurately, concisely, and use bolding for key terms."
        );
        
        setMessages(prev => [...prev, { role: 'system', text: response }]); 
        setLoading(false);
    };

    // --- VIEW: API KEY SETUP ---
    if (!key) {
        return (
            <div className="flex flex-col h-full items-center justify-center p-8 text-center bg-slate-50">
                <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 max-w-md w-full">
                    <div className="mb-4 mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                        <Key className="w-8 h-8" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-800 mb-2">Setup AI Tutor</h2>
                    <p className="text-slate-600 mb-6 text-sm">
                        To use the AI Tutor, Deep Dive, and Lab Explanations, please enter your free Google Gemini API Key.
                    </p>
                    
                    <div className="space-y-4">
                        <input 
                            type="password" 
                            placeholder="Paste API Key starting with AIza..." 
                            className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-center font-mono text-sm"
                            onChange={(e) => saveKey(e.target.value)}
                        />
                        <a 
                            href="https://aistudio.google.com/app/apikey" 
                            target="_blank" 
                            className="block text-blue-600 text-xs hover:underline font-medium"
                        >
                            Get a free key here ↗
                        </a>
                    </div>
                </div>
            </div>
        );
    }

    // --- VIEW: CHAT INTERFACE ---
    return (
        <div className="flex flex-col h-[600px]">
            {/* Header / Config Bar */}
            <div className="bg-slate-50 p-3 border-b border-slate-200 flex justify-between items-center text-xs text-slate-500">
                <span className="flex items-center gap-1">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                    API Key Active
                </span>
                <button 
                    onClick={() => {localStorage.removeItem("biochem_api_key"); setKey("");}} 
                    className="text-red-500 hover:text-red-700 hover:underline flex items-center gap-1"
                >
                    <Trash2 className="w-3 h-3" /> Reset Key
                </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50" ref={scrollRef}>
                {messages.map((m, i) => (
                    <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`flex gap-3 max-w-[85%] ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                            
                            {/* Avatar */}
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${m.role === 'user' ? 'bg-blue-600' : 'bg-green-600'} text-white`}>
                                {m.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                            </div>

                            {/* Bubble */}
                            <div className={`p-4 rounded-2xl shadow-sm text-sm whitespace-pre-wrap leading-relaxed ${
                                m.role === 'user' 
                                ? 'bg-white border border-slate-200 text-slate-800 rounded-tr-none' 
                                : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'
                            }`}>
                                {m.text}
                            </div>
                        </div>
                    </div>
                ))}
                
                {loading && (
                    <div className="flex justify-start ml-11">
                        <div className="bg-slate-200 text-slate-500 text-xs py-2 px-4 rounded-full animate-pulse">
                            Thinking...
                        </div>
                    </div>
                )}
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-slate-200">
                <div className="flex gap-2">
                    <input 
                        type="text" 
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Ask a question..."
                        className="flex-1 border border-slate-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    />
                    <button 
                        onClick={handleSend} 
                        disabled={loading} 
                        className="bg-[#003366] text-white px-6 py-2 rounded-lg font-bold hover:bg-[#002244] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        <Send className="w-4 h-4" /> Send
                    </button>
                </div>
            </div>
        </div>
    );
}