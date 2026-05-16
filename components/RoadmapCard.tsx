'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronUp, Users, Zap } from 'lucide-react';
import { Suggestion, SuggestionType } from '@/types';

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

interface RoadmapCardProps {
  suggestion: Suggestion;
  onVote?: (id: string) => void;
  isLoggedIn?: boolean;
}

export default function RoadmapCard({ suggestion, onVote, isLoggedIn = false }: RoadmapCardProps) {
  const [voted, setVoted] = useState(suggestion.has_voted ?? false);
  const [voteCount, setVoteCount] = useState(suggestion.votes_count);
  const [showLoginTip, setShowLoginTip] = useState(false);

  const handleVoteClick = () => {
    if (!isLoggedIn) {
      setShowLoginTip(true);
      setTimeout(() => setShowLoginTip(false), 2000);
      return;
    }

    const newVoted = !voted;
    setVoted(newVoted);
    setVoteCount((c) => (newVoted ? c + 1 : c - 1));
    onVote?.(suggestion.id);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-mesh-card rounded-2xl border border-mesh-border p-4 mb-3 hover:border-mesh-violet/30 transition-colors relative"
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
          <div className="text-[10px] font-semibold text-mesh-muted uppercase tracking-wider mb-0.5">
            Nota del equipo
          </div>
          <p className="text-xs text-mesh-text">{suggestion.admin_notes}</p>
        </div>
      )}

      {/* Progress bar */}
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
        <div className="relative">
          <button
            onClick={handleVoteClick}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 ${
              voted
                ? 'bg-mesh-violet text-white shadow-lg shadow-mesh-violet/30'
                : 'bg-mesh-surface border border-mesh-border text-mesh-muted hover:border-mesh-violet/50 hover:text-mesh-text'
            }`}
          >
            <ChevronUp size={13} className={voted ? 'text-white' : ''} />
            <span>{voteCount}</span>
          </button>

          {showLoginTip && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute bottom-full left-0 mb-2 px-3 py-1.5 bg-mesh-card border border-mesh-border rounded-xl text-xs text-mesh-text whitespace-nowrap shadow-lg"
            >
              Inicia sesión para votar →
            </motion.div>
          )}
        </div>

        <span className="text-[10px] text-mesh-muted">
          {new Date(suggestion.created_at).toLocaleDateString('es', {
            day: 'numeric',
            month: 'short',
          })}
        </span>
      </div>
    </motion.div>
  );
}
