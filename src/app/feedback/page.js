export const metadata = {
  title: 'Feedback | BioChemHub',
  description: 'Provide feedback or contact support for BioChemHub.',
}

export default function FeedbackPage() {
  // Replace with your actual Google Form Embed Link
  const GOOGLE_FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSfD3X8.../viewform?embedded=true";
  const SUPPORT_EMAIL = "biochemhub2025@gmail.com";

  return (
    <div className="max-w-4xl mx-auto space-y-8">
        {/* Google Form Section */}
        <div className="bg-white p-8 rounded-lg shadow-sm border border-slate-200">
            <h1 className="text-3xl font-bold serif text-slate-900 mb-4">Feedback Form</h1>
            <p className="text-slate-500 mb-6">We value your input! Please fill out the form below to help us improve.</p>
            
            <div className="w-full bg-slate-50 border border-slate-200 rounded-lg overflow-hidden h-[600px]">
                <iframe 
                    src={GOOGLE_FORM_URL} 
                    width="100%" 
                    height="100%" 
                    frameBorder="0" 
                    marginHeight="0" 
                    marginWidth="0"
                    className="w-full h-full"
                >
                    Loading form...
                </iframe>
            </div>
            
            <p className="text-xs text-slate-400 mt-4 text-center">
                Form not loading? <a href={GOOGLE_FORM_URL} target="_blank" rel="noopener noreferrer" className="underline text-blue-600 hover:text-blue-800">Click here to open in new tab.</a>
            </p>
        </div>

        {/* Email Support Section */}
        <div className="bg-blue-50 p-8 rounded-lg border border-blue-100 text-center">
            <h2 className="text-xl font-bold text-blue-900 mb-2">Have specific queries?</h2>
            <p className="text-blue-700 mb-4 text-sm">For partnerships, account issues, or direct support, email us directly.</p>
            <a 
                href={`mailto:${SUPPORT_EMAIL}`} 
                className="inline-flex items-center justify-center bg-blue-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
            >
                📧 Email {SUPPORT_EMAIL}
            </a>
        </div>
    </div>
  );
}