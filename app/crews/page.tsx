'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Lock, Unlock, ChevronRight } from 'lucide-react';
import BottomNav from '@/components/BottomNav';
import { MOCK_CREWS } from '@/lib/mock-data';
import { Crew, Interest } from '@/types';
import { createClient } from '@/lib/supabase/client';
import { ALL_INTERESTS } from '@/lib/interests';

function dbToCrew(c: Record<string, unknown>): Crew {
  const dbInterest = c.interest as Record<string, unknown> | null;
  let interest: Interest = { id: 'general', name: 'General', emoji: '✨', color: 'from-mesh-violet to-mesh-cyan' };

  if (dbInterest) {
    const slug = dbInterest.slug as string;
    const local = ALL_INTERESTS.find((i) => i.id === slug);
    interest = local || {
      id: slug || (dbInterest.id as string),
      name: (dbInterest.name as string) || slug,
      emoji: (dbInterest.emoji as string) || '✨',
      color: 'from-mesh-violet to-mesh-cyan',
    };
  }

  const membersData = c.members as Array<{ count: number }> | null;
  const memberCount = membersData?.[0]?.count ?? (c.member_count as number) ?? 0;

  return {
    id: c.id as string,
    name: c.name as string,
    description: (c.description as string) || '',
    interest,
    members: memberCount,
    maxMembers: (c.max_members as number) || 100,
    tags: (c.tags as string[]) || [],
    isOpen: !(c.is_private as boolean),
  };
}

function CrewCard({ crew, onJoin, currentUserId }: { crew: Crew; onJoin: (id: string) => void; currentUserId: string | null }) {
  const [joined, setJoined] = useState(false);
  const [joining, setJoining] = useState(false);
  const fillPercent = crew.maxMembers > 0 ? (crew.members / crew.maxMembers) * 100 : 0;

  const handleJoin = async () => {
    if (!currentUserId) {
      window.location.href = '/auth';
      return;
    }
    if (!crew.isOpen || joining) return;

    setJoining(true);
    const supabase = createClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).from('crew_members').upsert({
      crew_id: crew.id,
      user_id: currentUserId,
      role: 'member',
    });

    if (!error) {
      setJoined(true);
      onJoin(crew.id);
    }
    setJoining(false);
  };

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
              style={{ width: `${Math.min(100, fillPercent)}%` }}
            />
          </div>
        </div>

        {/* Tags */}
        {crew.tags.length > 0 && (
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
        )}

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={handleJoin}
            disabled={!crew.isOpen || joining}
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
            ) : joining ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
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
  const [crews, setCrews] = useState<Crew[]>([]);
  const [joinedCount, setJoinedCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const supabase = createClient();

      const { data: { user } } = await supabase.auth.getUser();
      if (user) setCurrentUserId(user.id);

      const { data: dbCrews } = await supabase
        .from('crews')
        .select('*, interest:interests(*), members:crew_members(count)')
        .eq('is_private', false)
        .order('created_at', { ascending: false });

      if (dbCrews && dbCrews.length > 0) {
        setCrews(dbCrews.map((c) => dbToCrew(c as Record<string, unknown>)));
      } else {
        setCrews(MOCK_CREWS);
      }

      setLoading(false);
    };

    load();
  }, []);

  // Featured crew: the one with most members or first open crew
  const featured = crews.find((c) => c.isOpen) || crews[0];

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
      {featured && (
        <div className="px-5 mb-4">
          <div className={`relative bg-gradient-to-r ${featured.interest.color} rounded-2xl p-4 overflow-hidden`}>
            <div className="absolute top-0 right-0 text-8xl opacity-20">{featured.interest.emoji}</div>
            <div className="relative">
              <div className="text-xs font-bold text-white/60 uppercase tracking-wider mb-1">Destacado</div>
              <h3 className="text-lg font-black text-white">{featured.name}</h3>
              <p className="text-white/70 text-xs mb-3">{featured.members} miembros · {featured.interest.name}</p>
              <button className="px-4 py-1.5 bg-white text-mesh-violet font-bold text-xs rounded-lg hover:bg-white/90 transition-colors">
                Ver crew →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Crews list */}
      <div className="flex-1 overflow-y-auto px-4 pb-28 space-y-4">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-2 border-mesh-violet/30 border-t-mesh-violet rounded-full animate-spin" />
          </div>
        ) : (
          <>
            <p className="text-xs text-mesh-muted px-1">{crews.length} crews activos</p>
            {crews.map((crew, i) => (
              <motion.div
                key={crew.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
              >
                <CrewCard
                  crew={crew}
                  onJoin={() => setJoinedCount((c) => c + 1)}
                  currentUserId={currentUserId}
                />
              </motion.div>
            ))}
          </>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
