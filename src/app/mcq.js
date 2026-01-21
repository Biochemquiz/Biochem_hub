import Papa from 'papaparse';
import MCQClient from '@/components/MCQClient'; // We will create this next

export const metadata = {
  title: 'Exam Prep | BioChemHub',
  description: 'Practice high-yield biochemistry MCQs for medical exams.',
}

// 1. Server Component: Fetch ALL sheets based on the syllabus
// This ensures Google sees the questions (SEO)
export default async function MCQPage({ searchParams }) {
  // We define the mapping here so the server knows where to look
  const SHEET_MAP = {
    enz: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQpYLsRx_A7fzPWH1MmVoOeMRuSurz10CVlXuJem3FXkhXYdqluPZn9JWpVY1N2nkbgF9Tq68s39fwQ/pub?output=csv",
    // Add other topic links here...
  };

  // Get the topic from URL (?topic=enz) or default to 'enz'
  // Note: searchParams is a Promise in Next.js 15+
  const resolvedSearchParams = await searchParams;
  const topicId = resolvedSearchParams.topic || 'enz';
  const sheetUrl = SHEET_MAP[topicId];

  let initialQuestions = [];
  
  if (sheetUrl) {
    try {
      const res = await fetch(sheetUrl, { cache: 'no-store' });
      const csvText = await res.text();
      const { data } = Papa.parse(csvText, { header: true, skipEmptyLines: true });
      initialQuestions = data.filter(r => r.Question);
    } catch (e) {
      console.error("Error fetching sheet:", e);
    }
  }

  // Pass data to Client Component for interactivity (shuffling, checking answers)
  return (
    <div className="max-w-4xl mx-auto">
      <MCQClient 
        initialQuestions={initialQuestions} 
        topicId={topicId}
      />
    </div>
  );
}