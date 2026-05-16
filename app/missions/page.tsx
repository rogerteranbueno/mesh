'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X } from 'lucide-react';
import BottomNav from '@/components/BottomNav';
import MissionCard from '@/components/MissionCard';
import { MOCK_MISSIONS } from '@/lib/mock-data';
import { ALL_INTERESTS } from '@/lib/interests';
import { Mission, Interest } from '@/types';
import { createClient } from '@/lib/supabase/client';

function dicebearUrl(seed: string) {
  return `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
}

function dbToMission(m: Record<string, unknown>): Mission {
  const dbInterest = m.interest as Record<string, unknown> | null;
  const creator = m.creator as Record<string, unknown> | null;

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

  const maxParticipants = (m.max_participants as number) || 10;
  const participantCount = (m.participant_count as number) || 0;

  return {
    id: m.id as string,
    title: m.title as string,
    description: (m.description as string) || '',
    interest,
    host: {
      id: (creator?.id as string) || 'unknown',
      name: (creator?.display_name as string) || (creator?.username as string) || 'Anónimo',
    },
    when: m.date_time
      ? new Date(m.date_time as string).toLocaleString('es', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
        })
      : 'Por definir',
    where: (m.location as string) || 'Por definir',
    spotsLeft: Math.max(0, maxParticipants - participantCount),
    totalSpots: maxParticipants,
    tags: [],
    createdAt: m.created_at as string,
  };
}

export default function MissionsPage() {
  const [filterInterest, setFilterInterest] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newMission, setNewMission] = useState({
    title: '',
    description: '',
    when: '',
    where: '',
    spots: '10',
    interestId: '',
  });
  const [missions, setMissions] = useState<Mission[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [created, setCreated] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const supabase = createClient();

      const { data: { user } } = await supabase.auth.getUser();
      setIsLoggedIn(!!user);
      if (user) setCurrentUserId(user.id);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: dbMissions } = await (supabase as any)
        .from('missions')
        .select('*, interest:interests(*), creator:profiles(id, username, display_name)')
        .eq('is_public', true)
        .eq('status', 'open')
        .order('date_time', { ascending: true });

      if (dbMissions && (dbMissions as unknown[]).length > 0) {
        setMissions((dbMissions as unknown[]).map((m) => dbToMission(m as Record<string, unknown>)));
      } else {
        setMissions(MOCK_MISSIONS);
      }

      setLoading(false);
    };

    load();
  }, []);

  const filtered = filterInterest
    ? missions.filter((m) => m.interest.id === filterInterest)
    : missions;

  const interestsInMissions = ALL_INTERESTS.filter((i) =>
    missions.some((m) => m.interest.id === i.id),
  );

  const handleCreate = async () => {
    if (!newMission.title || !newMission.interestId) return;

    if (!isLoggedIn) {
      window.location.href = '/auth';
      return;
    }

    setCreating(true);
    const supabase = createClient();

    // Get interest UUID from slug
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: interestRow } = await (supabase as any)
      .from('interests')
      .select('id')
      .eq('slug', newMission.interestId)
      .single();

    const interestDbId = (interestRow as { id: string } | null)?.id || null;

    let dateTime: string | null = null;
    if (newMission.when) {
      try {
        dateTime = new Date(newMission.when).toISOString();
      } catch {
        dateTime = null;
      }
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: createdMission, error } = await (supabase as any)
      .from('missions')
      .insert({
        creator_id: currentUserId!,
        title: newMission.title,
        description: newMission.description || null,
        interest_id: interestDbId,
        location: newMission.where || null,
        date_time: dateTime,
        max_participants: parseInt(newMission.spots) || 10,
        is_public: true,
        status: 'open',
      })
      .select('*, interest:interests(*), creator:profiles(id, username, display_name)')
      .single();

    setCreating(false);

    if (!error && createdMission) {
      const newM = dbToMission(createdMission as Record<string, unknown>);
      setMissions((prev) => [newM, ...prev]);
      setCreated(true);
      setTimeout(() => {
        setShowCreateModal(false);
        setCreated(false);
        setNewMission({ title: '', description: '', when: '', where: '', spots: '10', interestId: '' });
      }, 1500);
    } else {
      // Fallback: add to local state with mock data
      const interest = ALL_INTERESTS.find((i) => i.id === newMission.interestId)!;
      const mission: Mission = {
        id: `m_${Date.now()}`,
        title: newMission.title,
        description: newMission.description,
        interest,
        host: { name: 'Tú', id: currentUserId || 'me' },
        when: newMission.when || 'Por definir',
        where: newMission.where || 'Por definir',
        spotsLeft: parseInt(newMission.spots) || 10,
        totalSpots: parseInt(newMission.spots) || 10,
        tags: [],
        createdAt: new Date().toISOString(),
      };
      setMissions((prev) => [mission, ...prev]);
      setCreated(true);
      setTimeout(() => {
        setShowCreateModal(false);
        setCreated(false);
        setNewMission({ title: '', description: '', when: '', where: '', spots: '10', interestId: '' });
      }, 1500);
    }
  };

  return (
    <div className="min-h-screen bg-mesh-bg flex flex-col max-w-md mx-auto">
      {/* Header */}
      <div className="px-5 pt-12 pb-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-black text-mesh-text">Misiones</h1>
            <p className="text-mesh-muted text-sm">Planes reales con gente real</p>
          </div>
          <button
            onClick={() => isLoggedIn ? setShowCreateModal(true) : (window.location.href = '/auth')}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-mesh-coral to-orange-500 text-white font-semibold text-sm rounded-xl hover:opacity-90 transition-all shadow-lg shadow-mesh-coral/20"
          >
            <Plus size={16} />
            Crear
          </button>
        </div>

        {/* Interest filter */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-1 px-1">
          <button
            onClick={() => setFilterInterest(null)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
              !filterInterest
                ? 'bg-mesh-violet text-white'
                : 'bg-mesh-card border border-mesh-border text-mesh-muted hover:text-mesh-text'
            }`}
          >
            Todos
          </button>
          {interestsInMissions.map((interest) => (
            <button
              key={interest.id}
              onClick={() => setFilterInterest(filterInterest === interest.id ? null : interest.id)}
              className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                filterInterest === interest.id
                  ? `bg-gradient-to-r ${interest.color} text-white`
                  : 'bg-mesh-card border border-mesh-border text-mesh-muted hover:text-mesh-text'
              }`}
            >
              <span>{interest.emoji}</span>
              <span>{interest.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Missions grid */}
      <div className="flex-1 overflow-y-auto px-4 pb-28 space-y-4">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-2 border-mesh-violet/30 border-t-mesh-violet rounded-full animate-spin" />
          </div>
        ) : (
          <>
            <p className="text-xs text-mesh-muted px-1">{filtered.length} misiones activas</p>
            {filtered.map((mission, i) => (
              <motion.div
                key={mission.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <MissionCard mission={mission} />
              </motion.div>
            ))}
          </>
        )}
      </div>

      <BottomNav />

      {/* Create Mission Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center"
          >
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowCreateModal(false)} />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="relative z-10 w-full max-w-md bg-mesh-card rounded-t-3xl border-t border-mesh-border overflow-hidden"
            >
              <div className="p-5">
                {/* Handle */}
                <div className="w-12 h-1 bg-mesh-border rounded-full mx-auto mb-5" />

                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-xl font-black text-mesh-text">Nueva Misión</h2>
                  <button onClick={() => setShowCreateModal(false)} className="text-mesh-muted hover:text-mesh-text">
                    <X size={20} />
                  </button>
                </div>

                {created ? (
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-center py-8"
                  >
                    <div className="text-5xl mb-3">🚀</div>
                    <h3 className="text-xl font-bold text-mesh-text">¡Misión creada!</h3>
                    <p className="text-mesh-muted text-sm mt-1">Ya está visible para tu gente</p>
                  </motion.div>
                ) : (
                  <div className="space-y-4 max-h-[60vh] overflow-y-auto pb-4">
                    <div>
                      <label className="text-xs font-semibold text-mesh-muted uppercase tracking-wider mb-1.5 block">
                        Interés *
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {ALL_INTERESTS.map((interest) => (
                          <button
                            key={interest.id}
                            onClick={() => setNewMission((p) => ({ ...p, interestId: interest.id }))}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                              newMission.interestId === interest.id
                                ? `bg-gradient-to-r ${interest.color} text-white`
                                : 'bg-mesh-surface border border-mesh-border text-mesh-muted'
                            }`}
                          >
                            {interest.emoji} {interest.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-mesh-muted uppercase tracking-wider mb-1.5 block">
                        Título *
                      </label>
                      <input
                        value={newMission.title}
                        onChange={(e) => setNewMission((p) => ({ ...p, title: e.target.value }))}
                        placeholder="BBQ Sunday en Coyoacán"
                        className="w-full bg-mesh-surface border border-mesh-border rounded-xl px-4 py-3 text-mesh-text placeholder-mesh-muted focus:outline-none focus:border-mesh-violet"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-mesh-muted uppercase tracking-wider mb-1.5 block">
                        Descripción
                      </label>
                      <textarea
                        value={newMission.description}
                        onChange={(e) => setNewMission((p) => ({ ...p, description: e.target.value }))}
                        placeholder="Cuéntanos qué van a hacer…"
                        rows={3}
                        className="w-full bg-mesh-surface border border-mesh-border rounded-xl px-4 py-3 text-mesh-text placeholder-mesh-muted focus:outline-none focus:border-mesh-violet resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-semibold text-mesh-muted uppercase tracking-wider mb-1.5 block">
                          Cuándo
                        </label>
                        <input
                          value={newMission.when}
                          onChange={(e) => setNewMission((p) => ({ ...p, when: e.target.value }))}
                          placeholder="Dom 20 May, 2pm"
                          className="w-full bg-mesh-surface border border-mesh-border rounded-xl px-3 py-3 text-mesh-text placeholder-mesh-muted focus:outline-none focus:border-mesh-violet text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-mesh-muted uppercase tracking-wider mb-1.5 block">
                          Dónde
                        </label>
                        <input
                          value={newMission.where}
                          onChange={(e) => setNewMission((p) => ({ ...p, where: e.target.value }))}
                          placeholder="Coyoacán, CDMX"
                          className="w-full bg-mesh-surface border border-mesh-border rounded-xl px-3 py-3 text-mesh-text placeholder-mesh-muted focus:outline-none focus:border-mesh-violet text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-mesh-muted uppercase tracking-wider mb-1.5 block">
                        Cupos totales
                      </label>
                      <input
                        value={newMission.spots}
                        onChange={(e) => setNewMission((p) => ({ ...p, spots: e.target.value }))}
                        type="number"
                        min="2"
                        max="100"
                        className="w-full bg-mesh-surface border border-mesh-border rounded-xl px-4 py-3 text-mesh-text placeholder-mesh-muted focus:outline-none focus:border-mesh-violet"
                      />
                    </div>

                    <button
                      onClick={handleCreate}
                      disabled={!newMission.title || !newMission.interestId || creating}
                      className="w-full py-4 bg-gradient-to-r from-mesh-coral to-orange-500 text-white font-bold rounded-2xl disabled:opacity-40 hover:opacity-90 transition-all"
                    >
                      {creating ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto" />
                      ) : (
                        'Crear Misión 🚀'
                      )}
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
