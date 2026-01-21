"use client"
import { useState, useEffect, useRef } from 'react';
import { Chart } from 'chart.js/auto'; // Import Chart.js
import { Sparkles, HelpCircle } from 'lucide-react'; // Icons

// --- API Key Logic (Reused) ---
// Gets key from local storage for client-side API calls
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
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], systemInstruction: { parts: [{ text: systemInstruction }] } }) 
        });
        if (!response.ok) throw new Error(`HTTP error!`);
        const data = await response.json();
        return data.candidates?.[0]?.content?.parts?.[0]?.text || "No response generated.";
    } catch (e) { return "AI Tutor is currently unavailable."; }
}

export default function ToolsPanel() {
    const [cat, setCat] = useState('core');
    const [inputs, setInputs] = useState({});
    const [res, setRes] = useState(null);
    const [aiExplanation, setAiExplanation] = useState(null);
    const [loadingAi, setLoadingAi] = useState(false);
    const [isClient, setIsClient] = useState(false); // State to track client-side rendering
    
    // Refs for Chart.js
    const chartRef = useRef(null);
    const chartInstance = useRef(null);

    // Set isClient to true after component mounts
    useEffect(() => {
        setIsClient(true);
    }, []);

    const handleInput = (key, val) => setInputs(prev => ({...prev, [key]: val}));

    // Reset state on category change
    useEffect(() => { 
        setAiExplanation(null); 
        setRes(null); 
        setInputs({}); 
        setLoadingAi(false);
    }, [cat]);

    // --- Charting Effect for Calibration Curve ---
    useEffect(() => {
        // Only run chart logic on client side
        if (!isClient) return;

        if (cat === 'calib' && res && res.chartData && chartRef.current) {
            // Destroy old chart instance if exists
            if (chartInstance.current) {
                chartInstance.current.destroy();
            }
            
            const ctx = chartRef.current.getContext('2d');
            
            // Sort data for line drawing to ensure correct plotting
            const lineData = [...res.chartData.line].sort((a, b) => a.x - b.x);

            chartInstance.current = new Chart(ctx, {
                type: 'scatter',
                data: {
                    datasets: [
                        {
                            label: 'Standard Points',
                            data: res.chartData.points,
                            backgroundColor: 'rgba(37, 99, 235, 1)',
                            pointRadius: 6,
                            pointHoverRadius: 8
                        },
                        {
                            label: 'Regression Line',
                            data: lineData,
                            type: 'line',
                            borderColor: 'rgba(220, 38, 38, 0.8)',
                            borderWidth: 2,
                            pointRadius: 0,
                            fill: false,
                            tension: 0 // Straight line
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        x: { 
                            type: 'linear', 
                            position: 'bottom', 
                            title: {display: true, text: 'Concentration (X)', font: {weight: 'bold'}} 
                        },
                        y: { 
                            title: {display: true, text: 'Signal / Absorbance (Y)', font: {weight: 'bold'}} 
                        }
                    },
                    plugins: {
                        legend: { position: 'top' },
                        tooltip: { mode: 'index', intersect: false }
                    }
                }
            });
        }
        
        // Cleanup function on unmount or update
        return () => { 
            if (chartInstance.current) {
                chartInstance.current.destroy();
            } 
        };
    }, [res, cat, isClient]);

    // --- Calculation Logic ---
    const handleCalc = (type) => {
        try {
            let result = null;
            if(type === 'core_sci') {
                const base = parseFloat(inputs.base); const exp = parseFloat(inputs.exp);
                if (isNaN(base) || isNaN(exp)) throw new Error("Invalid input");
                result = `${base} × 10^${exp} = ${(base * Math.pow(10, exp)).toExponential(3)}`;
            }
            else if(type === 'dil') {
                const c1 = parseFloat(inputs.c1); const v1 = parseFloat(inputs.v1); const c2 = parseFloat(inputs.c2);
                if(c2 === 0) throw new Error("Target Conc (C2) cannot be zero");
                if (isNaN(c1) || isNaN(v1) || isNaN(c2)) throw new Error("Invalid input");
                const v2 = (c1 * v1) / c2;
                const solvent = v2 - v1;
                result = `Total Vol (V2) = ${v2.toFixed(2)} units (Add ${solvent.toFixed(2)} units of solvent)`;
            }
            else if(type === 'ph') {
                const h = parseFloat(inputs.h);
                if(h <= 0) throw new Error("[H+] must be > 0");
                if (isNaN(h)) throw new Error("Invalid input");
                result = `pH = ${(-Math.log10(h)).toFixed(2)}`;
            }
            else if(type === 'beer') {
                const a = parseFloat(inputs.a); const e = parseFloat(inputs.e); const l = parseFloat(inputs.l || 1);
                if(e === 0 || l === 0) throw new Error("Coeff/Path cannot be zero");
                if (isNaN(a) || isNaN(e) || isNaN(l)) throw new Error("Invalid input");
                result = `Concentration = ${(a / (e * l)).toFixed(6)} M`;
            }
            else if(type === 'enz_rate') {
                const da = parseFloat(inputs.da); const dt = parseFloat(inputs.dt);
                if(dt === 0) throw new Error("Time cannot be zero");
                if (isNaN(da) || isNaN(dt)) throw new Error("Invalid input");
                result = `Rate = ${(da/dt).toFixed(4)} Abs/min`;
            }
            else if(type === 'stat') {
                const arr = inputs.data.split(',').map(n => parseFloat(n.trim())).filter(n => !isNaN(n));
                if(arr.length === 0) throw new Error("No valid numbers provided");
                const mean = arr.reduce((a,b)=>a+b,0)/arr.length;
                const variance = arr.map(x => Math.pow(x-mean,2)).reduce((a,b)=>a+b)/arr.length;
                const sd = Math.sqrt(variance);
                const cv = (sd / mean) * 100;
                result = `Mean: ${mean.toFixed(2)} | SD: ${sd.toFixed(2)} | CV: ${cv.toFixed(1)}%`;
            }
            else if(type === 'mol') {
                const mass = parseFloat(inputs.mass); const mw = parseFloat(inputs.mw);
                if(mw === 0) throw new Error("MW cannot be zero");
                if (isNaN(mass) || isNaN(mw)) throw new Error("Invalid input");
                const moles = mass/mw;
                result = `Moles = ${moles.toFixed(4)} mol (${(moles*1000).toFixed(2)} mmol)`;
            }
            else if(type === 'unit') {
                const v = parseFloat(inputs.val);
                if (isNaN(v)) throw new Error("Invalid value");
                if(inputs.utype === 'uM_mM') result = `${v} µM = ${v/1000} mM`;
                else if(inputs.utype === 'mM_uM') result = `${v} mM = ${v*1000} µM`;
                else if(inputs.utype === 'mg_ug') result = `${v} mg = ${v*1000} µg`;
                else result = "Select valid conversion";
            }
            else if(type === 'calib_calc') {
                const x = inputs.calX.split(',').map(n => parseFloat(n.trim()));
                const y = inputs.calY.split(',').map(n => parseFloat(n.trim()));
                if(x.length !== y.length || x.length < 2) throw new Error("X and Y must have same length (min 2 points)");
                
                // Linear Regression Logic
                const n = x.length;
                const sumX = x.reduce((a,b)=>a+b,0);
                const sumY = y.reduce((a,b)=>a+b,0);
                const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
                const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);
                
                const slope = (n*sumXY - sumX*sumY) / (n*sumX2 - sumX*sumX);
                const intercept = (sumY - slope*sumX) / n;
                
                // R2 Calculation
                const meanY = sumY/n;
                const ssTot = y.reduce((sum, yi) => sum + Math.pow(yi - meanY, 2), 0);
                const ssRes = y.reduce((sum, yi, i) => sum + Math.pow(yi - (slope*x[i] + intercept), 2), 0);
                const r2 = 1 - (ssRes/ssTot);

                // Prepare chart data
                const minX = Math.min(...x);
                const maxX = Math.max(...x);
                const linePoints = [
                    {x: minX, y: slope*minX + intercept}, 
                    {x: maxX, y: slope*maxX + intercept}
                ];
                const scatterPoints = x.map((xi, i) => ({x: xi, y: y[i]}));

                result = {
                    text: `Equation: y = ${slope.toFixed(4)}x + ${intercept.toFixed(4)} | R² = ${r2.toFixed(4)}`,
                    chartData: { points: scatterPoints, line: linePoints }
                };
            }
            else if(type === 'check_plausible') {
                const val = parseFloat(inputs.checkVal);
                const pType = inputs.checkType;
                if(isNaN(val)) throw new Error("Invalid value");
                
                let verdict = "Unknown parameter.";
                let color = "text-slate-700";
                
                if(pType === 'ph') {
                    if (val < 0 || val > 14) { verdict = "⚠️ Suspicious: pH is typically 0-14 in biological systems. Concentrated acids/bases can exceed this."; color = "text-red-600"; }
                    else if (val >= 7.35 && val <= 7.45) { verdict = "✅ Physiological: Within normal human blood pH range."; color = "text-green-700"; }
                    else { verdict = "ℹ️ Standard: Valid pH value."; color = "text-blue-700"; }
                }
                if(pType === 'temp') {
                    if (val > 100) { verdict = "⚠️ Warning: Water boils at 100°C. Most enzymes denature > 60°C."; color = "text-orange-600"; }
                    else if (val === 37) { verdict = "✅ Physiological: Human body temperature."; color = "text-green-700"; }
                    else { verdict = "ℹ️ Standard: Valid lab temp."; color = "text-blue-700"; }
                }
                if(pType === 'conc') {
                    if (val > 55) { verdict = "⚠️ Impossible: Pure water is ~55.5M. Higher molarity is chemically unlikely."; color = "text-red-600"; }
                    else if (val > 10) { verdict = "⚠️ Unusual: >10M is very concentrated (viscous/dangerous)."; color = "text-orange-600"; }
                    else { verdict = "✅ Standard: Valid concentration."; color = "text-green-700"; }
                }
                
                result = { text: verdict, colorClass: color, isCheck: true };
            }

            setRes(result);
        } catch(e) { 
            setRes("Error: " + e.message); 
        }
    };

    const handleExplainTheory = async (toolName) => {
        if(loadingAi) return;
        setLoadingAi(true);
        setAiExplanation("Thinking...");
        const prompt = `Explain the biochemical theory, formula, and typical lab application of: ${toolName}. Be concise, practical, and helpful for a student. Include potential pitfalls.`;
        const res = await callGemini(prompt, "You are a senior lab technician teaching a student.");
        setAiExplanation(res);
        setLoadingAi(false);
    }

    // Categories List
    const cats = [
        {id:'core', l:'1. Core Math'}, 
        {id:'dil', l:'2. Dilution'}, 
        {id:'ph', l:'3. pH/Buffer'},
        {id:'prot', l:'4. Protein Quant'}, 
        {id:'enz', l:'5. Enzyme Kinetics'}, 
        {id:'stat', l:'6. Statistics'},
        {id:'mol', l:'7. Molecular Prop'}, 
        {id:'calib', l:'8. Calibration'}, 
        {id:'unit', l:'9. Unit Conv'},
        {id:'check', l:'10. Sanity Checks'}
    ];

    const renderToolContent = () => {
        let content = null;
        let toolName = "";

        // Common input styles for better visibility
        const inputClass = "tool-input w-full border-2 border-slate-300 bg-slate-50 rounded-md p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none text-slate-900 font-medium placeholder-slate-400 shadow-sm";
        const labelClass = "tool-label block text-sm font-bold text-slate-700 mb-1.5";

        // --- 1. CORE MATH ---
        if (cat === 'core') {
            toolName = "Scientific Notation & Basics";
            content = <div className="space-y-4">
                <div>
                    <label className={labelClass}>Base Number</label>
                    <input type="number" className={inputClass} placeholder="e.g. 6.02" onChange={e=>handleInput('base', e.target.value)}/>
                </div>
                <div>
                    <label className={labelClass}>Exponent</label>
                    <input type="number" className={inputClass} placeholder="e.g. 23" onChange={e=>handleInput('exp', e.target.value)}/>
                </div>
                <button className="tool-btn" onClick={()=>handleCalc('core_sci')}>Calculate</button>
            </div>;
        } 
        // --- 2. DILUTION ---
        else if (cat === 'dil') {
            toolName = "Dilution Formula (C1V1 = C2V2)";
            content = <div className="space-y-4">
                <div><label className={labelClass}>Stock Concentration (C1)</label><input type="number" className={inputClass} onChange={e=>handleInput('c1', e.target.value)}/></div>
                <div><label className={labelClass}>Volume Used (V1)</label><input type="number" className={inputClass} onChange={e=>handleInput('v1', e.target.value)}/></div>
                <div><label className={labelClass}>Target Concentration (C2)</label><input type="number" className={inputClass} onChange={e=>handleInput('c2', e.target.value)}/></div>
                <button className="tool-btn" onClick={()=>handleCalc('dil')}>Calculate Final Vol (V2)</button>
            </div>;
        } 
        // --- 3. pH ---
        else if (cat === 'ph') {
            toolName = "pH Calculation";
            content = <div className="space-y-4">
                <div><label className={labelClass}>[H+] Concentration (M)</label><input type="number" step="any" className={inputClass} onChange={e=>handleInput('h', e.target.value)}/></div>
                <button className="tool-btn" onClick={()=>handleCalc('ph')}>Calculate pH</button>
            </div>;
        } 
        // --- 4. PROTEIN ---
        else if (cat === 'prot') {
            toolName = "Beer-Lambert Law (A = εcl)";
            content = <div className="space-y-4">
                <div><label className={labelClass}>Absorbance (A)</label><input type="number" className={inputClass} onChange={e=>handleInput('a', e.target.value)}/></div>
                <div><label className={labelClass}>Extinction Coeff (ε)</label><input type="number" className={inputClass} onChange={e=>handleInput('e', e.target.value)}/></div>
                <div><label className={labelClass}>Path Length (l) cm</label><input type="number" className={inputClass} defaultValue="1" onChange={e=>handleInput('l', e.target.value)}/></div>
                <button className="tool-btn" onClick={()=>handleCalc('beer')}>Calculate Concentration</button>
            </div>;
        } 
        // --- 5. ENZYME ---
        else if (cat === 'enz') {
            toolName = "Enzyme Reaction Rate";
            content = <div className="space-y-4">
                <div><label className={labelClass}>Change in Absorbance (ΔA)</label><input type="number" className={inputClass} onChange={e=>handleInput('da', e.target.value)}/></div>
                <div><label className={labelClass}>Time Interval (Δt) min</label><input type="number" className={inputClass} onChange={e=>handleInput('dt', e.target.value)}/></div>
                <button className="tool-btn" onClick={()=>handleCalc('enz_rate')}>Calculate Rate</button>
            </div>;
        } 
        // --- 6. STATS ---
        else if (cat === 'stat') {
            toolName = "Basic Statistics (Mean, SD)";
            content = <div className="space-y-4">
                <div><label className={labelClass}>Data Set (comma separated)</label><input type="text" className={inputClass} placeholder="1.2, 1.5, 1.3" onChange={e=>handleInput('data', e.target.value)}/></div>
                <button className="tool-btn" onClick={()=>handleCalc('stat')}>Calculate Mean & SD</button>
            </div>;
        } 
        // --- 7. MOLECULAR ---
        else if (cat === 'mol') {
            toolName = "Molecular Weight Calculation";
            content = <div className="space-y-4">
                <div><label className={labelClass}>Mass (g)</label><input type="number" className={inputClass} onChange={e=>handleInput('mass', e.target.value)}/></div>
                <div><label className={labelClass}>Molecular Weight (g/mol)</label><input type="number" className={inputClass} onChange={e=>handleInput('mw', e.target.value)}/></div>
                <button className="tool-btn" onClick={()=>handleCalc('mol')}>Calculate Moles</button>
            </div>;
        } 
        // --- 8. CALIBRATION ---
        else if (cat === 'calib') {
            toolName = "Standard Curve Linear Regression";
            content = <div className="space-y-4">
                <div><label className={labelClass}>X Values (Conc) - Comma Separated</label><input type="text" className={inputClass} placeholder="0, 10, 20, 30" onChange={e=>handleInput('calX', e.target.value)}/></div>
                <div><label className={labelClass}>Y Values (Abs) - Comma Separated</label><input type="text" className={inputClass} placeholder="0.05, 0.15, 0.25, 0.35" onChange={e=>handleInput('calY', e.target.value)}/></div>
                <button className="tool-btn" onClick={()=>handleCalc('calib_calc')}>Plot & Calculate</button>
            </div>;
        } 
        // --- 9. UNITS ---
        else if (cat === 'unit') {
            toolName = "Unit Conversion";
            content = <div className="space-y-4">
                <div><label className={labelClass}>Value</label><input type="number" className={inputClass} onChange={e=>handleInput('val', e.target.value)}/></div>
                <div><label className={labelClass}>Conversion</label>
                    <select className={inputClass} onChange={e=>handleInput('utype', e.target.value)}>
                        <option value="uM_mM">µM &rarr; mM</option>
                        <option value="mM_uM">mM &rarr; µM</option>
                        <option value="mg_ug">mg &rarr; µg</option>
                    </select>
                </div>
                <button className="tool-btn" onClick={()=>handleCalc('unit')}>Convert</button>
            </div>;
        } 
        // --- 10. SANITY ---
        else if (cat === 'check') {
            toolName = "Biological Validity Checks";
            content = <div className="space-y-4">
                <div><label className={labelClass}>Value to Check</label><input type="number" className={inputClass} onChange={e=>handleInput('checkVal', e.target.value)}/></div>
                <div><label className={labelClass}>Type</label>
                    <select className={inputClass} onChange={e=>handleInput('checkType', e.target.value)}>
                        <option value="ph">pH</option>
                        <option value="temp">Temperature (°C)</option>
                        <option value="conc">Concentration (M)</option>
                    </select>
                </div>
                <button className="tool-btn" onClick={()=>handleCalc('check_plausible')}>Validate</button>
            </div>;
        }

        return (
            <div className="tool-card animate-in fade-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-100">
                    <h3 className="text-xl font-bold text-slate-800">{toolName}</h3>
                    <button 
                        onClick={() => handleExplainTheory(toolName)} 
                        disabled={loadingAi}
                        className="text-xs font-bold uppercase text-purple-600 bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-full transition-colors flex items-center gap-2 border border-purple-200"
                    >
                        {loadingAi ? <span className="animate-pulse">Thinking...</span> : <><Sparkles className="w-3 h-3" /> Explain Principle</>}
                    </button>
                </div>
                
                {content}
                
                {aiExplanation && (
                    <div className="mt-6 p-4 bg-purple-50 text-purple-900 text-sm rounded-lg border border-purple-200 shadow-sm animate-in slide-in-from-top-2">
                        <div className="flex items-center gap-2 mb-2 font-bold uppercase text-xs tracking-wider opacity-70">
                            <HelpCircle className="w-4 h-4" /> AI Theory Insight
                        </div>
                        <div className="whitespace-pre-wrap leading-relaxed">{aiExplanation}</div>
                    </div>
                )}
                
                {res && (
                    <div className="mt-6">
                        <div className={`p-4 rounded-lg font-mono font-bold text-center border shadow-sm ${res.isCheck ? '' : 'bg-green-50 text-green-800 border-green-200'}`}>
                            {res.isCheck ? <span className={`text-lg ${res.colorClass}`}>{res.text}</span> : (typeof res === 'object' ? res.text : res)}
                        </div>
                        
                        {/* Render Chart if applicable */}
                        {cat === 'calib' && (
                            <div className="relative h-72 w-full mt-6 bg-white border border-slate-200 rounded p-2">
                                <canvas ref={chartRef}></canvas>
                            </div>
                        )}
                    </div>
                )}
            </div>
        );
    };

    // If not client-side, don't render to prevent hydration mismatch
    if (!isClient) {
        return null; // Or a loading spinner
    }

    return (
        <div className="flex flex-col md:flex-row gap-8 items-start">
            {/* Category Sidebar */}
            <div className="w-full md:w-64 space-y-1 bg-white p-2 rounded-lg border border-slate-200 shadow-sm shrink-0">
                {cats.map(c => (
                    <button 
                        key={c.id} 
                        onClick={()=>{setCat(c.id);}} 
                        className={`w-full text-left px-4 py-3 rounded-md text-sm font-medium transition-all ${
                            cat === c.id 
                                ? 'bg-[#003366] text-white shadow-md transform scale-[1.02]' 
                                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                    >
                        {c.l}
                    </button>
                ))}
            </div>

            {/* Main Tool Area */}
            <div className="flex-1 w-full">
                {renderToolContent()}
            </div>
        </div>
    );
}