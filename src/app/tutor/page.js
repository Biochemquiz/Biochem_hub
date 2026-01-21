import AITutor from '@/components/AITutor';

export const metadata = {
  title: 'AI Bio-Tutor | BioChemHub',
  description: 'Ask specific biochemistry questions to our AI tutor powered by Gemini.',
}

export default function TutorPage() {
  return (
    <div className="max-w-4xl mx-auto h-full flex flex-col">
      <div className="mb-6">
        <h1 className="text-3xl font-bold serif text-slate-900 border-b pb-4">
          ✨ AI Bio-Tutor
        </h1>
        <p className="text-slate-600 mt-2">
          Your personal biochemistry assistant. Ask about pathways, mechanisms, or difficult concepts.
        </p>
      </div>

      {/* The Chat Interface */}
      <div className="flex-1 min-h-0 border border-slate-200 rounded-xl shadow-sm overflow-hidden bg-white">
        <AITutor />
      </div>
    </div>
  );
}