export const metadata = {
  title: 'About Us | BioChemHub',
}

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto bg-white p-8 rounded-lg shadow-sm border border-slate-200">
        <h1 className="text-3xl font-bold serif text-[#003366] mb-6">About Us</h1>
        <div className="prose prose-slate leading-relaxed">
            <p className="mb-4">Welcome to <strong>BioChemHub</strong>, a specialized platform for medical and agricultural students preparing for competitive exams like CSIR-NET, GATE, and NEET-PG.</p>
            <p className="mb-4">Our goal is to provide high-quality, free resources including:</p>
            <ul className="list-disc pl-5 mb-4 space-y-2">
                <li>High-Yield MCQs curated by experts</li>
                <li>Real-time research updates via decentralized feeds</li>
                <li>Advanced laboratory calculators for practical work</li>
                <li>AI-assisted learning tools</li>
            </ul>
            <p>We believe in decentralized education where content is modular, easy to update, and accessible to everyone.</p>
        </div>
    </div>
  );
}