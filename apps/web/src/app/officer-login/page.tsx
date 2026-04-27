'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';

export default function OfficerLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('officer.pune@maha.gov.in');
  const [password, setPassword] = useState('officer123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const res = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.data.token);
      router.push('/dashboard/officer');
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Invalid credentials');
    } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen bg-[#f8f7f4] flex flex-col">
      <div className="bg-[#0a1628] text-white text-xs py-1.5 px-6 flex items-center gap-2">
        <div className="w-4 h-4 rounded-full bg-[#FF8C00] flex items-center justify-center text-[8px] font-bold">MH</div>
        <span className="opacity-70">Government of Maharashtra · Directorate of Technical Education</span>
      </div>
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-full bg-[#0a1628] flex items-center justify-center mx-auto mb-4">
              <span className="text-white font-bold">DO</span>
            </div>
            <h1 className="font-display text-2xl text-[#0a1628]">Officer Portal</h1>
            <p className="text-sm text-gray-500 mt-1">District Officer Login</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
            <form onSubmit={onSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#0a1628] mb-2">Email</label>
                <input value={email} onChange={e => setEmail(e.target.value)} type="email"
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C00]/30 focus:border-[#FF8C00]" />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#0a1628] mb-2">Password</label>
                <input value={password} onChange={e => setPassword(e.target.value)} type="password"
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C00]/30 focus:border-[#FF8C00]" />
              </div>
              <div className="bg-amber-50 text-amber-700 text-xs rounded-lg px-3 py-2">
                Demo: officer.pune@maha.gov.in / officer123
              </div>
              {error && <p className="text-red-500 text-sm bg-red-50 rounded-lg px-3 py-2">{error}</p>}
              <button type="submit" disabled={loading}
                className="w-full bg-[#0a1628] text-white py-3 rounded-lg text-sm font-medium hover:bg-[#112240] disabled:opacity-50 transition-colors">
                {loading ? 'Signing in…' : 'Sign In →'}
              </button>
            </form>
          </div>
          <p className="text-center text-xs text-gray-400 mt-6">
            <Link href="/" className="hover:text-gray-600">← Back to home</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
