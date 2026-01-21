import ToolsPanel from '@/components/ToolsPanel';

export const metadata = {
  title: 'Lab Tools & Calculators | BioChemHub',
  description: 'Essential biochemistry laboratory calculators including Dilution, pH, Beer-Lambert, and Enzyme Kinetics.',
}

export default function ToolsPage() {
  return (
    <div className="max-w-5xl mx-auto">
      {/* Optional: Add an ad banner here if desired */}
      <div className="mb-8 p-4 bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center text-slate-400 font-bold uppercase tracking-widest text-sm h-24 rounded-lg">
        Lab Tools Sponsor Ad
      </div>

      <h1 className="text-3xl font-bold serif text-slate-900 mb-2 border-b pb-4">
        Laboratory Calculators
      </h1>
      <p className="text-slate-600 mb-8 mt-2">
         precise tools for your bench work. Select a category below to get started.
      </p>

      {/* The Client Component with all the logic */}
      <ToolsPanel />
    </div>
  );
}