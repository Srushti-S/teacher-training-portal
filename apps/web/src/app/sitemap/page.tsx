import Link from 'next/link';

const sections = [
  {
    title: 'Public',
    links: [
      { href: '/', label: 'Home', desc: 'Portal overview and statistics' },
      { href: '/read', label: 'Read', desc: 'About the training program' },
      { href: '/sitemap', label: 'Sitemap', desc: 'This page' },
    ],
  },
  {
    title: 'Authentication',
    links: [
      { href: '/login', label: 'Login / Register', desc: 'DTE ID lookup and OTP verification' },
    ],
  },
  {
    title: 'Teacher Portal',
    links: [
      { href: '/dashboard/teacher', label: 'Dashboard', desc: 'Training status and batch details' },
      { href: '/dashboard/teacher/register', label: 'Register for Training', desc: 'Select group and complete payment' },
      { href: '/dashboard/teacher/receipt', label: 'Receipt', desc: 'Download registration receipt' },
      { href: '/dashboard/teacher/attendance', label: 'Attendance', desc: 'View attendance record' },
    ],
  },
  {
    title: 'District Officer',
    links: [
      { href: '/dashboard/officer', label: 'Dashboard', desc: 'District-level overview and registrations' },
      { href: '/dashboard/officer/batches', label: 'Batch Management', desc: 'Create, assign, and confirm batches' },
      { href: '/dashboard/officer/teachers', label: 'Teacher List', desc: 'View registrations by group and type' },
    ],
  },
  {
    title: 'Coordinator',
    links: [
      { href: '/dashboard/coordinator', label: 'Dashboard', desc: 'Assigned batch overview' },
      { href: '/dashboard/coordinator/attendance', label: 'Mark Attendance', desc: 'Track participant progress' },
    ],
  },
  {
    title: 'Trainer',
    links: [
      { href: '/dashboard/trainer', label: 'Dashboard', desc: 'Training schedule and batch participants' },
    ],
  },
];

export default function SitemapPage() {
  return (
    <div className="min-h-screen bg-[#f8f7f4]">
      <div className="bg-[#0a1628] text-white text-xs py-1.5 px-6 flex items-center gap-2">
        <div className="w-4 h-4 rounded-full bg-[#FF8C00] flex items-center justify-center text-[8px] font-bold">MH</div>
        <span className="opacity-70">Government of Maharashtra · Directorate of Technical Education</span>
      </div>

      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#FF8C00] flex items-center justify-center">
              <span className="text-white font-bold text-xs">TTP</span>
            </div>
            <span className="font-display text-base text-[#0a1628]">Teacher Training Portal</span>
          </Link>
          <Link href="/login" className="bg-[#FF8C00] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#e67e00] transition-colors">
            Login
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="mb-10">
          <h1 className="font-display text-3xl text-[#0a1628] mb-2">Sitemap</h1>
          <p className="text-sm text-gray-500">Complete directory of all pages in the Teacher Training Portal</p>
        </div>

        <div className="grid grid-cols-2 gap-6">
          {sections.map((section) => (
            <div key={section.title} className="bg-white border border-gray-100 rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-1.5 h-1.5 rounded-full bg-[#FF8C00]"></div>
                <h2 className="font-medium text-[#0a1628] text-sm">{section.title}</h2>
              </div>
              <ul className="space-y-3">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="group block">
                      <span className="text-sm text-[#0a1628] group-hover:text-[#FF8C00] transition-colors font-medium">
                        {link.label}
                      </span>
                      <span className="block text-xs text-gray-400 mt-0.5">{link.desc}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
