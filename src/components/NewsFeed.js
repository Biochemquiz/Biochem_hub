"use client"
import { useState } from 'react';
import { Share2, ExternalLink, ArrowLeft, Calendar, Tag } from 'lucide-react';

export default function NewsFeed({ posts }) {
  const [selectedArticle, setSelectedArticle] = useState(null);

  const handleShare = async (article) => {
    const shareData = {
      title: article.Title,
      text: article.Summary,
      url: article.Link
    };
    
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.log('Error sharing', err);
      }
    } else {
      navigator.clipboard.writeText(article.Link);
      alert("Link copied to clipboard!");
    }
  };

  // --- DETAIL VIEW (Single Article) ---
  if (selectedArticle) {
    return (
      <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-300">
        <button 
          onClick={() => setSelectedArticle(null)} 
          className="mb-6 flex items-center text-blue-700 hover:text-blue-900 font-bold text-sm bg-blue-50 px-4 py-2 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to News Feed
        </button>
        
        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
          {/* Metadata */}
          <div className="flex flex-wrap gap-3 mb-6 text-xs font-bold uppercase tracking-wider text-slate-500">
            <span className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded">
              <Tag className="w-3 h-3" /> {selectedArticle.Category || "General"}
            </span>
            <span className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded">
              <Calendar className="w-3 h-3" /> {selectedArticle.Date}
            </span>
            <span className="text-blue-600 self-center px-1">
              {selectedArticle.Source}
            </span>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold serif text-slate-900 mb-6 leading-tight">
            {selectedArticle.Title}
          </h1>
          
          {/* Main Content Area */}
          <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed mb-8 whitespace-pre-wrap font-sans text-lg border-l-4 border-blue-500 pl-6">
            {/* Display full Content if available, otherwise Summary */}
            {selectedArticle.Content || selectedArticle.Summary}
          </div>

          {/* Actions Footer */}
          <div className="flex flex-col sm:flex-row gap-4 pt-8 border-t border-slate-100 mt-8">
            <a 
              href={selectedArticle.Link} 
              target="_blank" 
              rel="noopener noreferrer"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-blue-700 text-center transition-colors flex-1 flex items-center justify-center gap-2 shadow-sm hover:shadow-md"
            >
              Read Full Article <ExternalLink className="w-4 h-4" />
            </a>
            <button 
              onClick={() => handleShare(selectedArticle)} 
              className="bg-slate-100 text-slate-700 px-6 py-3 rounded-lg font-bold hover:bg-slate-200 text-center transition-colors flex-1 flex items-center justify-center gap-2"
            >
              Share <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- LIST VIEW (All Articles) ---
  return (
    <div className="space-y-6">
      {posts.map((post, i) => (
        <div 
          key={i} 
          onClick={() => setSelectedArticle(post)}
          className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md hover:border-blue-200 transition-all cursor-pointer group"
        >
          <div className="flex justify-between items-start mb-3">
            <span className="text-xs font-bold text-blue-600 uppercase bg-blue-50 px-2 py-1 rounded">
              {post.Category || "General"} • {post.Source || "Source"}
            </span>
            <span className="text-xs text-slate-400 font-mono">{post.Date}</span>
          </div>
          
          <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-blue-700 transition-colors">
            {post.Title}
          </h3>
          
          <p className="text-slate-600 leading-relaxed line-clamp-3 text-sm">
            {post.Summary}
          </p>
          
          <div className="mt-4 pt-4 border-t border-slate-50 flex justify-between items-center">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wide flex items-center gap-1 group-hover:underline">
              Read More <ArrowLeft className="w-3 h-3 rotate-180" />
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}