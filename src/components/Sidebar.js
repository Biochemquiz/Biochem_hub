"use client"
import { useState } from 'react'
import Link from 'next/link'
import { ChevronDown, ChevronRight, BookOpen } from 'lucide-react'

// Full Syllabus Data for Next.js Architecture
// INSTRUCTIONS: Replace "PLACEHOLDER_LINK_HERE" with your specific published CSV links.
const SYLLABUS = [
    {
        title: "1. Enzymology", 
        id: "enz", 
        icon: "🧪",
        // Main sheet for "Top 100"
        mainSheet: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQpYLsRx_A7fzPWH1MmVoOeMRuSurz10CVlXuJem3FXkhXYdqluPZn9JWpVY1N2nkbgF9Tq68s39fwQ/pub?output=csv",
        topics: [
            { name: "Classification (EC 1–6)", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Kinetics (Km, Vmax)", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Inhibition Types", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Allosteric Regulation", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Isoenzymes", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Clinical Markers", sheet: "PLACEHOLDER_LINK_HERE" }
        ]
    },
    { 
        title: "2. Molecular Biology", 
        id: "mol", 
        icon: "🧬", 
        mainSheet: "PLACEHOLDER_LINK_HERE",
        topics: [
            { name: "DNA Structure & Replication", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "DNA Polymerases & Fidelity", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Telomeres & Telomerase", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "DNA Repair Pathways", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Transcription (RNA Pol)", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Post-Transcriptional Mods", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Translation & Ribosomes", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Operons & Regulation", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Epigenetics", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Chromatin & Histones", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Mutations", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Genetic Code", sheet: "PLACEHOLDER_LINK_HERE" }
        ] 
    },
    { 
        title: "3. Carbohydrate Metab", 
        id: "carb", 
        icon: "🍞", 
        mainSheet: "PLACEHOLDER_LINK_HERE",
        topics: [
            { name: "Glycolysis Steps/Reg", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "TCA Cycle", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "ETC & Oxidative Phos", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Gluconeogenesis", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Glycogen Metabolism", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Glycogen Storage Diseases", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "HMP Shunt (G6PD)", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Fructose & Galactose", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Warburg Effect", sheet: "PLACEHOLDER_LINK_HERE" }
        ] 
    },
    { 
        title: "4. Lipid Metabolism", 
        id: "lip", 
        icon: "🥑", 
        mainSheet: "PLACEHOLDER_LINK_HERE",
        topics: [
            { name: "Fatty Acid Oxidation", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Fatty Acid Synthesis", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Ketogenesis & Ketoacidosis", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Cholesterol Synthesis", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Lipoproteins (LDL/HDL)", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Lipid Storage Diseases", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Prostaglandins & Eicosanoids", sheet: "PLACEHOLDER_LINK_HERE" }
        ] 
    },
    { 
        title: "5. Protein & Amino Acids", 
        id: "prot", 
        icon: "🥩", 
        mainSheet: "PLACEHOLDER_LINK_HERE",
        topics: [
            { name: "Essential vs Non-Essential", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Transamination & deamination", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Urea Cycle & Disorders", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Phe-Tyr Pathway (PKU)", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Branched-Chain AAs", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "One-Carbon Metab", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Porphyrin & Heme", sheet: "PLACEHOLDER_LINK_HERE" }
        ] 
    },
    { 
        title: "6. Vitamins & Minerals", 
        id: "vit", 
        icon: "💊", 
        mainSheet: "PLACEHOLDER_LINK_HERE",
        topics: [
            { name: "Water-Soluble Vitamins", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Fat-Soluble Vitamins", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Deficiency Diseases", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Iron Metabolism", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Trace Elements", sheet: "PLACEHOLDER_LINK_HERE" }
        ] 
    },
    { 
        title: "7. Hormones & Endocrine", 
        id: "horm", 
        icon: "📡", 
        mainSheet: "PLACEHOLDER_LINK_HERE",
        topics: [
            { name: "Insulin/Glucagon Sig", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Thyroid Synthesis", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Steroid Hormones", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Second Messengers", sheet: "PLACEHOLDER_LINK_HERE" }
        ] 
    },
    { 
        title: "8. Clinical Biochem", 
        id: "clin", 
        icon: "🏥", 
        mainSheet: "PLACEHOLDER_LINK_HERE",
        topics: [
            { name: "Liver Function Tests", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Renal Markers", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Acid–Base Balance", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Hemoglobinopathies", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Diabetes Mellitus", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Tumor Markers", sheet: "PLACEHOLDER_LINK_HERE" }
        ] 
    },
    { 
        title: "9. Techniques", 
        id: "tech", 
        icon: "🔬", 
        mainSheet: "PLACEHOLDER_LINK_HERE",
        topics: [
            { name: "Chromatography", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Electrophoresis", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Spectroscopy", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "PCR & qPCR", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Blotting Techniques", sheet: "PLACEHOLDER_LINK_HERE" }
        ] 
    },
    { 
        title: "10. Metabolic Integration", 
        id: "integ", 
        icon: "🔄", 
        mainSheet: "PLACEHOLDER_LINK_HERE",
        topics: [
            { name: "Fed vs Fasting State", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Starvation", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Randle Cycle", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Cori & Cahill Cycles", sheet: "PLACEHOLDER_LINK_HERE" }
        ] 
    },
    { 
        title: "11. Immunology", 
        id: "imm", 
        icon: "🛡️", 
        mainSheet: "PLACEHOLDER_LINK_HERE",
        topics: [
            { name: "Antibody Structure", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "MHC I & II", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Cytokines", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Vaccines & Adjuvants", sheet: "PLACEHOLDER_LINK_HERE" }
        ] 
    },
    { 
        title: "12. Neurochemistry", 
        id: "neuro", 
        icon: "🧠", 
        mainSheet: "PLACEHOLDER_LINK_HERE",
        topics: [
            { name: "Neurotransmitters", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Blood–Brain Barrier", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Proteomics", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Genomics", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "CRISPR Basics", sheet: "PLACEHOLDER_LINK_HERE" }
        ] 
    },
    { 
        title: "13. Diagnostics & Omics", 
        id: "omics", 
        icon: "💻", 
        mainSheet: "PLACEHOLDER_LINK_HERE",
        topics: [
            { name: "Metabolomics", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Proteomics", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Genomics", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Biomarker Discovery", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "CRISPR Basics", sheet: "PLACEHOLDER_LINK_HERE" }
        ] 
    },
    { 
        title: "14. Special Topics", 
        id: "spec", 
        icon: "✨", 
        mainSheet: "PLACEHOLDER_LINK_HERE",
        topics: [
            { name: "Free Radicals", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Detoxification", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Biochem of Aging", sheet: "PLACEHOLDER_LINK_HERE" },
            { name: "Apoptosis", sheet: "PLACEHOLDER_LINK_HERE" }
        ] 
    }
];

export default function Sidebar() {
  const [openSection, setOpenSection] = useState(null);

  const toggleSection = (id) => {
    setOpenSection(openSection === id ? null : id);
  };

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="p-5 border-b border-slate-100 bg-[#020617]">
        <h3 className="font-bold text-blue-400 uppercase text-xs tracking-widest mb-1">Study Modules</h3>
        <p className="text-xs text-slate-500">Select a topic to practice</p>
      </div>
      
      <div className="flex-1 overflow-y-auto py-2">
        {SYLLABUS.map((section) => (
          <div key={section.id} className="border-b border-slate-50">
            <button 
              onClick={() => toggleSection(section.id)}
              className={`w-full flex items-center justify-between px-5 py-3 text-sm font-medium transition-colors hover:bg-slate-50 text-left ${
                openSection === section.id ? 'text-[#003366] bg-slate-50' : 'text-slate-600'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-lg opacity-70">{section.icon}</span>
                <span>{section.title}</span>
              </div>
              {openSection === section.id ? <ChevronDown className="w-4 h-4 opacity-50" /> : <ChevronRight className="w-4 h-4 opacity-50" />}
            </button>

            {/* Submenu */}
            {openSection === section.id && (
                <div className="bg-slate-50 py-2 border-l-4 border-[#003366] ml-0 animate-in slide-in-from-top-2 fade-in duration-200">
                    <Link 
                        // Passes the MAIN SHEET URL for the "Top 100" button
                        href={`/mcq?sheet=${encodeURIComponent(section.mainSheet)}&title=${encodeURIComponent(section.title + " - Top 100")}`}
                        className="block px-8 py-2 text-xs font-bold text-blue-600 hover:text-blue-800 uppercase tracking-wide"
                    >
                        ★ Top 100 MCQ
                    </Link>
                    {section.topics.map((topic) => (
                        <Link 
                            key={topic.name}
                            // Passes the SUBTOPIC SHEET URL
                            href={`/mcq?sheet=${encodeURIComponent(topic.sheet)}&title=${encodeURIComponent(topic.name)}`}
                            className="block px-8 py-2 text-sm text-slate-500 hover:text-[#003366] hover:bg-slate-100 transition-colors"
                        >
                            {topic.name}
                        </Link>
                    ))}
                </div>
            )}
          </div>
        ))}
      </div>
      
      <div className="p-4 border-t border-slate-100 text-xs text-slate-400 text-center">
        v2.1 • BioChemHub
      </div>
    </div>
  )
}