'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronUp, Filter, ArrowLeft, MessageSquare, Users, Zap } from 'lucide-react';
import Link from 'next/link';
import { Suggestion, SuggestionStatus, SuggestionType, RoadmapColumn } from '@/types';

// ─── Kanban columns ──────────────────────────────────────────────────────────

const COLUMNS: RoadmapColumn[] = [
  {
    id: 'now',
    label: 'Ahora',
    emoji: '🔥',
    statuses: ['approved'],
    color: 'border-orange-500/40 bg-orange-500/5',
  },
  {
    id: 'next',
    label: 'Próximo',
    emoji: '📅',
    statuses: ['reviewing'],
    color: 'border-blue-500/40 bg-blue-500/5',
  },
  {
    id: 'planned',
    label: 'Planeado',
    emoji: '💡',
    statuses: ['pending'],
    color: 'border-mesh-violet/40 bg-mesh-violet/5',
  },
  {
    id: 'launched',
    label: 'Lanzado',
    emoji: '🚀',
    statuses: ['launched'],
    color: 'border-green-500/40 bg-green-500/5',
  },
  {
    id: 'wontdo',
    label: 'No por ahora',
    emoji: '❌',
    statuses: ['wontdo', 'rejected'],
    color: 'border-mesh-border bg-mesh-surface/50',
  },
];

// ─── Mock data (replace with Supabase in production) ─────────────────────────

const MOCK_SUGGESTIONS: Suggestion[] = [
  {
    id: 'r1',
    user_id: null,
    type: 'feature',
    title: 'Modo grupo para salir en crew',
    description: 'Poder hacer match en grupo. Que tu crew entera pueda conectar con otra crew que comparte intereses.',
    use_case: 'Para organizar salidas entre grupos de amigos que se conocieron en Mesh.',
    votes_count: 234,
    status: 'approved',
    admin_notes: null,
    roadmap_priority: 1,
    is_anonymous: false,
    created_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    has_voted: false,
  },
  {
    id: 'r2',
    user_id: null,
    type: 'interest',
    title: 'Categoría: Skateboarding',
    description: 'Para conectar con skaters locales y organizar sesiones en skateparks.',
    use_case: 'Encontrar gente con quien skatar en mi ciudad sin ser toxico.',
    votes_count: 189,
    status: 'approved',
    admin_notes: null,
    roadmap_priority: 2,
    is_anonymous: false,
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    has_voted: true,
  },
  {
    id: 'r3',
    user_id: null,
    type: 'feature',
    title: 'Verificación de perfil con video',
    description: 'Un video corto de 10 segundos que verifique que el perfil es una persona real.',
    use_case: 'Más confianza al conectar con extraños.',
    votes_count: 156,
    status: 'reviewing',
    admin_notes: 'Estamos evaluando integración con servicios de KYC. ETA Q3.',
    roadmap_priority: 2,
    is_anonymous: false,
    created_at: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(),
    has_voted: false,
  },
  {
    id: 'r4',
    user_id: null,
    type: 'interest',
    title: 'Categoría: Intercambio de idiomas',
    description: 'Intercambio entre nativos de diferentes idiomas.',
    use_case: 'Practicar inglés con un nativo mientras le enseño español.',
    votes_count: 312,
    status: 'launched',
    admin_notes: '✅ Disponible como "Idiomas" en la app',
    roadmap_priority: null,
    is_anonymous: false,
    created_at: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
    has_voted: false,
  },
  {
    id: 'r5',
    user_id: null,
    type: 'interest',
    title: 'Categoría: Tarot y esoterismo',
    description: 'Para conectar con personas interesadas en tarot, cartas, lectura de energías.',
    use_case: null,
    votes_count: 45,
    status: 'pending',
    admin_notes: null,
    roadmap_priority: null,
    is_anonymous: false,
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    has_voted: false,
  },
  {
    id: 'r6',
    user_id: null,
    type: 'feature',
    title: 'Eventos presenciales organizados por Mesh',
    description: 'Que Mesh organice meetups oficiales por ciudad y categoría.',
    use_case: 'Un gaming night o BBQ competition con toda la comunidad local.',
    votes_count: 428,
    status: 'approved',
    admin_notes: 'Piloto en CDMX Q2 2025. ¡Pronto más detalles!',
    roadmap_priority: 3,
    is_anonymous: false,
    created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    has_voted: false,
  },
  {
    id: 'r7',
    user_id: null,
    type: 'interest',
    title: 'Categoría: Astrofísica y ciencia',
    description: 'Para conectar con entusiastas de la ciencia, astronomía y astrofísica.',
    use_case: null,
    votes_count: 12,
    status: 'pending',
    admin_notes: null,
    roadmap_priority: null,
    is_anonymous: false,
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    has_voted: false,
  },
  {
    id: 'r8',
    user_id: null,
    type: 'improvement',
    title: 'Perfil más detallado con videos cortos',
    description: 'Poder agregar un video corto de 15s al perfil, como un reel de quién eres.',
    use_case: null,
    votes_count: 203,
    status: 'wontdo',
    admin_notes: 'En evaluación para v2. La identidad visual de Mesh es de fotos por ahora.',
    roadmap_priority: null,
    is_anonymous: false,
    created_at: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
    has_voted: false,
  },
  {
    id: 'r9',
    user_id: null,
    type: 'feature',
    title: 'Modo romántico opcional',
    description: 'Un toggle para habilitar conexiones románticas, tipo "dating mode" opt-in.',
    use_case: 'Quiero conocer a alguien especial que comparta mis mismos intereses.',
    votes_count: 341,
    status: 'reviewing',
    admin_notes: 'Evaluando implicaciones de seguridad y moderación.',
    roadmap_priority: 2,
    is_anonymous: false,
    created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    has_voted: false,
  },
  {
    id: 'r10',
    user_id: null,
    type: 'feature',
    title: 'Notificaciones de misiones cercanas',
    description: 'Alertas cuando hay una misión cerca de tu ubicación que coincide con tus intereses.',
    use_case: 'No quiero perderme un BBQ en mi zona.',
    votes_count: 178,
    status: 'approved',
    admin_notes: null,
    roadmap_priority: 1,
    is_anonymous: false,
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    has_voted: false,
  },
];

