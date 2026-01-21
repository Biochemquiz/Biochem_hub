import Papa from 'papaparse';
import MCQClient from '@/components/MCQClient';

export const metadata = {
  title: 'Exam Prep | BioChemHub',
  description: 'Practice high-yield biochemistry MCQs for medical exams.',
}

// 1. Server Component: Fetch specific sheet based on the topic ID
// This ensures Google sees the questions (SEO) and allows decentralized data management
export default async function MCQPage({ searchParams }) {
  // We define the mapping here so the server knows where to look for each topic
  // REPLACE "PLACEHOLDER_LINK_..." with your actual published CSV links
  const SHEET_MAP = {
    // 1. Enzymology (Linked to your demo sheet)
    enz: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQpYLsRx_A7fzPWH1MmVoOeMRuSurz10CVlXuJem3FXkhXYdqluPZn9JWpVY1N2nkbgF9Tq68s39fwQ/pub?output=csv",
    
    // 2. Molecular Biology
    mol: "PLACEHOLDER_LINK_FOR_MOLECULAR_BIOLOGY",
    
    // 3. Carbohydrate Metabolism
    carb: "PLACEHOLDER_LINK_FOR_CARBOHYDRATES",
    
    // 4. Lipid Metabolism
    lip: "PLACEHOLDER_LINK_FOR_LIPIDS",
    
    // 5. Protein & Amino Acids
    prot: "PLACEHOLDER_LINK_FOR_PROTEINS",
    
    // 6. Vitamins & Minerals
    vit: "PLACEHOLDER_LINK_FOR_VITAMINS",
    
    // 7. Hormones & Endocrine
    horm: "PLACEHOLDER_LINK_FOR_HORMONES",
    
    // 8. Clinical Biochemistry
    clin: "PLACEHOLDER_LINK_FOR_CLINICAL",
    
    // 9. Techniques
    tech: "PLACEHOLDER_LINK_FOR_TECHNIQUES",
    
    // 10. Metabolic Integration
    integ: "PLACEHOLDER_LINK_FOR_INTEGRATION",
    
    // 11. Immunology
    imm: "PLACEHOLDER_LINK_FOR_IMMUNOLOGY",
    
    // 12. Neurochemistry
    neuro: "PLACEHOLDER_LINK_FOR_NEUROCHEMISTRY",
    
    // 13. Diagnostics & Omics
    omics: "PLACEHOLDER_LINK_FOR_OMICS",
    
    // 14. Special Topics
    spec: "PLACEHOLDER_LINK_FOR_SPECIAL_TOPICS"
  };

  // Get the topic from URL (?topic=enz) or default to 'enz'
  // Note: searchParams is a Promise in Next.js 15+
  const resolvedSearchParams = await searchParams;
  const topicId = resolvedSearchParams.topic || 'enz';
  const sheetUrl = SHEET_MAP[topicId];

  let initialQuestions = [];
  
  // Only fetch if it's a valid URL (not a placeholder)
  if (sheetUrl && sheetUrl.startsWith('http')) {
    try {
      const res = await fetch(sheetUrl, { cache: 'no-store' });
      if (!res.ok) throw new Error(`Failed to fetch sheet: ${res.status}`);
      
      const csvText = await res.text();
      
      // Basic check for HTML response (common Google Sheet error)
      if (csvText.trim().startsWith("<!DOCTYPE html>")) {
          console.error(`Error: Topic '${topicId}' returned HTML. Check if sheet is published as CSV.`);
      } else {
          const { data } = Papa.parse(csvText, { header: true, skipEmptyLines: true });
          initialQuestions = data.filter(r => r.Question);
      }
    } catch (e) {
      console.error(`Error fetching sheet for topic ${topicId}:`, e);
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