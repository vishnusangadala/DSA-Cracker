'use client';
import { useState, useRef, useEffect } from 'react';
import { useUser } from './UserProvider';
import { X, Loader2, Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';

type Step = 'details' | 'otp' | 'success';

export default function LoginModal({ onClose }: { onClose: () => void }) {
  const { saveSession } = useUser();
  const [step, setStep] = useState<Step>('details');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer(r => r - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  const sendOtp = async () => {
    if (!username.trim() || !email.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setStep('otp');
      setResendTimer(60);
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to send code');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const next = [...otp];
    next[index] = value.slice(-1);
    setOtp(next);
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
    if (next.every(d => d !== '')) verifyOtp(next.join(''));
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      setOtp(pasted.split(''));
      verifyOtp(pasted);
    }
  };

  const verifyOtp = async (code: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), username: username.trim(), code }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setStep('success');
      saveSession(data.user.id, data.user.username);
      setTimeout(onClose, 1200);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Invalid code');
      setOtp(['', '', '', '', '', '']);
      setTimeout(() => inputRefs.current[0]?.focus(), 50);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div className="relative w-full max-w-sm rounded-2xl border border-[#2a2a2a] bg-[#141414] p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute right-4 top-4 rounded-md p-1 text-gray-500 hover:text-white transition-colors">
          <X className="h-4 w-4" />
        </button>

        {/* Step 1: Details */}
        {step === 'details' && (
          <>
            <div className="mb-6">
              <h2 className="text-xl font-bold text-white">Track Your Progress</h2>
              <p className="mt-1 text-sm text-gray-400">We'll send a 6-digit code to verify your email.</p>
            </div>
            <form onSubmit={e => { e.preventDefault(); sendOtp(); }} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="e.g. john_doe"
                  className="w-full rounded-lg border border-[#2a2a2a] bg-[#1e1e1e] px-3 py-2.5 text-sm text-white placeholder-gray-600 outline-none focus:border-green-500 transition-colors"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-[#2a2a2a] bg-[#1e1e1e] px-3 py-2.5 text-sm text-white placeholder-gray-600 outline-none focus:border-green-500 transition-colors"
                />
              </div>
              {error && <p className="text-sm text-red-400">{error}</p>}
              <button
                type="submit"
                disabled={loading || !username.trim() || !email.trim()}
                className="w-full rounded-lg bg-green-500 py-2.5 text-sm font-semibold text-black hover:bg-green-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                {loading ? 'Sending code...' : 'Send Verification Code'}
              </button>
              <p className="text-xs text-center text-gray-500">Session stays active for 7 days.</p>
            </form>
          </>
        )}

        {/* Step 2: OTP */}
        {step === 'otp' && (
          <>
            <button onClick={() => { setStep('details'); setError(''); setOtp(['','','','','','']); }}
              className="flex items-center gap-1 text-sm text-gray-400 hover:text-white mb-5 transition-colors">
              <ArrowLeft className="h-3.5 w-3.5" /> Back
            </button>
            <div className="mb-6">
              <h2 className="text-xl font-bold text-white">Check your email</h2>
              <p className="mt-1 text-sm text-gray-400">
                Sent a 6-digit code to <span className="text-white font-medium">{email}</span>
              </p>
            </div>

            <div className="flex gap-2 justify-center mb-5" onPaste={handleOtpPaste}>
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={el => { inputRefs.current[i] = el; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={e => handleOtpChange(i, e.target.value)}
                  onKeyDown={e => handleOtpKeyDown(i, e)}
                  disabled={loading}
                  className={`w-11 text-center text-xl font-bold rounded-lg border bg-[#1e1e1e] text-white outline-none transition-all
                    ${digit ? 'border-green-500' : 'border-[#2a2a2a]'} focus:border-green-500 disabled:opacity-50`}
                  style={{ height: '52px' }}
                />
              ))}
            </div>

            {loading && <div className="flex justify-center mb-4"><Loader2 className="h-5 w-5 animate-spin text-green-400" /></div>}
            {error && <p className="text-sm text-red-400 text-center mb-3">{error}</p>}

            <p className="text-center text-sm text-gray-500">
              Didn't get it?{' '}
              {resendTimer > 0 ? (
                <span className="text-gray-600">Resend in {resendTimer}s</span>
              ) : (
                <button onClick={sendOtp} className="text-green-400 hover:text-green-300 underline">Resend code</button>
              )}
            </p>
          </>
        )}

        {/* Step 3: Success */}
        {step === 'success' && (
          <div className="flex flex-col items-center py-6">
            <CheckCircle2 className="h-14 w-14 text-green-400 mb-4" />
            <h2 className="text-xl font-bold text-white">You're in!</h2>
            <p className="mt-1 text-sm text-gray-400">Welcome, <span className="text-white font-medium">{username}</span> 🎉</p>
          </div>
        )}
      </div>
    </div>
  );
}
