import './globals.css'
import { Merriweather, Inter } from 'next/font/google'
import Header from '@/components/Header'
import Sidebar from '@/components/Sidebar'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const merriweather = Merriweather({ 
  weight: ['300', '400', '700'], 
  subsets: ['latin'],
  variable: '--font-serif' 
})

export const metadata = {
  title: 'BioChemHub | Decentralized Learning',
  description: 'Advanced biochemistry exam prep and research news.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* KaTeX CSS for Math */}
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css" />
      </head>
      <body className={`${inter.variable} ${merriweather.variable} font-sans bg-slate-50 text-slate-900`}>
        <div className="flex flex-col h-screen overflow-hidden">
           
           {/* 1. Global Header */}
           <Header /> 
           
           <div className="flex flex-1 overflow-hidden">
             
             {/* 2. Persistent Left Sidebar (Navigation) */}
             <div className="hidden md:block w-72 flex-shrink-0 border-r border-slate-200 bg-white overflow-y-auto">
               <Sidebar />
             </div>

             {/* 3. Main Dynamic Content */}
             <main className="flex-1 overflow-y-auto p-4 md:p-8 relative bg-[#f8f9fa]">
               {children}
             </main>

             {/* 4. Persistent Right Sidebar (Share & Resources ONLY) */}
             <aside className="hidden xl:block w-72 flex-shrink-0 border-l border-slate-200 bg-white p-4 overflow-y-auto">
                <div className="mb-6">
                    <h3 className="font-bold text-slate-400 text-xs uppercase tracking-wider mb-2">Share</h3>
                    <div className="flex gap-2">
                        <button className="flex-1 bg-blue-600 text-white p-2 rounded text-xs font-bold hover:bg-blue-700 transition-colors">Facebook</button>
                        <button className="flex-1 bg-sky-500 text-white p-2 rounded text-xs font-bold hover:bg-sky-600 transition-colors">Twitter</button>
                        <button className="flex-1 bg-green-500 text-white p-2 rounded text-xs font-bold hover:bg-green-600 transition-colors">WhatsApp</button>
                    </div>
                </div>

                {/* Ads Removed Here */}

                <div className="mb-6">
                    <h3 className="font-bold text-slate-400 text-xs uppercase tracking-wider mb-2">Community</h3>
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded text-sm text-slate-600">
                        Join our student community to discuss topics and share notes.
                    </div>
                </div>

                <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-3">Resources</h3>
                <ul className="space-y-3 text-sm text-slate-600">
                  <li><a href="#" className="hover:text-blue-600 flex items-center gap-2 transition-colors">📚 Lehninger Principles</a></li>
                  <li><a href="#" className="hover:text-blue-600 flex items-center gap-2 transition-colors">📘 Harper's Illustrated</a></li>
                  <li><a href="#" className="hover:text-blue-600 flex items-center gap-2 transition-colors">📥 Download MCQs ($5)</a></li>
                </ul>
             </aside>

           </div>
        </div>
      </body>
    </html>
  )
}