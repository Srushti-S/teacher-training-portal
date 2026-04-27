import Link from 'next/link';

export default function ReadPage() {
  return (
    <div className="min-h-screen bg-[#f8f7f4]">
      <div className="bg-[#0a1628] text-white text-xs py-1.5 px-6 flex items-center gap-2">
        <div className="w-4 h-4 rounded-full bg-[#FF8C00] flex items-center justify-center text-[8px] font-bold">MH</div>
        <span className="opacity-70">Government of Maharashtra · Directorate of Technical Education</span>
      </div>
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#FF8C00] flex items-center justify-center">
              <span className="text-white font-bold text-xs">TTP</span>
            </div>
            <span className="font-display text-base text-[#0a1628]">Teacher Training Portal</span>
          </Link>
          <Link href="/login" className="bg-[#FF8C00] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#e67e00] transition-colors">Login</Link>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-6 py-12">
        <h1 className="font-display text-4xl text-[#0a1628] mb-2">About the Program</h1>
        <p className="text-gray-400 text-sm mb-10">Government of Maharashtra — In-service Teacher Training</p>

        {[
          { title: 'Overview', body: 'The Government of Maharashtra conducts structured in-service training programs for government teachers across all 35 districts annually. These programs are designed to enhance teaching quality and are a mandatory requirement for career progression.' },
          { title: 'Eligibility', body: 'Teachers who have completed 12 years of service are eligible for the 12-Year Training Program. Teachers who have completed 24 years of service are eligible for the 24-Year Training Program. Eligibility is automatically verified against DTE records during registration.' },
          { title: 'Registration Process', body: 'Registration is fully online through this portal. Teachers log in using their DTE Employee ID. OTPs are sent to the registered email and mobile number for verification. After verification, teachers select their group (Secondary or Higher Secondary) and complete payment.' },
          { title: 'Batch Allocation', body: 'Upon registration, district-level batches are automatically assigned based on the teacher\'s district, group, and training type. Each batch is assigned a trainer, training center, and coordinator.' },
          { title: 'Certificate & Increment', body: 'Upon successful completion, teachers receive a digital certificate linked to their DTE profile. This certificate is a prerequisite for service increments as per government norms.' },
        ].map((item) => (
          <div key={item.title} className="mb-8 pb-8 border-b border-gray-200 last:border-0">
            <h2 className="font-medium text-[#0a1628] mb-3 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF8C00] flex-shrink-0"></span>
              {item.title}
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed">{item.body}</p>
          </div>
        ))}
      </main>
    </div>
  );
}
