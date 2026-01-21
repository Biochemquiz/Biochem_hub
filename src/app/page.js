import Papa from 'papaparse';
import NewsFeed from '@/components/NewsFeed';

export default async function Home() {
  // 1. The Correct URL (Published to Web)
  const NEWS_SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vT3ZlgFhkSowtqTzfCCZtar4xPNwHz_OoXW2no5Oi-ry-pp_9vE4D2DNZ6Tk7gTx3squbRmgjJrM-Qo/pub?output=csv";

  let newsPosts = [];
  let errorMsg = null;

  try {
    const res = await fetch(NEWS_SHEET_URL, { cache: 'no-store' });
    
    if (!res.ok) {
        throw new Error(`Failed to fetch sheet. Status: ${res.status}`);
    }

    const csvText = await res.text();
    
    if (csvText.trim().startsWith("<!DOCTYPE html>")) {
        throw new Error("Sheet is not published properly (Received HTML instead of CSV)");
    }

    const { data, errors } = Papa.parse(csvText, { 
        header: true, 
        skipEmptyLines: true 
    });

    if (errors.length > 0) {
        console.error("CSV Parse Errors:", errors);
    }

    // Filter valid rows based on Title
    newsPosts = data.filter(r => r.Title && r.Title.trim() !== "");

  } catch (error) {
    console.error("CRITICAL ERROR:", error.message);
    errorMsg = error.message;
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Ads Removed */}
      
      <h1 className="text-3xl font-bold serif text-slate-900 mb-6 border-b pb-4">
        Recent Discoveries
      </h1>

      {errorMsg && (
        <div className="p-6 bg-red-50 border border-red-200 text-red-700 rounded mb-6">
            <strong>Error Loading Data:</strong> {errorMsg}
            <p className="text-sm mt-2">Check server logs for details.</p>
        </div>
      )}

      {newsPosts.length === 0 && !errorMsg ? (
        <div className="p-12 text-center bg-white border border-dashed border-slate-300 rounded">
          <p className="text-slate-400">No articles found.</p>
          <p className="text-xs text-slate-300 mt-2">
            Check that your Google Sheet headers match exactly: Date, Category, Title, Source, Summary, Content, Link
          </p>
        </div>
      ) : (
        <NewsFeed posts={newsPosts} />
      )}
    </div>
  );
}