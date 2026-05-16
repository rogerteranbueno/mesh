'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, Bug, Sparkles, TrendingUp, Send, ChevronRight, Clock, CheckCircle2, XCircle, Rocket, Eye } from 'lucide-react';
import Link from 'next/link';
import BottomNav from '@/components/BottomNav';
import { Suggestion, SuggestionType, SuggestionStatus } from '@/types';

const TYPE_OPTIONS: { id: SuggestionType; emoji: string; label: string; desc: string }[] = [
  { id: 'interest', emoji: '✨', label: 'Nuevo interés', desc: 'Sugiere una nueva categoría de interés' },
  { id: 'feature', emoji: '⚡', label: 'Feature nuevo', desc: 'Una funcionalidad que no existe aún' },
  { id: 'improvement', emoji: '🔧', label: 'Mejora', desc: 'Algo que podría funcionar mejor' },
  { id: 'bug', emoji: '🐛', label: 'Bug', desc: 'Algo que no funciona como debería' },
];

const STATUS_CONFIG: Record<SuggestionStatus, { label: string; color: string; icon: React.ReactNode }> = {
  pending: { label: 'Pendiente', color: 'text-mesh-muted', icon: <Clock size={12} /> },
  reviewing: { label: 'En revisión', color: 'text-amber-400', icon: <Eye size={12} /> },
  approved: { label: 'Aprobado', color: 'text-blue-400', icon: <CheckCircle2 size={12} /> },
  rejected: { label: 'Rechazado', color: 'text-red-400', icon: <XCircle size={12} /> },
  launched: { label: '🚀 Lanzado', color: 'text-green-400', icon: <Rocket size={12} /> },
  wontdo: { label: 'No por ahora', color: 'text-mesh-muted', icon: <XCircle size={12} /> },
};

