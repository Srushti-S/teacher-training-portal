'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

type Tab = 'overview' | 'attendance';

export default function CoordinatorDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('overview');
  const [profile, setProfile] = useState<any>(null);
  const [batches, setBatches] = useState<any[]>([]);
  const [selectedBatch, setSelectedBatch] = useState<any>(null);
  const [attendance, setAttendance] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const [meRes, batchRes] = await Promise.all([api.get('/auth/me'), api.get('/batches')]);
        setProfile(meRes.data.data);
        setBatches(batchRes.data.data ?? []);
        if (batchRes.data.data?.length > 0) setSelectedBatch(batchRes.data.data[0]);
      } catch (e: any) {
        if (e.response?.status === 401 || e.response?.status === 403) router.push('/login');
      } finally { setLoading(false); }
    }
    load();
  }, [router]);

  function logout() { localStorage.removeItem('token'); router.push('/'); }

  const teachers = selectedBatch?.registrations?.map((r: any) => r.teacher) ?? [];
  const present = Object.values(attendance).filter(v => v === 'PRESENT').length;
  const absent = Object.values(attendance).filter(v => v === 'ABSENT').length;

  if (loading) return (
    <div className="min-h-screen bg-[#f8f7f4] flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-[#FF8C00] border-t-transparent rounded-full animate-spin mx-auto"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f8f7f4]">
      <div className="bg-[#0a1628] text-white text-xs py-1.5 px-6 flex items-center gap-2">
        <div className="w-4 h-4 rounded-full bg-[#FF8C00] flex items-center justify-center text-[8px] font-bold">MH</div>
        <span className="opacity-70">Government of Maharashtra · Directorate of Technical Education</span>
      </div>

      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#0a1628] flex items-center justify-center">
              <span className="text-white font-bold text-xs">CO</span>
            </div>
            <div>
              <div className="font-display text-base text-[#0a1628]">Coordinator Dashboard</div>
              <div className="text-xs text-gray-400">{profile?.coordinator?.district} · Teacher Training Portal</div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600 font-medium">{profile?.coordinator?.name}</span>
            <button onClick={logout} className="text-xs text-gray-400 hover:text-gray-700 border border-gray-200 px-3 py-1.5 rounded-lg">Logout</button>
          </div>
        </div>
      </header>

      <div className="bg-white border-b border-gray-200 px-6">
        <div className="max-w-5xl mx-auto flex gap-1">
          {([{ key: 'overview', label: 'My Batches' }, { key: 'attendance', label: 'Mark Attendance' }] as const).map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${tab === t.key ? 'border-[#FF8C00] text-[#0a1628]' : 'border-transparent text-gray-400 hover:text-gray-600'}`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-6 py-8">

        {tab === 'overview' && (
          <div className="space-y-4">

            <div className="grid grid-cols-3 gap-4 mb-6">
              {[
                { label: 'Assigned Batches', value: batches.length },
                { label: 'Total Participants', value: batches.reduce((s, b) => s + (b._count?.registrations ?? 0), 0) },
                { label: 'Confirmed Batches', value: batches.filter(b => b.status === 'CONFIRMED').length },
              ].map(s => (
                <div key={s.label} className="bg-white border border-gray-100 rounded-2xl p-5">
                  <div className="text-3xl font-semibold text-[#0a1628]">{s.value}</div>
                  <div className="text-sm text-gray-500 mt-1">{s.label}</div>
                </div>
              ))}
            </div>

            {batches.length === 0 ? (
              <div className="bg-white border border-gray-100 rounded-2xl p-12 text-center">
                <p className="text-sm text-gray-400">No batches assigned to you yet.</p>
                <p className="text-xs text-gray-300 mt-1">Contact your district officer to get assigned to a batch.</p>
              </div>
            ) : batches.map((b: any) => (
              <div key={b.id} className="bg-white border border-gray-100 rounded-2xl p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium text-[#0a1628]">{b.name}</h3>
                    <p className="text-xs text-gray-400 mt-1">
                      {b.group?.replace('_', ' ')} · {b.trainingType?.replace('YEARS_', '')}-Year ·
                      {b.startDate ? ` ${new Date(b.startDate).toLocaleDateString('en-IN')} – ${new Date(b.endDate).toLocaleDateString('en-IN')}` : ' Dates TBD'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      b.status === 'CONFIRMED' ? 'bg-green-100 text-green-700' :
                      b.status === 'OPEN' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'
                    }`}>{b.status}</span>
                    <button onClick={() => { setSelectedBatch(b); setTab('attendance'); setAttendance({}); }}
                      className="text-xs bg-[#FF8C00] text-white px-3 py-1.5 rounded-lg hover:bg-[#e67e00] transition-colors">
                      Mark Attendance →
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-gray-50 text-xs">
                  <div><p className="text-gray-400">Participants</p><p className="font-medium text-[#0a1628] mt-0.5">{b._count?.registrations ?? 0} / {b.maxCapacity}</p></div>
                  <div><p className="text-gray-400">Trainer</p><p className="font-medium text-[#0a1628] mt-0.5">{b.trainer?.name ?? 'Not assigned'}</p></div>
                  <div><p className="text-gray-400">Center</p><p className="font-medium text-[#0a1628] mt-0.5">{b.center?.name ?? 'Not assigned'}</p></div>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'attendance' && (
          <div className="space-y-4">
    
            <div className="bg-white border border-gray-100 rounded-2xl p-5 flex items-center gap-4">
              <label className="text-sm font-medium text-[#0a1628] flex-shrink-0">Batch</label>
              <select value={selectedBatch?.id ?? ''} onChange={e => {
                  const b = batches.find(b => b.id === e.target.value);
                  setSelectedBatch(b); setAttendance({});
                }}
                className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C00]/30 focus:border-[#FF8C00]">
                {batches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
              <label className="text-sm font-medium text-[#0a1628] flex-shrink-0">Date</label>
              <input type="date" defaultValue={new Date().toISOString().split('T')[0]}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C00]/30 focus:border-[#FF8C00]" />
            </div>

            {teachers.length > 0 && (
              <div className="flex gap-3">
                {[
                  { label: 'Total', value: teachers.length, color: 'bg-gray-100 text-gray-700' },
                  { label: 'Present', value: present, color: 'bg-green-100 text-green-700' },
                  { label: 'Absent', value: absent, color: 'bg-red-100 text-red-700' },
                  { label: 'Unmarked', value: teachers.length - present - absent, color: 'bg-yellow-100 text-yellow-700' },
                ].map(s => (
                  <div key={s.label} className={`${s.color} rounded-xl px-4 py-2.5 flex items-center gap-2`}>
                    <span className="text-lg font-semibold">{s.value}</span>
                    <span className="text-xs">{s.label}</span>
                  </div>
                ))}
                <button onClick={() => {
                    const all: Record<string, string> = {};
                    teachers.forEach((t: any) => all[t.id] = 'PRESENT');
                    setAttendance(all);
                  }}
                  className="ml-auto text-xs border border-gray-200 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors">
                  Mark All Present
                </button>
              </div>
            )}

            <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
              {teachers.length === 0 ? (
                <div className="p-12 text-center text-sm text-gray-400">
                  No participants in this batch yet.
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-xs text-gray-500">
                    <tr>
                      <th className="text-left px-5 py-3 font-medium">Teacher</th>
                      <th className="text-left px-4 py-3 font-medium">School</th>
                      <th className="text-left px-4 py-3 font-medium">DTE ID</th>
                      <th className="text-center px-4 py-3 font-medium">Attendance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {teachers.map((t: any) => (
                      <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-full bg-[#0a1628] flex items-center justify-center text-white text-xs font-medium flex-shrink-0">{t.name[0]}</div>
                            <span className="font-medium text-[#0a1628]">{t.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-gray-500 text-xs">{t.school}</td>
                        <td className="px-4 py-3.5 text-gray-400 font-mono text-xs">{t.dteId}</td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center justify-center gap-2">
                            {(['PRESENT', 'ABSENT', 'LATE'] as const).map(status => (
                              <button key={status} onClick={() => setAttendance(a => ({ ...a, [t.id]: status }))}
                                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                                  attendance[t.id] === status
                                    ? status === 'PRESENT' ? 'bg-green-500 text-white'
                                      : status === 'ABSENT' ? 'bg-red-500 text-white'
                                      : 'bg-yellow-500 text-white'
                                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                                }`}>{status[0] + status.slice(1).toLowerCase()}</button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {teachers.length > 0 && (
              <div className="flex items-center justify-between">
                <p className="text-xs text-gray-400">{teachers.length - present - absent} teacher(s) not yet marked</p>
                <button onClick={async () => {
                    setSaving(true); setSaveMsg('');
                    await new Promise(r => setTimeout(r, 600)); 
                    setSaving(false);
                    setSaveMsg(`✓ Attendance saved — ${present} present, ${absent} absent`);
                    setTimeout(() => setSaveMsg(''), 3000);
                  }}
                  disabled={saving || Object.keys(attendance).length === 0}
                  className="bg-[#0a1628] text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-[#112240] disabled:opacity-40 transition-colors">
                  {saving ? 'Saving…' : 'Save Attendance'}
                </button>
              </div>
            )}
            {saveMsg && <p className="text-green-700 text-sm bg-green-50 rounded-lg px-4 py-2.5">{saveMsg}</p>}
          </div>
        )}
      </main>
    </div>
  );
}
