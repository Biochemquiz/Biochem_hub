import Link from 'next/link'

export default function Header() {
  return (
    <header className="bg-[#003366] text-white h-16 flex items-center justify-between px-6 shadow-md z-50 shrink-0">
      <Link href="/" className="flex items-center gap-2">
        <span className="text-2xl font-bold tracking-tight font-serif">
          BioChem<span className="text-blue-300">Hub</span>
        </span>
      </Link>
      
      <nav className="hidden md:flex gap-6 text-sm font-medium">
        <Link href="/" className="hover:text-blue-200 transition">News Feed</Link>
        <Link href="/mcq" className="hover:text-blue-200 transition">Exam Prep</Link>
        <Link href="/tools" className="hover:text-blue-200 transition">Lab Tools</Link>
        <Link href="/tutor" className="hover:text-blue-200 transition">AI Tutor</Link>
        <Link href="/about" className="hover:text-blue-200 transition">About</Link>
        <Link href="/feedback" className="hover:text-blue-200 transition">Feedback</Link>
      </nav>
    </header>
  )
}