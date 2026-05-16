'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Sparkles, AlertCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';

type AuthMode = 'login' | 'signup' | 'magic';

export default function AuthPage() {
  const router = useRouter();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const supabase = useMemo(() => createClient(), []);

  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [magicSent, setMagicSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'magic') {
        const { error } = await supabase.auth.signInWithOtp({
          email,
          options: {
            emailRedirectTo: `${window.location.origin}/onboarding`,
          },
        });
        if (error) throw error;
        setMagicSent(true);
        setLoading(false);
        return;
      }

      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/onboarding`,
          },
        });
        if (error) throw error;
        // On sign up, redirect to onboarding
        router.push('/onboarding');
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        router.push('/discover');
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Algo salió mal. Intenta de nuevo.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-mesh-bg flex flex-col items-center justify-center px-4 py-12 max-w-md mx-auto">
      {/* Background glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[400px] h-[400px] rounded-full bg-mesh-violet/10 blur-[80px]" />
      </div>

      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 mb-12">
        <svg width="36" height="36" viewBox="0 0 44 44" fill="none">
          <circle cx="22" cy="22" r="22" fill="url(#authGrad)" />
          <circle cx="14" cy="14" r="3" fill="white" fillOpacity="0.9" />
          <circle cx="30" cy="14" r="3" fill="white" fillOpacity="0.9" />
          <circle cx="14" cy="30" r="3" fill="white" fillOpacity="0.9" />
          <circle cx="30" cy="30" r="3" fill="white" fillOpacity="0.9" />
          <circle cx="22" cy="22" r="4" fill="white" />
          <line x1="14" y1="14" x2="22" y2="22" stroke="white" strokeWidth="1.5" strokeOpacity="0.7" />
          <line x1="30" y1="14" x2="22" y2="22" stroke="white" strokeWidth="1.5" strokeOpacity="0.7" />
          <line x1="14" y1="30" x2="22" y2="22" stroke="white" strokeWidth="1.5" strokeOpacity="0.7" />
          <line x1="30" y1="30" x2="22" y2="22" stroke="white" strokeWidth="1.5" strokeOpacity="0.7" />
          <defs>
            <linearGradient id="authGrad" x1="0" y1="0" x2="44" y2="44">
              <stop stopColor="#7C3AED" />
              <stop offset="1" stopColor="#06B6D4" />
            </linearGradient>
          </defs>
        </svg>
        <span className="text-2xl font-black text-mesh-text">mesh</span>
      </Link>

      <AnimatePresence mode="wait">
        {magicSent ? (
          <motion.div
            key="magic-sent"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full text-center"
          >
            <div className="bg-mesh-card rounded-3xl border border-mesh-border p-10">
              <div className="text-6xl mb-6">📬</div>
              <h2 className="text-2xl font-black text-mesh-text mb-3">Revisa tu email</h2>
              <p className="text-mesh-muted leading-relaxed mb-6">
                Enviamos un link mágico a <strong className="text-mesh-text">{email}</strong>.
                Click en el link para entrar sin contraseña.
              </p>
              <button
                onClick={() => { setMagicSent(false); setMode('login'); }}
                className="text-mesh-violet-light text-sm hover:underline"
              >
                Usar contraseña en su lugar
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="auth-form"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full"
          >
            {/* Mode toggle */}
            <div className="bg-mesh-card rounded-2xl p-1 border border-mesh-border flex mb-6">
              {(['login', 'signup', 'magic'] as AuthMode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => { setMode(m); setError(''); }}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    mode === m
                      ? 'bg-gradient-to-r from-mesh-violet to-mesh-violet-light text-white shadow-lg'
                      : 'text-mesh-muted hover:text-mesh-text'
                  }`}
                >
                  {m === 'login' ? 'Entrar' : m === 'signup' ? 'Crear cuenta' : '✨ Magic Link'}
                </button>
              ))}
            </div>

            {/* Heading */}
            <div className="text-center mb-8">
              <h1 className="text-3xl font-black text-mesh-text mb-2">
                {mode === 'login' && 'Bienvenido de vuelta'}
                {mode === 'signup' && 'Únete a Mesh'}
                {mode === 'magic' && 'Acceso sin contraseña'}
              </h1>
              <p className="text-mesh-muted text-sm">
                {mode === 'magic'
                  ? 'Enviamos un link a tu email. Sin passwords.'
                  : 'Find your people. Do your thing.'}
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email */}
              <div>
                <label className="text-xs font-semibold text-mesh-muted uppercase tracking-wider mb-1.5 block">
                  Email
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-mesh-muted" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu@email.com"
                    required
                    className="w-full bg-mesh-card border border-mesh-border rounded-xl pl-10 pr-4 py-3.5 text-mesh-text placeholder-mesh-muted focus:outline-none focus:border-mesh-violet transition-colors"
                  />
                </div>
              </div>

              {/* Password (not for magic link) */}
              {mode !== 'magic' && (
                <div>
                  <label className="text-xs font-semibold text-mesh-muted uppercase tracking-wider mb-1.5 block">
                    Contraseña
                  </label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-mesh-muted" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={mode === 'signup' ? 'Mínimo 8 caracteres' : '••••••••'}
                      required
                      minLength={mode === 'signup' ? 8 : 1}
                      className="w-full bg-mesh-card border border-mesh-border rounded-xl pl-10 pr-12 py-3.5 text-mesh-text placeholder-mesh-muted focus:outline-none focus:border-mesh-violet transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-mesh-muted hover:text-mesh-text transition-colors"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              )}

              {/* Error message */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex items-center gap-2 px-4 py-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm"
                  >
                    <AlertCircle size={14} className="flex-shrink-0" />
                    <span>{error}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading || !email || (mode !== 'magic' && !password)}
                className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-mesh-violet to-mesh-violet-light text-white font-bold text-base rounded-2xl disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 active:scale-98 transition-all shadow-lg shadow-mesh-violet/30 mt-2"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    {mode === 'magic' && <Sparkles size={18} />}
                    {mode === 'login' && 'Entrar'}
                    {mode === 'signup' && 'Crear mi cuenta'}
                    {mode === 'magic' && 'Enviar magic link'}
                    {mode !== 'magic' && <ArrowRight size={18} />}
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-3 my-6">
              <div className="flex-1 h-px bg-mesh-border" />
              <span className="text-mesh-muted text-xs">o continúa con</span>
              <div className="flex-1 h-px bg-mesh-border" />
            </div>

            {/* OAuth buttons (Google) */}
            <button
              onClick={async () => {
                setLoading(true);
                await supabase.auth.signInWithOAuth({
                  provider: 'google',
                  options: { redirectTo: `${window.location.origin}/onboarding` },
                });
              }}
              className="w-full flex items-center justify-center gap-3 py-3.5 bg-mesh-card border border-mesh-border rounded-2xl text-mesh-text hover:border-mesh-violet/40 hover:bg-mesh-surface transition-all font-medium"
            >
              <svg width="18" height="18" viewBox="0 0 18 18">
                <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 01-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"/>
                <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z"/>
                <path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"/>
                <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"/>
              </svg>
              Continuar con Google
            </button>

            {/* Terms note */}
            <p className="text-center text-mesh-muted text-xs mt-6 leading-relaxed">
              Al continuar, aceptas nuestros{' '}
              <span className="text-mesh-violet-light cursor-pointer hover:underline">Términos</span>
              {' '}y{' '}
              <span className="text-mesh-violet-light cursor-pointer hover:underline">Política de Privacidad</span>.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
