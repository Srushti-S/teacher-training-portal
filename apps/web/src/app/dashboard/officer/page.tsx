'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

type Tab = 'overview' | 'teachers' | 'batches' | 'create-batch';

export default function OfficerDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('overview');
  const [teachers, setTeachers] = useState<any[]>([]);
  const [batches, setBatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [profile, setProfile] = useState<any>(null);

  const [batchForm, setBatchForm] = useState({
    name: '', group: 'SECONDARY', trainingType: 'YEARS_24',
    startDate: '', endDate: '', maxCapacity: 50,
  });
  const [creating, setCreating] = useState(false);
  const [createSuccess, setCreateSuccess] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const [meRes, teachersRes, batchesRes] = await Promise.all([
          api.get('/auth/me'),
          api.get('/teachers'),
          api.get('/batches'),
        ]);
        setProfile(meRes.data.data);
        setTeachers(teachersRes.data.data ?? []);
        setBatches(batchesRes.data.data ?? []);
      } catch (e: any) {
        if (e.response?.status === 401 || e.response?.status === 403) router.push('/login');
        else setError('Failed to load dashboard data');
      } finally { setLoading(false); }
    }
    load();
  }, [router]);

  async function createBatch() {
    setCreating(true); setCreateSuccess(''); setError('');
    try {
      await api.post('/batches', {
        ...batchForm,
        maxCapacity: Number(batchForm.maxCapacity),
        startDate: new Date(batchForm.startDate).toISOString(),
        endDate: new Date(batchForm.endDate).toISOString(),
        district: profile?.officer?.district,
      });
      const batchesRes = await api.get('/batches');
      setBatches(batchesRes.data.data ?? []);
      setCreateSuccess('Batch created successfully!');
      setBatchForm({ name: '', group: 'SECONDARY', trainingType: 'YEARS_24', startDate: '', endDate: '', maxCapacity: 50 });
      setTimeout(() => { setCreateSuccess(''); setTab('batches'); }, 1500);
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Failed to create batch');
    } finally { setCreating(false); }
  }

  function logout() { localStorage.removeItem('token'); router.push('/'); }

  const district = profile?.officer?.district ?? '—';
  const registered = teachers.filter(t => t.registration).length;
  const confirmed = batches.filter(b => b.status === 'CONFIRMED').length;

  const statCards = [
    { label: 'Total Teachers', value: teachers.length, sub: `in ${district}` },
    { label: 'Registered', value: registered, sub: 'for training' },
    { label: 'Total Batches', value: batches.length, sub: 'created' },
    { label: 'Confirmed Batches', value: confirmed, sub: 'ready to run' },
  ];

  if (loading) return (
    <div className="min-h-screen bg-[#f8f7f4] flex items-center justify-center">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-[#FF8C00] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        <p className="text-sm text-gray-500">Loading district dashboard…</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f8f7f4]">

      <div className="bg-[#0a1628] text-white text-xs py-1.5 px-6 flex items-center gap-2">
        <div className="w-4 h-4 rounded-full bg-[#FF8C00] flex items-center justify-center text-[8px] font-bold">MH</div>
        <span className="opacity-70">Government of Maharashtra · Directorate of Technical Education</span>
      </div>

      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#0a1628] flex items-center justify-center">
              <span className="text-white font-bold text-xs">DO</span>
            </div>
            <div>
              <div className="font-display text-base text-[#0a1628]">District Officer Dashboard</div>
              <div className="text-xs text-gray-400">{district} District · Teacher Training Portal</div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600 font-medium">{profile?.officer?.name}</span>
            <button onClick={logout} className="text-xs text-gray-400 hover:text-gray-700 border border-gray-200 px-3 py-1.5 rounded-lg transition-colors">Logout</button>
          </div>
        </div>
      </header>

      <div className="bg-white border-b border-gray-200 px-6">
        <div className="max-w-6xl mx-auto flex gap-1">
          {([
            { key: 'overview', label: 'Overview' },
            { key: 'teachers', label: `Teachers (${teachers.length})` },
            { key: 'batches', label: `Batches (${batches.length})` },
            { key: 'create-batch', label: '+ Create Batch' },
          ] as const).map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                tab === t.key ? 'border-[#FF8C00] text-[#0a1628]' : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {error && <div className="mb-4 bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg">{error}</div>}

        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-4 gap-4">
              {statCards.map(s => (
                <div key={s.label} className="bg-white border border-gray-100 rounded-2xl p-5">
                  <div className="text-3xl font-semibold text-[#0a1628]">{s.value}</div>
                  <div className="text-sm font-medium text-[#0a1628] mt-1">{s.label}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{s.sub}</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4">
              {['YEARS_12', 'YEARS_24'].map(type => {
                const subset = teachers.filter(t => t.trainingType === type);
                const regCount = subset.filter(t => t.registration).length;
                const label = type === 'YEARS_12' ? '12-Year Program' : '24-Year Program';
                const pct = subset.length > 0 ? Math.round((regCount / subset.length) * 100) : 0;
                return (
                  <div key={type} className="bg-white border border-gray-100 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-medium text-[#0a1628]">{label}</h3>
                      <span className="text-xs text-gray-400">{regCount}/{subset.length} registered</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2 mb-3">
                      <div className="bg-[#FF8C00] h-2 rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="flex justify-between text-xs text-gray-400">
                      <span>{pct}% registration rate</span>
                      <span>{subset.length - regCount} pending</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-white border border-gray-100 rounded-2xl p-6">
              <h3 className="font-medium text-[#0a1628] mb-4">Recent Batches</h3>
              {batches.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-sm text-gray-400 mb-3">No batches created yet for {district}.</p>
                  <button onClick={() => setTab('create-batch')}
                    className="bg-[#FF8C00] text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-[#e67e00] transition-colors">
                    Create First Batch →
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {batches.slice(0, 5).map((b: any) => (
                    <div key={b.id} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                      <div>
                        <p className="text-sm font-medium text-[#0a1628]">{b.name}</p>
                        <p className="text-xs text-gray-400">{b.group?.replace('_', ' ')} · {b.trainingType?.replace('YEARS_', '')}-Year · {b._count?.registrations ?? 0} teachers</p>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        b.status === 'CONFIRMED' ? 'bg-green-100 text-green-700' :
                        b.status === 'OPEN' ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-600'
                      }`}>{b.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'teachers' && (
          <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-medium text-[#0a1628]">All Teachers — {district} District</h3>
              <span className="text-xs text-gray-400">{teachers.length} total</span>
            </div>
            {teachers.length === 0 ? (
              <div className="p-12 text-center text-sm text-gray-400">No teachers found in {district} district.</div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-xs text-gray-500">
                  <tr>
                    <th className="text-left px-5 py-3 font-medium">Name</th>
                    <th className="text-left px-4 py-3 font-medium">School</th>
                    <th className="text-left px-4 py-3 font-medium">Group</th>
                    <th className="text-left px-4 py-3 font-medium">Program</th>
                    <th className="text-left px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {teachers.map((t: any) => (
                    <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-[#0a1628] flex items-center justify-center text-white text-xs font-medium flex-shrink-0">
                            {t.name[0]}
                          </div>
                          <div>
                            <p className="font-medium text-[#0a1628]">{t.name}</p>
                            <p className="text-xs text-gray-400">{t.dteId}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-gray-600 text-xs max-w-36 truncate">{t.school}</td>
                      <td className="px-4 py-3.5 text-gray-600">{t.group?.replace('_', ' ')}</td>
                      <td className="px-4 py-3.5">
                        <span className="bg-[#FF8C00]/10 text-[#e67e00] text-xs px-2 py-0.5 rounded-full">
                          {t.trainingType?.replace('YEARS_', '')}-Year
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          t.registration ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                        }`}>
                          {t.registration ? 'Registered' : 'Pending'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === 'batches' && (
          <div className="space-y-4">
            {batches.length === 0 ? (
              <div className="bg-white border border-gray-100 rounded-2xl p-12 text-center">
                <p className="text-sm text-gray-400 mb-3">No batches yet.</p>
                <button onClick={() => setTab('create-batch')}
                  className="bg-[#FF8C00] text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-[#e67e00] transition-colors">
                  Create First Batch →
                </button>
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
                      b.status === 'OPEN' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-600'
                    }`}>{b.status}</span>
                    {b.status === 'DRAFT' || b.status === 'OPEN' ? (
                      <button onClick={async () => {
                        await api.patch(`/batches/${b.id}/confirm`);
                        const res = await api.get('/batches');
                        setBatches(res.data.data ?? []);
                      }}
                        className="text-xs bg-[#0a1628] text-white px-3 py-1.5 rounded-lg hover:bg-[#112240] transition-colors">
                        Confirm Batch
                      </button>
                    ) : null}
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-4 mt-4 pt-4 border-t border-gray-50 text-xs">
                  <div><p className="text-gray-400">Registrations</p><p className="font-medium text-[#0a1628] mt-0.5">{b._count?.registrations ?? 0} / {b.maxCapacity}</p></div>
                  <div><p className="text-gray-400">Trainer</p><p className="font-medium text-[#0a1628] mt-0.5">{b.trainer?.name ?? 'Not assigned'}</p></div>
                  <div><p className="text-gray-400">Coordinator</p><p className="font-medium text-[#0a1628] mt-0.5">{b.coordinator?.name ?? 'Not assigned'}</p></div>
                  <div><p className="text-gray-400">Center</p><p className="font-medium text-[#0a1628] mt-0.5">{b.center?.name ?? 'Not assigned'}</p></div>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'create-batch' && (
          <div className="max-w-xl">
            <div className="bg-white border border-gray-100 rounded-2xl p-8">
              <h2 className="font-display text-xl text-[#0a1628] mb-6">Create New Batch</h2>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-[#0a1628] mb-2">Batch Name</label>
                  <input value={batchForm.name} onChange={e => setBatchForm(f => ({ ...f, name: e.target.value }))}
                    placeholder="e.g. Pune Secondary 24Y Batch 1"
                    className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C00]/30 focus:border-[#FF8C00]" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#0a1628] mb-2">Group</label>
                    <select value={batchForm.group} onChange={e => setBatchForm(f => ({ ...f, group: e.target.value }))}
                      className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C00]/30 focus:border-[#FF8C00]">
                      <option value="SECONDARY">Secondary</option>
                      <option value="HIGHER_SECONDARY">Higher Secondary</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#0a1628] mb-2">Training Type</label>
                    <select value={batchForm.trainingType} onChange={e => setBatchForm(f => ({ ...f, trainingType: e.target.value }))}
                      className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C00]/30 focus:border-[#FF8C00]">
                      <option value="YEARS_12">12-Year</option>
                      <option value="YEARS_24">24-Year</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#0a1628] mb-2">Start Date</label>
                    <input type="date" value={batchForm.startDate} onChange={e => setBatchForm(f => ({ ...f, startDate: e.target.value }))}
                      className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C00]/30 focus:border-[#FF8C00]" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#0a1628] mb-2">End Date</label>
                    <input type="date" value={batchForm.endDate} onChange={e => setBatchForm(f => ({ ...f, endDate: e.target.value }))}
                      className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C00]/30 focus:border-[#FF8C00]" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0a1628] mb-2">Max Capacity</label>
                  <input type="number" value={batchForm.maxCapacity} onChange={e => setBatchForm(f => ({ ...f, maxCapacity: Number(e.target.value) }))}
                    min={1} max={200}
                    className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C00]/30 focus:border-[#FF8C00]" />
                </div>
                <div className="bg-blue-50 text-blue-700 text-xs rounded-lg px-4 py-3">
                  District is auto-set to <strong>{district}</strong>. Trainer, coordinator, and center can be assigned after creation.
                </div>
                {error && <p className="text-red-500 text-sm bg-red-50 rounded-lg px-3 py-2">{error}</p>}
                {createSuccess && <p className="text-green-700 text-sm bg-green-50 rounded-lg px-3 py-2">✓ {createSuccess}</p>}
                <button onClick={createBatch} disabled={creating || !batchForm.name || !batchForm.startDate || !batchForm.endDate}
                  className="w-full bg-[#FF8C00] text-white py-3 rounded-lg text-sm font-medium hover:bg-[#e67e00] disabled:opacity-40 transition-colors">
                  {creating ? 'Creating…' : 'Create Batch →'}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
