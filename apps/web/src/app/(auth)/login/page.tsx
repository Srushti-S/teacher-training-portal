'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

const lookupSchema = z.object({ dteId: z.string().min(1, 'DTE ID is required') });
const otpSchema = z.object({
  emailOtp: z.string().length(6, 'Must be 6 digits'),
  phoneOtp: z.string().length(6, 'Must be 6 digits'),
});
const groupSchema = z.object({
  group: z.enum(['SECONDARY', 'HIGHER_SECONDARY'], { required_error: 'Select a group' }),
  password: z.string().min(8, 'Minimum 8 characters'),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, { message: "Passwords don't match", path: ['confirmPassword'] });

type Step = 'lookup' | 'otp' | 'group' | 'done';

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('lookup');
  const [dteData, setDteData] = useState<any>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const lookupForm = useForm({ resolver: zodResolver(lookupSchema) });
  const otpForm = useForm({ resolver: zodResolver(otpSchema) });
  const groupForm = useForm({ resolver: zodResolver(groupSchema) });

  async function onLookup(data: any) {
    setLoading(true); setError('');
    try {
      const res = await api.post('/auth/lookup', data);
      setDteData(res.data.data);
      setStep('otp');
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Teacher not found. Check your DTE ID.');
    } finally { setLoading(false); }
  }

  async function onVerifyOtp(data: any) {
    setLoading(true); setError('');
    try {
      await api.post('/auth/verify-otp', { target: dteData.email, type: 'EMAIL', code: data.emailOtp });
      await api.post('/auth/verify-otp', { target: dteData.phone, type: 'PHONE', code: data.phoneOtp });
      setStep('group');
    } catch (e: any) {
      setError('Invalid OTP. Please check and try again.');
    } finally { setLoading(false); }
  }

  async function onRegister(data: any) {
    setLoading(true); setError('');
    try {
      const res = await api.post('/auth/register', {
        dteId: lookupForm.getValues('dteId'),
        password: data.password,
        group: data.group,
      });
      localStorage.setItem('token', res.data.data.token);
      setStep('done');
      setTimeout(() => router.push('/dashboard/teacher'), 1500);
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Registration failed. Please try again.');
    } finally { setLoading(false); }
  }

  const stepIndex = { lookup: 0, otp: 1, group: 2, done: 3 }[step];

  return (
    <div className="min-h-screen bg-[#f8f7f4] flex flex-col">
      <div className="bg-[#0a1628] text-white text-xs py-1.5 px-6 flex items-center gap-2">
        <div className="w-4 h-4 rounded-full bg-[#FF8C00] flex items-center justify-center text-[8px] font-bold">MH</div>
        <span className="opacity-70">Government of Maharashtra · Directorate of Technical Education</span>
      </div>

      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-full bg-[#FF8C00] flex items-center justify-center mx-auto mb-4">
              <span className="text-white font-bold">TTP</span>
            </div>
            <h1 className="font-display text-2xl text-[#0a1628]">Teacher Training Portal</h1>
            <p className="text-sm text-gray-500 mt-1">Government of Maharashtra</p>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
  
            <div className="flex items-center mb-8">
              {['Verify ID', 'OTP', 'Group & Password'].map((label, i) => (
                <div key={label} className="flex items-center flex-1 last:flex-none">
                  <div className="flex items-center gap-2">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0 transition-colors ${
                      i < stepIndex ? 'bg-[#FF8C00] text-white' : i === stepIndex ? 'bg-[#0a1628] text-white' : 'bg-gray-100 text-gray-400'
                    }`}>
                      {i < stepIndex ? '✓' : i + 1}
                    </div>
                    <span className={`text-xs ${i === stepIndex ? 'text-[#0a1628] font-medium' : 'text-gray-400'}`}>{label}</span>
                  </div>
                  {i < 2 && <div className="flex-1 h-px bg-gray-200 mx-3" />}
                </div>
              ))}
            </div>

            
            {step === 'lookup' && (
              <form onSubmit={lookupForm.handleSubmit(onLookup)} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-[#0a1628] mb-2">DTE Employee ID</label>
                  <input {...lookupForm.register('dteId')} placeholder="e.g. DTE001"
                    className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C00]/30 focus:border-[#FF8C00] transition-all" />
                  {lookupForm.formState.errors.dteId && (
                    <p className="text-red-500 text-xs mt-1.5">{lookupForm.formState.errors.dteId.message as string}</p>
                  )}
                </div>
                <p className="text-xs text-gray-400 bg-gray-50 rounded-lg p-3 leading-relaxed">
                  Your DTE ID is your employee number from the Directorate of Technical Education. Try <strong>DTE001</strong>, <strong>DTE002</strong>, or <strong>DTE003</strong>.
                </p>
                {error && <p className="text-red-500 text-sm bg-red-50 rounded-lg px-3 py-2">{error}</p>}
                <button type="submit" disabled={loading}
                  className="w-full bg-[#0a1628] text-white py-3 rounded-lg text-sm font-medium hover:bg-[#112240] disabled:opacity-50 transition-colors">
                  {loading ? 'Verifying with DTE server…' : 'Continue →'}
                </button>
              </form>
            )}

            {step === 'otp' && dteData && (
              <form onSubmit={otpForm.handleSubmit(onVerifyOtp)} className="space-y-5">
                <div className="bg-[#FF8C00]/5 border border-[#FF8C00]/20 rounded-xl p-4">
                  <p className="font-medium text-[#0a1628] text-sm">{dteData.name}</p>
                  <p className="text-xs text-gray-500 mt-1">{dteData.district} · {dteData.serviceYears} years of service · {dteData.trainingType?.replace('YEARS_', '')}-year program</p>
                  <div className="mt-3 pt-3 border-t border-[#FF8C00]/10 space-y-1">
                    <p className="text-xs text-gray-500">Email: <span className="font-medium text-[#0a1628]">{dteData.emailMasked}</span></p>
                    <p className="text-xs text-gray-500">Mobile: <span className="font-medium text-[#0a1628]">{dteData.phoneMasked}</span></p>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0a1628] mb-2">Email OTP</label>
                  <input {...otpForm.register('emailOtp')} placeholder="6-digit code" maxLength={6}
                    className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm tracking-widest focus:outline-none focus:ring-2 focus:ring-[#FF8C00]/30 focus:border-[#FF8C00] transition-all" />
                  {otpForm.formState.errors.emailOtp && <p className="text-red-500 text-xs mt-1">{otpForm.formState.errors.emailOtp.message as string}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0a1628] mb-2">Mobile OTP</label>
                  <input {...otpForm.register('phoneOtp')} placeholder="6-digit code" maxLength={6}
                    className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm tracking-widest focus:outline-none focus:ring-2 focus:ring-[#FF8C00]/30 focus:border-[#FF8C00] transition-all" />
                  {otpForm.formState.errors.phoneOtp && <p className="text-red-500 text-xs mt-1">{otpForm.formState.errors.phoneOtp.message as string}</p>}
                </div>
                <p className="text-xs text-gray-400">OTP valid for 5 minutes. Do not share with anyone.</p>
                {error && <p className="text-red-500 text-sm bg-red-50 rounded-lg px-3 py-2">{error}</p>}
                <div className="flex gap-3">
                  <button type="button" onClick={() => setStep('lookup')}
                    className="flex-1 border border-gray-200 text-gray-600 py-3 rounded-lg text-sm hover:bg-gray-50 transition-colors">← Back</button>
                  <button type="submit" disabled={loading}
                    className="flex-1 bg-[#0a1628] text-white py-3 rounded-lg text-sm font-medium hover:bg-[#112240] disabled:opacity-50 transition-colors">
                    {loading ? 'Verifying…' : 'Verify OTP →'}
                  </button>
                </div>
              </form>
            )}

            {step === 'group' && (
              <form onSubmit={groupForm.handleSubmit(onRegister)} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-[#0a1628] mb-3">Select Your Group</label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { value: 'SECONDARY', label: 'Secondary', desc: 'Classes 5–10' },
                      { value: 'HIGHER_SECONDARY', label: 'Higher Secondary', desc: 'Classes 11–12' },
                    ].map((opt) => (
                      <label key={opt.value} className="cursor-pointer">
                        <input type="radio" {...groupForm.register('group')} value={opt.value} className="sr-only peer" />
                        <div className="border-2 border-gray-200 peer-checked:border-[#FF8C00] peer-checked:bg-[#FF8C00]/5 rounded-xl p-4 transition-all">
                          <div className="font-medium text-[#0a1628] text-sm">{opt.label}</div>
                          <div className="text-xs text-gray-400 mt-0.5">{opt.desc}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                  {groupForm.formState.errors.group && <p className="text-red-500 text-xs mt-1">{groupForm.formState.errors.group.message as string}</p>}
                </div>

                <div className="pt-2 border-t border-gray-100">
                  <p className="text-xs text-gray-400 mb-4">Create a password for your portal account</p>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-[#0a1628] mb-2">Password</label>
                      <input {...groupForm.register('password')} type="password" placeholder="Min. 8 characters"
                        className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C00]/30 focus:border-[#FF8C00] transition-all" />
                      {groupForm.formState.errors.password && <p className="text-red-500 text-xs mt-1">{groupForm.formState.errors.password.message as string}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#0a1628] mb-2">Confirm Password</label>
                      <input {...groupForm.register('confirmPassword')} type="password" placeholder="Re-enter password"
                        className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF8C00]/30 focus:border-[#FF8C00] transition-all" />
                      {groupForm.formState.errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{groupForm.formState.errors.confirmPassword.message as string}</p>}
                    </div>
                  </div>
                </div>

                {error && <p className="text-red-500 text-sm bg-red-50 rounded-lg px-3 py-2">{error}</p>}
                <button type="submit" disabled={loading}
                  className="w-full bg-[#FF8C00] text-white py-3 rounded-lg text-sm font-medium hover:bg-[#e67e00] disabled:opacity-50 transition-colors">
                  {loading ? 'Creating account…' : 'Complete Registration →'}
                </button>
              </form>
            )}

            {step === 'done' && (
              <div className="text-center space-y-4 py-4">
                <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                  <svg className="w-7 h-7 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p className="font-display text-lg text-[#0a1628]">Registration Complete!</p>
                <p className="text-sm text-gray-500">Taking you to your dashboard…</p>
              </div>
            )}
          </div>

          <p className="text-center text-xs text-gray-400 mt-6">
            <Link href="/" className="hover:text-gray-600">← Back to home</Link>
            <span className="mx-3">·</span>
            <Link href="/sitemap" className="hover:text-gray-600">Sitemap</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
