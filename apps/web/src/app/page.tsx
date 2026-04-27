import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#f8f7f4]">

      <div className="bg-[#0a1628] text-white text-xs py-1.5 px-6 flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-full bg-[#FF8C00] flex items-center justify-center text-[9px] font-bold">MH</div>
          <span className="opacity-70">Government of Maharashtra</span>
        </div>
        <span className="opacity-30">|</span>
        <span className="opacity-70">Directorate of Technical Education</span>
      </div>

      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#FF8C00] flex items-center justify-center">
              <span className="text-white font-bold text-sm">TTP</span>
            </div>
            <div>
              <div className="font-display text-lg text-[#0a1628] leading-tight">Teacher Training Portal</div>
              <div className="text-xs text-gray-500 mt-0.5">In-service Training Registration System</div>
            </div>
          </div>
          <nav className="flex items-center gap-6 text-sm">
            <Link href="/sitemap" className="text-gray-500 hover:text-[#0a1628] transition-colors">Sitemap</Link>
            <Link href="/read" className="text-gray-500 hover:text-[#0a1628] transition-colors">Read</Link>
            <Link href="/login" className="bg-[#FF8C00] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#e67e00] transition-colors">
              Login
            </Link>
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-16">
        <div className="grid grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 bg-[#FF8C00]/10 text-[#e67e00] text-xs font-medium px-3 py-1.5 rounded-full mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF8C00]"></span>
              Registration Open — 2024–25
            </div>
            <h1 className="font-display text-5xl text-[#0a1628] leading-tight mb-6">
              In-Service<br />
              Teacher Training<br />
              <span className="text-[#FF8C00]">Registration</span>
            </h1>
            <p className="text-gray-500 leading-relaxed mb-8 text-sm">
              Structured training programs for government teachers across Maharashtra. Register online for your 12-year or 24-year in-service training program.
            </p>
            <div className="flex gap-3">
              <Link href="/login" className="bg-[#0a1628] text-white px-6 py-3 rounded-lg text-sm font-medium hover:bg-[#112240] transition-colors">
                Register / Login
              </Link>
              <Link href="/read" className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
                Read More
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { n: '5.5L+', label: 'Teachers', sub: 'enrolled statewide' },
              { n: '40K+', label: 'Active Registrations', sub: 'current cycle' },
              { n: '960', label: 'Training Batches', sub: 'across Maharashtra' },
              { n: '35', label: 'Districts', sub: 'covered' },
            ].map((s) => (
              <div key={s.n} className="bg-white border border-gray-100 rounded-xl p-5">
                <div className="text-2xl font-semibold text-[#0a1628]">{s.n}</div>
                <div className="text-sm font-medium text-[#0a1628] mt-1">{s.label}</div>
                <div className="text-xs text-gray-400 mt-0.5">{s.sub}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 grid grid-cols-3 gap-6">
          {[
            { title: '12-Year Training', desc: 'For teachers completing 12 years of service. Group-wise batches, district allocation.' },
            { title: '24-Year Training', desc: 'For senior teachers with 24 years of service. Advanced curriculum and certification.' },
            { title: 'Online Certificate', desc: 'Certificates issued digitally upon completion. Linked to increment eligibility.' },
          ].map((item) => (
            <div key={item.title} className="border-t-2 border-[#FF8C00] pt-4">
              <div className="font-medium text-[#0a1628] text-sm mb-2">{item.title}</div>
              <div className="text-xs text-gray-500 leading-relaxed">{item.desc}</div>
            </div>
          ))}
        </div>
      </main>

      <footer className="border-t border-gray-200 bg-white mt-16 py-6 px-6">
        <div className="max-w-5xl mx-auto flex items-center justify-between text-xs text-gray-400">
          <span>© 2025 Government of Maharashtra · Directorate of Technical Education</span>
          <div className="flex gap-4">
            <Link href="/sitemap" className="hover:text-gray-600">Sitemap</Link>
            <Link href="/read" className="hover:text-gray-600">Read</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
