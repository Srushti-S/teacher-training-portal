'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';

export default function TeacherDashboard() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get('/teachers/me');
        setData(res.data.data);
      } catch (e: any) {
        if (e.response?.status === 401) router.push('/login');
        else setError('Failed to load profile');
      } finally { setLoading(false); }
    }
    load();
  }, [router]);

  function logout() {
    localStorage.removeItem('token');
    router.push('/');
  }

  if (loading) return (
    <div className="min-h-screen bg-[#f8f7f4] flex items-center justify-center">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-[#FF8C00] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        <p className="text-sm text-gray-500">Loading your dashboard…</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-[#f8f7f4] flex items-center justify-center">
      <p className="text-red-500">{error}</p>
    </div>
  );

  const teacher = data;
  const reg = teacher?.registration;
  const batch = reg?.batch;

  const trainingLabel = teacher?.trainingType === 'YEARS_24' ? '24-Year' : '12-Year';
  const groupLabel = teacher?.group === 'SECONDARY' ? 'Secondary' : 'Higher Secondary';

  return (
    <div className="min-h-screen bg-[#f8f7f4]">

      <div className="bg-[#0a1628] text-white text-xs py-1.5 px-6 flex items-center gap-2">
        <div className="w-4 h-4 rounded-full bg-[#FF8C00] flex items-center justify-center text-[8px] font-bold">MH</div>
        <span className="opacity-70">Government of Maharashtra · Directorate of Technical Education</span>
      </div>

      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#FF8C00] flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold text-xs">TTP</span>
            </div>
            <div>
              <div className="font-display text-base text-[#0a1628]">Teacher Training Portal</div>
              <div className="text-xs text-gray-400">Teacher Dashboard</div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600 font-medium">{teacher?.name}</span>
            <button onClick={logout} className="text-xs text-gray-400 hover:text-gray-700 border border-gray-200 px-3 py-1.5 rounded-lg transition-colors">
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-6">

        <div className="bg-white border border-gray-100 rounded-2xl p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-[#0a1628] flex items-center justify-center flex-shrink-0">
                <span className="text-white font-bold text-lg">{teacher?.name?.[0]}</span>
              </div>
              <div>
                <h2 className="font-display text-xl text-[#0a1628]">{teacher?.name}</h2>
                <p className="text-sm text-gray-500 mt-0.5">{teacher?.school}</p>
                <p className="text-xs text-gray-400 mt-0.5">{teacher?.district} · DTE ID: {teacher?.dteId}</p>
              </div>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center gap-1.5 bg-[#FF8C00]/10 text-[#e67e00] text-xs font-medium px-3 py-1.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF8C00]"></span>
                {trainingLabel} Program
              </span>
              <p className="text-xs text-gray-400 mt-2">{groupLabel} Group</p>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-100">
            {[
              { label: 'Joining Date', value: teacher?.joiningDate ? new Date(teacher.joiningDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—' },
              { label: 'Years of Service', value: `${teacher?.serviceYears} years` },
              { label: 'Training Type', value: trainingLabel },
              { label: 'Group', value: groupLabel },
            ].map((item) => (
              <div key={item.label}>
                <p className="text-xs text-gray-400">{item.label}</p>
                <p className="text-sm font-medium text-[#0a1628] mt-0.5">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className={`col-span-2 rounded-2xl p-6 ${reg ? 'bg-white border border-gray-100' : 'bg-[#FF8C00]/5 border-2 border-dashed border-[#FF8C00]/30'}`}>
            <h3 className="font-medium text-[#0a1628] mb-4 flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${reg ? 'bg-green-500' : 'bg-[#FF8C00]'}`}></span>
              Registration Status
            </h3>

            {reg ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Receipt No.</span>
                  <span className="font-mono text-[#0a1628] font-medium">{reg.receiptNo}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Payment</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    reg.paymentStatus === 'SUCCESS' ? 'bg-green-100 text-green-700' :
                    reg.paymentStatus === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-red-100 text-red-700'
                  }`}>{reg.paymentStatus}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Registered on</span>
                  <span className="text-[#0a1628]">{new Date(reg.registeredAt).toLocaleDateString('en-IN')}</span>
                </div>
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-sm text-gray-500 mb-4">You haven't registered for a training batch yet.</p>
                <button
                  onClick={async () => {
                    try {
                      await api.post('/registrations');
                      window.location.reload();
                    } catch (e: any) {
                      alert(e.response?.data?.message ?? 'Registration failed');
                    }
                  }}
                  className="bg-[#FF8C00] text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-[#e67e00] transition-colors"
                >
                  Register for Training →
                </button>
              </div>
            )}
          </div>

          <div className="bg-white border border-gray-100 rounded-2xl p-6">
            <h3 className="font-medium text-[#0a1628] mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              Batch Details
            </h3>
            {batch ? (
              <div className="space-y-3 text-sm">
                <div><p className="text-gray-400 text-xs">Batch</p><p className="font-medium text-[#0a1628]">{batch.name}</p></div>
                <div><p className="text-gray-400 text-xs">Start Date</p><p className="font-medium text-[#0a1628]">{new Date(batch.startDate).toLocaleDateString('en-IN')}</p></div>
                <div><p className="text-gray-400 text-xs">End Date</p><p className="font-medium text-[#0a1628]">{new Date(batch.endDate).toLocaleDateString('en-IN')}</p></div>
                {batch.trainer && <div><p className="text-gray-400 text-xs">Trainer</p><p className="font-medium text-[#0a1628]">{batch.trainer.name}</p></div>}
                {batch.center && <div><p className="text-gray-400 text-xs">Center</p><p className="font-medium text-[#0a1628]">{batch.center.name}</p></div>}
                <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                  batch.status === 'CONFIRMED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                }`}>{batch.status}</span>
              </div>
            ) : (
              <p className="text-xs text-gray-400 text-center py-4">
                {reg ? 'Batch not yet assigned. Check back soon.' : 'Register first to get batch details.'}
              </p>
            )}
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-2xl p-6">
          <h3 className="font-medium text-[#0a1628] mb-6">Training Progress</h3>
          <div className="flex items-start gap-0">
            {[
              { label: 'Registered', done: !!reg },
              { label: 'Payment Confirmed', done: reg?.paymentStatus === 'SUCCESS' },
              { label: 'Batch Assigned', done: !!batch },
              { label: 'Training Complete', done: batch?.status === 'COMPLETED' },
              { label: 'Certificate Issued', done: false },
            ].map((step, i, arr) => (
              <div key={step.label} className="flex-1 flex flex-col items-center">
                <div className="flex items-center w-full">
                  {i > 0 && <div className={`flex-1 h-0.5 ${arr[i-1].done ? 'bg-[#FF8C00]' : 'bg-gray-200'}`} />}
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-medium border-2 ${
                    step.done ? 'bg-[#FF8C00] border-[#FF8C00] text-white' : 'bg-white border-gray-200 text-gray-400'
                  }`}>
                    {step.done ? '✓' : i + 1}
                  </div>
                  {i < arr.length - 1 && <div className={`flex-1 h-0.5 ${step.done ? 'bg-[#FF8C00]' : 'bg-gray-200'}`} />}
                </div>
                <p className="text-xs text-center mt-2 text-gray-500 max-w-16">{step.label}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
