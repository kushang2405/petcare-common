'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PawPrint, Lock, Mail, Eye, EyeOff, ArrowRight, Shield, User as UserIcon, KeyRound, ArrowLeft } from 'lucide-react';
import { login, logout, getToken, getUser, refreshUser, requestPasswordReset, confirmPasswordReset } from '../lib/auth';
import { Field, Input } from '../components/ui';
import { useSettings } from '../lib/settings';

type Mode = 'login' | 'reset-request' | 'reset-confirm';

const REMEMBER_KEY = 'petcare-pro-remember';

const DEMO_EMAIL = 'admin@petcare.pro';
const DEMO_PASSWORD = 'admin123';

export default function LoginPage() {
  const router = useRouter();
  const { settings } = useSettings();
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<Mode>('login');
  const [resetEmail, setResetEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetMsg, setResetMsg] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(REMEMBER_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.remember) {
          setEmail(parsed.email || '');
          setPassword(parsed.password || '');
          setRememberMe(true);
        }
      }
    } catch {
      // ignore
    }

    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const em = params.get('email');
    if (token) {
      setResetToken(token);
      if (em) setResetEmail(em);
      setMode('reset-confirm');
      return;
    }
    if (getToken() && getUser()) {
      refreshUser().then((fresh) => {
        if (fresh) {
          router.replace(fresh.role === 'Staff' ? '/attendance' : '/');
        }
      });
    } else {
      logout();
    }
  }, [router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const u = await login(email, password);
      if (rememberMe) {
        localStorage.setItem(REMEMBER_KEY, JSON.stringify({ email, password, remember: true }));
      } else {
        localStorage.removeItem(REMEMBER_KEY);
      }
      router.push(u.role === 'Staff' ? '/attendance' : '/');
    } catch (err) {
      setError((err as Error).message || 'Invalid email or password. Use the demo credentials below for quick access.');
    } finally {
      setLoading(false);
    }
  };

  const submitResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await requestPasswordReset(resetEmail);
      setResetMsg('If that email exists, reset instructions will be sent through the configured email service.');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const submitResetConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await confirmPasswordReset(resetToken, newPassword);
      setMode('login');
      setEmail(resetEmail);
      setResetMsg('Password reset successfully. You can now sign in.');
      setNewPassword('');
      setResetToken('');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-10 bg-canvas">
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-8">
          {settings.clinicLogo ? (
            <img src={settings.clinicLogo} alt={settings.clinicName} className="max-w-[150px] object-contain" />
          ) : (
            <div className="flex flex-col items-center gap-2.5">
              <div className="w-14 h-14 rounded-2xl bg-plum text-white flex items-center justify-center shadow-sm">
                <PawPrint className="w-7 h-7" />
              </div>
              <span className="text-xl font-bold tracking-tight text-ink">
                {settings.clinicName || 'Crelosia'}
              </span>
            </div>
          )}
        </div>

          {mode === 'login' && (
            <>
              <h2 className="text-xl font-bold text-ink">Welcome back</h2>
              <p className="text-sm text-ink/50 mt-1">Sign in to access your role-based dashboard.</p>

              {resetMsg && (
                <div className="mt-3 text-xs text-plum bg-lilac border border-plum/20 rounded-lg px-3 py-2">
                  {resetMsg}
                </div>
              )}

              <form onSubmit={submit} className="mt-6 space-y-4">
                <Field label="Email">
                  <Input
                    type="email"
                    icon={Mail}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@petcare.pro"
                  />
                </Field>
                <Field label="Password">
                  <div className="relative">
                    <Input
                      type={showPass ? 'text' : 'password'}
                      icon={Lock}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder=".........."
                      className="[&_input]:pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      aria-label={showPass ? 'Hide password' : 'Show password'}
                      className="hv-icon absolute right-3 top-1/2 -translate-y-1/2 z-10 text-ink/40 hover:text-plum"
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </Field>

                {error && (
                  <div className="text-xs text-coral bg-coral/10 border border-coral/20 rounded-lg px-3 py-2">
                    {error}
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer select-none group">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-line text-plum focus:ring-plum accent-plum cursor-pointer"
                    />
                    <span className="text-xs text-ink/70 group-hover:text-ink font-medium">Remember me</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => { setMode('reset-request'); setError(''); setResetEmail(email); }}
                    className="text-[11px] text-plum hover:underline font-medium"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="hv-lift w-full h-11 rounded-xl bg-plum text-white text-sm font-semibold hover:bg-grape shadow-sm hover:shadow-lift flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {loading ? 'Signing in...' : <>Sign in <ArrowRight className="w-4 h-4 hv-slide" /></>}
                </button>
              </form>

              <div className="mt-6 rounded-2xl border border-line bg-surface p-4 shadow-soft">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-ink">
                    <span className="w-6 h-6 rounded-lg bg-lilac text-plum flex items-center justify-center">
                      <Shield className="w-3.5 h-3.5" />
                    </span>
                    Demo Login Details
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEmail(DEMO_EMAIL);
                      setPassword(DEMO_PASSWORD);
                      setError('');
                    }}
                    className="text-[11px] font-semibold text-plum hover:underline"
                  >
                    Fill demo credentials
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-canvas border border-line px-3 py-2">
                    <div className="text-[10px] uppercase tracking-wide text-ink/50 font-medium">Clinic</div>
                    <div className="text-ink font-medium">{settings.clinicName || 'Crelosia'}</div>
                  </div>
                  <div className="rounded-lg bg-canvas border border-line px-3 py-2">
                    <div className="text-[10px] uppercase tracking-wide text-ink/50 font-medium">Role</div>
                    <div className="text-ink font-medium">Demo Admin (Full Access)</div>
                  </div>
                  <div className="rounded-lg bg-canvas border border-line px-3 py-2">
                    <div className="text-[10px] uppercase tracking-wide text-ink/50 font-medium">Email</div>
                    <div className="font-mono text-ink font-medium select-all">{DEMO_EMAIL}</div>
                  </div>
                  <div className="rounded-lg bg-canvas border border-line px-3 py-2">
                    <div className="text-[10px] uppercase tracking-wide text-ink/50 font-medium">Password</div>
                    <div className="font-mono text-ink font-medium select-all">{DEMO_PASSWORD}</div>
                  </div>
                </div>
              </div>
            </>
          )}

          {mode === 'reset-request' && (
            <>
              <button onClick={() => { setMode('login'); setError(''); }} className="hv-slide-parent flex items-center gap-1 text-xs text-ink/50 hover:text-plum transition-colors duration-200 mb-4">
                <ArrowLeft className="w-3.5 h-3.5 hv-slide-back" /> Back to sign in
              </button>
              <h2 className="text-xl font-bold text-ink">Reset your password</h2>
              <p className="text-sm text-ink/50 mt-1">Enter your email and we&apos;ll generate a reset token.</p>
              <form onSubmit={submitResetRequest} className="mt-6 space-y-4">
                <Field label="Email">
                  <Input
                    type="email"
                    icon={Mail}
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="you@example.invalid"
                  />
                </Field>
                {error && (
                  <div className="text-xs text-coral bg-coral/10 border border-coral/20 rounded-lg px-3 py-2">
                    {error}
                  </div>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="hv-lift w-full h-11 rounded-xl bg-plum text-white text-sm font-semibold hover:bg-grape shadow-sm hover:shadow-lift flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {loading ? 'Sending...' : <><KeyRound className="w-4 h-4" /> Request reset</>}
                </button>
              </form>
            </>
          )}

          {mode === 'reset-confirm' && (
            <>
              <button onClick={() => { setMode('login'); setError(''); }} className="hv-slide-parent flex items-center gap-1 text-xs text-ink/50 hover:text-plum transition-colors duration-200 mb-4">
                <ArrowLeft className="w-3.5 h-3.5 hv-slide-back" /> Back to sign in
              </button>
              <h2 className="text-xl font-bold text-ink">Set new password</h2>
              <p className="text-sm text-ink/50 mt-1">{resetMsg}</p>
              <form onSubmit={submitResetConfirm} className="mt-6 space-y-4">
                <Field label="New password" hint="Minimum 6 characters">
                  <Input
                    type="password"
                    icon={Lock}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min 6 characters"
                  />
                </Field>
                {error && (
                  <div className="text-xs text-coral bg-coral/10 border border-coral/20 rounded-lg px-3 py-2">
                    {error}
                  </div>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="hv-lift w-full h-11 rounded-xl bg-plum text-white text-sm font-semibold hover:bg-grape shadow-sm hover:shadow-lift flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {loading ? 'Resetting...' : <><KeyRound className="w-4 h-4" /> Reset password</>}
                </button>
              </form>
            </>
          )}
        </div>
    </div>
  );
}
