'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Lock, Unlock, ChevronRight } from 'lucide-react';
import BottomNav from '@/components/BottomNav';
import { MOCK_CREWS } from '@/lib/mock-data';
import { Crew } from '@/types';

function CrewCard({ crew, onJoin }: { crew: Crew; onJoin: () => void }) {
  const [joined, setJoined] = useState(false);
  const fillPercent = (crew.members / crew.maxMembers) * 100;

  return (
    <motion.div
      whileHover={{ y: -2 }}
      className="bg-mesh-card rounded-2xl border border-mesh-border overflow-hidden hover:border-mesh-violet/40 transition-all duration-200"
    >
      {/* Color bar */}
      <div className={`h-1.5 bg-gradient-to-r ${crew.interest.color}`} />

      <div className="p-5">
        {/* Header */}
        <div className="flex items-start gap-3 mb-3">
          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${crew.interest.color} flex items-center justify-center text-2xl flex-shrink-0 shadow-lg`}>
            {crew.interest.emoji}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-bold text-mesh-text text-base leading-tight">{crew.name}</h3>
              <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${
                crew.isOpen
                  ? 'bg-green-500/15 text-green-400 border border-green-500/25'
                  : 'bg-mesh-muted/15 text-mesh-muted border border-mesh-border'
              }`}>
                {crew.isOpen ? <Unlock size={9} /> : <Lock size={9} />}
                {crew.isOpen ? 'Abierto' : 'Cerrado'}
              </div>
            </div>
            <span className={`text-xs px-2 py-0.5 rounded-full bg-gradient-to-r ${crew.interest.color} text-white font-medium`}>
              {crew.interest.name}
            </span>
          </div>
        </div>

        {/* Description */}
        <p className="text-mesh-muted text-sm leading-relaxed mb-4 line-clamp-2">
          {crew.description}
        </p>

        {/* Members */}
        <div className="mb-3">
          <div className="flex items-center justify-between text-xs text-mesh-muted mb-1.5">
            <div className="flex items-center gap-1">
              <Users size={11} />
              <span>{crew.members} miembros</span>
            </div>
            <span>{crew.members}/{crew.maxMembers}</span>
          </div>
          <div className="h-1.5 w-full bg-mesh-surface rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${crew.interest.color} transition-all duration-500`}
              style={{ width: `${fillPercent}%` }}
            />
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {crew.tags.map((tag) => (
            <span
              key={tag}
              className="text-[10px] px-2 py-0.5 rounded-full bg-mesh-surface text-mesh-muted border border-mesh-border"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={() => {
              if (crew.isOpen) {
                setJoined(!joined);
                if (!joined) onJoin();
              }
            }}
            disabled={!crew.isOpen}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-semibold transition-all active:scale-95 ${
              !crew.isOpen
                ? 'bg-mesh-surface border border-mesh-border text-mesh-muted cursor-not-allowed'
                : joined
                ? 'bg-green-500/20 border border-green-500/40 text-green-400'
                : `bg-gradient-to-r ${crew.interest.color} text-white hover:opacity-90`
            }`}
          >
            {!crew.isOpen ? (
              <>
                <Lock size={13} />
                Solicitar acceso
              </>
            ) : joined ? (
              '✓ En el crew'
            ) : (
              'Unirme'
            )}
          </button>
          <button className="px-3 py-2.5 rounded-xl bg-mesh-surface border border-mesh-border text-mesh-muted hover:text-mesh-text hover:border-mesh-violet/40 transition-all">
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export default function CrewsPage() {
  const [joinedCount, setJoinedCount] = useState(0);

  return (
    <div className="min-h-screen bg-mesh-bg flex flex-col max-w-md mx-auto">
      {/* Header */}
      <div className="px-5 pt-12 pb-4">
        <div className="flex items-center justify-between mb-1">
          <h1 className="text-2xl font-black text-mesh-text">Crews</h1>
          {joinedCount > 0 && (
            <span className="text-xs font-medium text-mesh-violet-light bg-mesh-violet/15 px-2 py-0.5 rounded-full border border-mesh-violet/25">
              {joinedCount} crews joined
            </span>
          )}
        </div>
        <p className="text-mesh-muted text-sm">Comunidades activas por interés</p>
      </div>

      {/* Featured crew banner */}
      <div className="px-5 mb-4">
        <div className="relative bg-gradient-to-r from-mesh-violet to-mesh-cyan rounded-2xl p-4 overflow-hidden">
          <div className="absolute top-0 right-0 text-8xl opacity-20">🤖</div>
          <div className="relative">
            <div className="text-xs font-bold text-white/60 uppercase tracking-wider mb-1">Destacado</div>
            <h3 className="text-lg font-black text-white">AI Builders LATAM</h3>
            <p className="text-white/70 text-xs mb-3">La crew más activa esta semana · 203 miembros</p>
            <button className="px-4 py-1.5 bg-white text-mesh-violet font-bold text-xs rounded-lg hover:bg-white/90 transition-colors">
              Ver crew →
            </button>
          </div>
        </div>
      </div>

      {/* Crews list */}
      <div className="flex-1 overflow-y-auto px-4 pb-28 space-y-4">
        <p className="text-xs text-mesh-muted px-1">{MOCK_CREWS.length} crews activos</p>
        {MOCK_CREWS.map((crew, i) => (
          <motion.div
            key={crew.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
          >
            <CrewCard crew={crew} onJoin={() => setJoinedCount((c) => c + 1)} />
          </motion.div>
        ))}
      </div>

      <BottomNav />
    </div>
  );
}