// ─── Helper ───────────────────────────────────────────────────────────────────

const TYPE_LABELS: Record<SuggestionType, string> = {
  interest: 'Interés',
  feature: 'Feature',
  improvement: 'Mejora',
  bug: 'Bug',
};

const TYPE_COLORS: Record<SuggestionType, string> = {
  interest: 'bg-fuchsia-500/20 text-fuchsia-400 border-fuchsia-500/30',
  feature: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  improvement: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  bug: 'bg-red-500/20 text-red-400 border-red-500/30',
};

// ─── RoadmapCard ──────────────────────────────────────────────────────────────

function RoadmapCard({
  suggestion,
  onVote,
}: {
  suggestion: Suggestion;
  onVote: (id: string) => void;
}) {
  const [optimisticVoted, setOptimisticVoted] = useState(suggestion.has_voted);
  const [optimisticCount, setOptimisticCount] = useState(suggestion.votes_count);

  const handleVote = () => {
    const newVoted = !optimisticVoted;
    setOptimisticVoted(newVoted);
    setOptimisticCount((c) => (newVoted ? c + 1 : c - 1));
    onVote(suggestion.id);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-mesh-card rounded-2xl border border-mesh-border p-4 mb-3 hover:border-mesh-violet/30 transition-colors"
    >
      {/* Type + Community badge */}
      <div className="flex items-center gap-1.5 flex-wrap mb-2">
        <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${TYPE_COLORS[suggestion.type]}`}>
          {TYPE_LABELS[suggestion.type]}
        </span>
        {suggestion.votes_count > 100 && (
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-mesh-violet/15 border border-mesh-violet/30 text-mesh-violet-light font-medium flex items-center gap-1">
            <Users size={8} />
            Community ★
          </span>
        )}
        {suggestion.status === 'launched' && (
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-500/20 border border-green-500/30 text-green-400 font-medium">
            ✅ Live
          </span>
        )}
        {suggestion.roadmap_priority === 1 && (
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-500/20 border border-orange-500/30 text-orange-400 font-medium flex items-center gap-1">
            <Zap size={8} />
            En progreso
          </span>
        )}
      </div>

      {/* Title */}
      <h4 className="font-bold text-mesh-text text-sm mb-1 leading-snug">{suggestion.title}</h4>

      {/* Description */}
      {suggestion.description && (
        <p className="text-mesh-muted text-xs leading-relaxed mb-2 line-clamp-2">
          {suggestion.description}
        </p>
      )}

      {/* Admin notes */}
      {suggestion.admin_notes && (
        <div className="bg-mesh-surface rounded-lg px-3 py-2 border border-mesh-border mb-3">
          <div className="text-[10px] font-semibold text-mesh-muted uppercase tracking-wider mb-0.5">Nota del equipo</div>
          <p className="text-xs text-mesh-text">{suggestion.admin_notes}</p>
        </div>
      )}

      {/* Progress bar for priority 1 */}
      {suggestion.roadmap_priority === 1 && (
        <div className="mb-3">
          <div className="flex justify-between text-[10px] text-mesh-muted mb-1">
            <span>Progreso estimado</span>
            <span>40%</span>
          </div>
          <div className="h-1.5 bg-mesh-surface rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: '40%' }}
              transition={{ delay: 0.5, duration: 0.8, ease: 'easeOut' }}
              className="h-full bg-gradient-to-r from-orange-500 to-amber-400 rounded-full"
            />
          </div>
        </div>
      )}

      {/* Footer: vote + date */}
      <div className="flex items-center justify-between">
        <button
          onClick={handleVote}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 ${
            optimisticVoted
              ? 'bg-mesh-violet text-white shadow-lg shadow-mesh-violet/30'
              : 'bg-mesh-surface border border-mesh-border text-mesh-muted hover:border-mesh-violet/50 hover:text-mesh-text'
          }`}
        >
          <ChevronUp size={13} className={optimisticVoted ? 'text-white' : ''} />
          <span>{optimisticCount}</span>
        </button>

        <span className="text-[10px] text-mesh-muted">
          {new Date(suggestion.created_at).toLocaleDateString('es', { day: 'numeric', month: 'short' })}
        </span>
      </div>
    </motion.div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function RoadmapPage() {
  const [suggestions, setSuggestions] = useState<Suggestion[]>(MOCK_SUGGESTIONS);
  const [typeFilter, setTypeFilter] = useState<SuggestionType | 'all'>('all');
  const [loading, setLoading] = useState(false);

  // Try to load from API (falls back to mock if unauthenticated)
  useEffect(() => {
    const fetchSuggestions = async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/suggestions');
        if (res.ok) {
          const data = await res.json();
          if (data.suggestions?.length > 0) {
            setSuggestions(data.suggestions);
          }
        }
      } catch {
        // Use mock data
      } finally {
        setLoading(false);
      }
    };

    fetchSuggestions();
  }, []);

  const handleVote = async (id: string) => {
    const suggestion = suggestions.find((s) => s.id === id);
    if (!suggestion) return;

    const action = suggestion.has_voted ? 'unvote' : 'vote';

    // Optimistic update
    setSuggestions((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              has_voted: !s.has_voted,
              votes_count: s.has_voted ? s.votes_count - 1 : s.votes_count + 1,
            }
          : s
      )
    );

    try {
      await fetch('/api/suggestions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ suggestion_id: id, action }),
      });
    } catch {
      // Revert on failure
      setSuggestions((prev) =>
        prev.map((s) =>
          s.id === id
            ? {
                ...s,
                has_voted: suggestion.has_voted,
                votes_count: suggestion.votes_count,
              }
            : s
        )
      );
    }
  };

  const filteredSuggestions = suggestions.filter(
    (s) => typeFilter === 'all' || s.type === typeFilter
  );

  const getSuggestionsForColumn = (column: RoadmapColumn) =>
    filteredSuggestions
      .filter((s) => column.statuses.includes(s.status))
      .sort((a, b) => {
        if (a.roadmap_priority && b.roadmap_priority) return a.roadmap_priority - b.roadmap_priority;
        if (a.roadmap_priority) return -1;
        if (b.roadmap_priority) return 1;
        return b.votes_count - a.votes_count;
      });

  const totalVotes = suggestions.reduce((sum, s) => sum + s.votes_count, 0);

  return (
    <div className="min-h-screen bg-mesh-bg">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-mesh-bg/90 backdrop-blur-sm border-b border-mesh-border">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center gap-4 py-4">
            <Link
              href="/"
              className="flex items-center gap-1.5 text-mesh-muted hover:text-mesh-text transition-colors text-sm"
            >
              <ArrowLeft size={16} />
              <span className="hidden sm:inline">Volver</span>
            </Link>

            <div className="flex-1">
              <h1 className="text-lg font-black text-mesh-text leading-tight">
                🗺️ Roadmap público
              </h1>
              <p className="text-mesh-muted text-xs">
                {totalVotes.toLocaleString()} votos · {suggestions.length} sugerencias
              </p>
            </div>

            <Link
              href="/suggest"
              className="flex items-center gap-1.5 px-3 py-2 bg-gradient-to-r from-mesh-violet to-mesh-violet-light text-white text-sm font-semibold rounded-xl hover:opacity-90 transition-all"
            >
              <MessageSquare size={14} />
              Sugerir
            </Link>
          </div>

          {/* Type filter */}
          <div className="flex gap-2 overflow-x-auto pb-3 scrollbar-hide">
            {(['all', 'interest', 'feature', 'improvement', 'bug'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  typeFilter === t
                    ? 'bg-mesh-violet text-white'
                    : 'bg-mesh-card border border-mesh-border text-mesh-muted hover:text-mesh-text'
                }`}
              >
                {t === 'all' ? '✨ Todo' :
                 t === 'interest' ? '🌟 Intereses' :
                 t === 'feature' ? '⚡ Features' :
                 t === 'improvement' ? '🔧 Mejoras' :
                 '🐛 Bugs'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Kanban board */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Desktop: horizontal scroll kanban */}
        <div className="flex gap-4 overflow-x-auto pb-6 scrollbar-hide">
          {COLUMNS.map((column) => {
            const cards = getSuggestionsForColumn(column);
            return (
              <div
                key={column.id}
                className="flex-shrink-0 w-72"
              >
                {/* Column header */}
                <div className={`rounded-2xl border p-3 mb-3 ${column.color}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{column.emoji}</span>
                      <span className="font-black text-mesh-text">{column.label}</span>
                    </div>
                    <span className="text-xs font-bold text-mesh-muted bg-mesh-surface px-2 py-0.5 rounded-full">
                      {cards.length}
                    </span>
                  </div>
                </div>

                {/* Cards */}
                <AnimatePresence>
                  {loading && cards.length === 0 ? (
                    <div className="space-y-3">
                      {[1, 2].map((i) => (
                        <div key={i} className="bg-mesh-card rounded-2xl border border-mesh-border p-4 animate-pulse">
                          <div className="h-3 bg-mesh-border rounded w-1/3 mb-2" />
                          <div className="h-4 bg-mesh-border rounded w-3/4 mb-1" />
                          <div className="h-3 bg-mesh-border rounded w-full mb-3" />
                          <div className="h-3 bg-mesh-border rounded w-1/4" />
                        </div>
                      ))}
                    </div>
                  ) : cards.length === 0 ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="rounded-2xl border border-dashed border-mesh-border p-6 text-center"
                    >
                      <p className="text-mesh-muted text-xs">Nada aquí todavía</p>
                    </motion.div>
                  ) : (
                    cards.map((s) => (
                      <RoadmapCard key={s.id} suggestion={s} onVote={handleVote} />
                    ))
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Mobile: vertical stacked (visible only on small screens) */}
        <div className="md:hidden space-y-6">
          {COLUMNS.map((column) => {
            const cards = getSuggestionsForColumn(column);
            if (cards.length === 0) return null;
            return (
              <div key={`mobile-${column.id}`}>
                <div className={`rounded-2xl border p-3 mb-3 ${column.color}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{column.emoji}</span>
                      <span className="font-black text-mesh-text">{column.label}</span>
                    </div>
                    <span className="text-xs font-bold text-mesh-muted">{cards.length}</span>
                  </div>
                </div>
                {cards.map((s) => (
                  <RoadmapCard key={`mobile-${s.id}`} suggestion={s} onVote={handleVote} />
                ))}
              </div>
            );
          })}
        </div>

        {/* Community stats */}
        <div className="mt-8 grid grid-cols-3 gap-4 max-w-lg">
          <div className="bg-mesh-card rounded-2xl border border-mesh-border p-4 text-center">
            <div className="text-2xl font-black text-mesh-violet-light">{suggestions.length}</div>
            <div className="text-[11px] text-mesh-muted">sugerencias</div>
          </div>
          <div className="bg-mesh-card rounded-2xl border border-mesh-border p-4 text-center">
            <div className="text-2xl font-black text-mesh-cyan">{totalVotes.toLocaleString()}</div>
            <div className="text-[11px] text-mesh-muted">votos totales</div>
          </div>
          <div className="bg-mesh-card rounded-2xl border border-mesh-border p-4 text-center">
            <div className="text-2xl font-black text-green-400">
              {suggestions.filter((s) => s.status === 'launched').length}
            </div>
            <div className="text-[11px] text-mesh-muted">lanzados</div>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-8 text-center">
          <p className="text-mesh-muted text-sm mb-3">¿Tienes una idea que no ves aquí?</p>
          <Link
            href="/suggest"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-mesh-violet to-mesh-violet-light text-white font-bold rounded-2xl hover:opacity-90 transition-all shadow-lg shadow-mesh-violet/20"
          >
            <MessageSquare size={16} />
            Sugerir algo nuevo
          </Link>
        </div>
      </div>
    </div>
  );
}