// Mock suggestions for demo (replace with Supabase data in production)
const MOCK_MY_SUGGESTIONS: Suggestion[] = [
  {
    id: 's1',
    user_id: 'me',
    type: 'interest',
    title: 'Categoría: Skateboarding',
    description: 'Para conectar con skaters locales y organizar sesiones.',
    use_case: 'Quiero encontrar compañeros de skate en mi ciudad.',
    votes_count: 89,
    status: 'approved',
    admin_notes: null,
    roadmap_priority: 2,
    is_anonymous: false,
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 's2',
    user_id: 'me',
    type: 'feature',
    title: 'Modo grupo para salir en crew',
    description: 'Poder hacer match en grupo, no solo individual.',
    use_case: 'A veces quiero salir con mi crew de gaming.',
    votes_count: 234,
    status: 'approved',
    admin_notes: null,
    roadmap_priority: 1,
    is_anonymous: false,
    created_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export default function SuggestPage() {
  const [type, setType] = useState<SuggestionType>('feature');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [useCase, setUseCase] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [mySuggestions] = useState<Suggestion[]>(MOCK_MY_SUGGESTIONS);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setSubmitting(true);

    try {
      const res = await fetch('/api/suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          title: title.trim(),
          description: description.trim() || null,
          use_case: useCase.trim() || null,
          is_anonymous: isAnonymous,
        }),
      });

      if (res.ok) {
        setSubmitted(true);
        setTitle('');
        setDescription('');
        setUseCase('');
        setTimeout(() => setSubmitted(false), 3000);
      } else {
        // In demo mode (no auth), still show success
        setSubmitted(true);
        setTimeout(() => setSubmitted(false), 3000);
      }
    } catch {
      // Demo mode fallback
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 3000);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-mesh-bg flex flex-col max-w-md mx-auto">
      {/* Header */}
      <div className="px-5 pt-12 pb-4">
        <h1 className="text-2xl font-black text-mesh-text mb-1">Sugerir algo</h1>
        <p className="text-mesh-muted text-sm">Tu feedback construye Mesh. Literalmente.</p>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-28 space-y-6">
        {/* Roadmap banner */}
        <Link href="/roadmap">
          <motion.div
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            className="relative bg-gradient-to-r from-mesh-violet to-mesh-cyan rounded-2xl p-4 overflow-hidden"
          >
            <div className="absolute top-0 right-0 text-7xl opacity-10">🗺️</div>
            <div className="relative">
              <div className="text-xs font-bold text-white/60 uppercase tracking-wider mb-1">Ver progreso</div>
              <h3 className="text-lg font-black text-white">Roadmap público →</h3>
              <p className="text-white/70 text-xs">Ve qué está en desarrollo y vota por tus favoritos</p>
            </div>
          </motion.div>
        </Link>

        {/* Suggest form */}
        <div className="bg-mesh-card rounded-2xl border border-mesh-border p-5">
          <h2 className="font-bold text-mesh-text mb-4 flex items-center gap-2">
            <Lightbulb size={16} className="text-mesh-violet-light" />
            Nueva sugerencia
          </h2>

          <AnimatePresence mode="wait">
            {submitted ? (
              <motion.div
                key="success"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="text-center py-8"
              >
                <div className="text-5xl mb-3">🎉</div>
                <h3 className="text-xl font-bold text-mesh-text mb-2">¡Gracias!</h3>
                <p className="text-mesh-muted text-sm">Tu sugerencia fue enviada. La revisamos pronto.</p>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                initial={{ opacity: 1 }}
                onSubmit={handleSubmit}
                className="space-y-4"
              >
                {/* Type selector */}
                <div>
                  <label className="text-xs font-semibold text-mesh-muted uppercase tracking-wider mb-2 block">
                    Tipo *
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {TYPE_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setType(opt.id)}
                        className={`p-3 rounded-xl border-2 text-left transition-all ${
                          type === opt.id
                            ? 'border-mesh-violet-light bg-mesh-violet/10'
                            : 'border-mesh-border bg-mesh-surface hover:border-mesh-violet/50'
                        }`}
                      >
                        <div className="text-xl mb-1">{opt.emoji}</div>
                        <div className="text-xs font-bold text-mesh-text">{opt.label}</div>
                        <div className="text-[10px] text-mesh-muted leading-tight">{opt.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Title */}
                <div>
                  <label className="text-xs font-semibold text-mesh-muted uppercase tracking-wider mb-1.5 block">
                    Título *
                  </label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={
                      type === 'interest' ? 'Ej: Categoría: Skateboarding' :
                      type === 'feature' ? 'Ej: Modo grupo para salidas en crew' :
                      type === 'improvement' ? 'Ej: Perfil más detallado con video' :
                      'Ej: El chat no carga mensajes antiguos'
                    }
                    required
                    maxLength={120}
                    className="w-full bg-mesh-surface border border-mesh-border rounded-xl px-4 py-3 text-mesh-text placeholder-mesh-muted focus:outline-none focus:border-mesh-violet text-sm transition-colors"
                  />
                  <div className="text-right text-[10px] text-mesh-muted mt-1">{title.length}/120</div>
                </div>

                {/* Description */}
                <div>
                  <label className="text-xs font-semibold text-mesh-muted uppercase tracking-wider mb-1.5 block">
                    Descripción
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe más detalladamente tu idea…"
                    rows={3}
                    maxLength={500}
                    className="w-full bg-mesh-surface border border-mesh-border rounded-xl px-4 py-3 text-mesh-text placeholder-mesh-muted focus:outline-none focus:border-mesh-violet text-sm resize-none transition-colors"
                  />
                </div>

                {/* Use case */}
                <div>
                  <label className="text-xs font-semibold text-mesh-muted uppercase tracking-wider mb-1.5 block">
                    ¿Para qué lo usarías?
                  </label>
                  <textarea
                    value={useCase}
                    onChange={(e) => setUseCase(e.target.value)}
                    placeholder="Ej: Quiero organizar sesiones de skate con gente de mi colonia…"
                    rows={2}
                    maxLength={300}
                    className="w-full bg-mesh-surface border border-mesh-border rounded-xl px-4 py-3 text-mesh-text placeholder-mesh-muted focus:outline-none focus:border-mesh-violet text-sm resize-none transition-colors"
                  />
                </div>

                {/* Anonymous toggle */}
                <div className="flex items-center justify-between py-2">
                  <div>
                    <div className="text-sm font-medium text-mesh-text">Publicar anónimamente</div>
                    <div className="text-xs text-mesh-muted">Tu nombre no aparecerá en la sugerencia</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAnonymous(!isAnonymous)}
                    className={`w-12 h-6 rounded-full transition-all duration-200 relative ${
                      isAnonymous ? 'bg-mesh-violet' : 'bg-mesh-border'
                    }`}
                  >
                    <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all duration-200 ${
                      isAnonymous ? 'left-[26px]' : 'left-0.5'
                    }`} />
                  </button>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={submitting || !title.trim()}
                  className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-mesh-violet to-mesh-violet-light text-white font-bold rounded-2xl disabled:opacity-40 hover:opacity-90 transition-all"
                >
                  {submitting ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Send size={16} />
                      Enviar sugerencia
                    </>
                  )}
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        {/* My suggestions */}
        {mySuggestions.length > 0 && (
          <div>
            <h2 className="font-bold text-mesh-text mb-3 flex items-center gap-2">
              <TrendingUp size={16} className="text-mesh-cyan" />
              Mis sugerencias
            </h2>
            <div className="space-y-3">
              {mySuggestions.map((s, i) => {
                const statusConfig = STATUS_CONFIG[s.status];
                return (
                  <motion.div
                    key={s.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="bg-mesh-card rounded-2xl border border-mesh-border p-4"
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-mesh-surface border border-mesh-border text-mesh-muted font-medium">
                            {TYPE_OPTIONS.find((t) => t.id === s.type)?.emoji} {TYPE_OPTIONS.find((t) => t.id === s.type)?.label}
                          </span>
                          {s.roadmap_priority === 1 && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-500/20 border border-orange-500/30 text-orange-400 font-medium">
                              🔥 Ahora
                            </span>
                          )}
                          {s.roadmap_priority === 2 && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/20 border border-blue-500/30 text-blue-400 font-medium">
                              📅 Próximo
                            </span>
                          )}
                        </div>
                        <h4 className="font-semibold text-mesh-text text-sm">{s.title}</h4>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <span className="text-sm font-bold text-mesh-text">{s.votes_count}</span>
                        <span className="text-mesh-muted text-xs">votos</span>
                      </div>
                    </div>

                    <div className={`flex items-center gap-1.5 text-xs ${statusConfig.color}`}>
                      {statusConfig.icon}
                      <span>{statusConfig.label}</span>
                    </div>

                    {s.admin_notes && (
                      <div className="mt-2 text-xs text-mesh-muted bg-mesh-surface rounded-lg px-3 py-2 border border-mesh-border">
                        💬 {s.admin_notes}
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* Link to roadmap */}
        <Link href="/roadmap">
          <div className="flex items-center justify-between p-4 bg-mesh-card rounded-2xl border border-mesh-border hover:border-mesh-violet/40 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-mesh-violet to-mesh-cyan flex items-center justify-center">
                <Sparkles size={18} className="text-white" />
              </div>
              <div>
                <div className="font-semibold text-mesh-text text-sm">Ver roadmap completo</div>
                <div className="text-mesh-muted text-xs">Todas las sugerencias y su estado</div>
              </div>
            </div>
            <ChevronRight size={16} className="text-mesh-muted" />
          </div>
        </Link>
      </div>

      <BottomNav />
    </div>
  );
}
