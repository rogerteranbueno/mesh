'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter, Bell } from 'lucide-react';
import BottomNav from '@/components/BottomNav';
import SwipeDeck from '@/components/SwipeDeck';
import MissionCard from '@/components/MissionCard';
import { MOCK_PROFILES, MOCK_MISSIONS } from '@/lib/mock-data';
import { createClient } from '@/lib/supabase/client';
import { UserProfile, Mission, Interest } from '@/types';
import { ALL_INTERESTS } from '@/lib/interests';

const TABS = ['People', 'Missions'];

function dicebearUrl(seed: string) {
  return `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
}

function dbProfileToUserProfile(p: Record<string, unknown>): UserProfile {
  const username = (p.username as string) || 'user';
  const displayName = (p.display_name as string) || username;
  const interests: Interest[] = [];

  const rawInterests = p.user_interests as Array<Record<string, unknown>> | undefined;
  if (rawInterests) {
    for (const ui of rawInterests) {
      const dbInterest = ui.interests as Record<string, unknown> | null;
      if (!dbInterest) continue;
      const slug = dbInterest.slug as string;
      const localInterest = ALL_INTERESTS.find((i) => i.id === slug);
      if (localInterest) {
        interests.push(localInterest);
      } else {
        interests.push({
          id: slug || (dbInterest.id as string),
          name: (dbInterest.name as string) || slug,
          emoji: (dbInterest.emoji as string) || '✨',
          color: 'from-mesh-violet to-mesh-cyan',
        });
      }
    }
  }

  const avatarUrl = (p.avatar_url as string) || dicebearUrl(username);

  return {
    id: p.id as string,
    name: displayName,
    age: p.birth_date
      ? Math.floor((Date.now() - new Date(p.birth_date as string).getTime()) / (365.25 * 24 * 60 * 60 * 1000))
      : 25,
    location: (p.location_city as string) || '',
    bio: (p.bio as string) || '',
    photos: [avatarUrl],
    interests,
    intentions: {},
    prompts: [],
    badges: [],
    isVerified: false,
  };
}

function dbMissionToMission(m: Record<string, unknown>): Mission {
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

export default function DiscoverPage() {
  const [activeTab, setActiveTab] = useState(0);
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const supabase = createClient();

      const { data: { user } } = await supabase.auth.getUser();
      setIsLoggedIn(!!user);

      // Load profiles
      if (user) {
        // Fetch profiles not yet swiped by current user
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data: swipedIds } = await (supabase as any)
          .from('swipes')
          .select('target_id')
          .eq('swiper_id', user.id);

        const excluded: string[] = [user.id, ...((swipedIds as Array<{ target_id: string }> | null)?.map((s) => s.target_id) || [])];

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data: dbProfiles } = await (supabase as any)
          .from('profiles')
          .select('*, user_interests(*, interests(*))')
          .not('id', 'in', `(${excluded.join(',')})`)
          .limit(20);

        if (dbProfiles && (dbProfiles as unknown[]).length > 0) {
          setProfiles((dbProfiles as unknown[]).map((p) => dbProfileToUserProfile(p as Record<string, unknown>)));
        } else {
          setProfiles(MOCK_PROFILES.slice(0, 10));
        }
      } else {
        // No session: show preview with mock data
        setProfiles(MOCK_PROFILES.slice(0, 10));
      }

      // Load missions
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: dbMissions } = await (supabase as any)
        .from('missions')
        .select('*, interest:interests(*), creator:profiles(id, username, display_name)')
        .eq('is_public', true)
        .eq('status', 'open')
        .order('date_time', { ascending: true })
        .limit(20);

      if (dbMissions && (dbMissions as unknown[]).length > 0) {
        setMissions((dbMissions as unknown[]).map((m) => dbMissionToMission(m as Record<string, unknown>)));
      } else {
        setMissions(MOCK_MISSIONS);
      }

      setLoading(false);
    };

    load();
  }, []);

  return (
    <div className="min-h-screen bg-mesh-bg flex flex-col max-w-md mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-12 pb-3">
        <div className="flex items-center gap-2">
          <svg width="28" height="28" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="22" cy="22" r="22" fill="url(#meshGradDiscover)" />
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
              <linearGradient id="meshGradDiscover" x1="0" y1="0" x2="44" y2="44" gradientUnits="userSpaceOnUse">
                <stop stopColor="#7C3AED" />
                <stop offset="1" stopColor="#06B6D4" />
              </linearGradient>
            </defs>
          </svg>
          <span className="text-xl font-black text-mesh-text">mesh</span>
        </div>
        <div className="flex items-center gap-2">
          <button className="w-9 h-9 rounded-xl bg-mesh-card border border-mesh-border flex items-center justify-center text-mesh-muted hover:text-mesh-text transition-colors">
            <Bell size={18} />
          </button>
          <button className="w-9 h-9 rounded-xl bg-mesh-card border border-mesh-border flex items-center justify-center text-mesh-muted hover:text-mesh-text transition-colors">
            <Filter size={18} />
          </button>
        </div>
      </div>

      {/* Preview banner for guests */}
      {!isLoggedIn && !loading && (
        <div className="mx-5 mb-2 px-4 py-2.5 bg-mesh-violet/10 border border-mesh-violet/30 rounded-xl flex items-center gap-2">
          <span className="text-mesh-violet-light text-xs font-semibold">
            ✨ Vista previa — <a href="/auth" className="underline">Crea cuenta</a> para hacer match real
          </span>
        </div>
      )}

      {/* Tabs */}
      <div className="px-5 mb-3">
        <div className="flex bg-mesh-card rounded-xl p-1 border border-mesh-border">
          {TABS.map((tab, i) => (
            <button
              key={tab}
              onClick={() => setActiveTab(i)}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                activeTab === i
                  ? 'bg-gradient-to-r from-mesh-violet to-mesh-violet-light text-white shadow-lg'
                  : 'text-mesh-muted hover:text-mesh-text'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 relative overflow-hidden pb-24">
        <AnimatePresence mode="wait">
          {activeTab === 0 ? (
            <motion.div
              key="people"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0"
            >
              {loading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="w-8 h-8 border-2 border-mesh-violet/30 border-t-mesh-violet rounded-full animate-spin" />
                </div>
              ) : (
                <SwipeDeck profiles={profiles} />
              )}
            </motion.div>
          ) : (
            <motion.div
              key="missions"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="absolute inset-0 overflow-y-auto px-4 py-2 space-y-4"
            >
              <h3 className="text-xs font-semibold text-mesh-muted uppercase tracking-wider px-1">
                Misiones cerca de ti
              </h3>
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="w-8 h-8 border-2 border-mesh-violet/30 border-t-mesh-violet rounded-full animate-spin" />
                </div>
              ) : (
                missions.map((mission) => (
                  <MissionCard key={mission.id} mission={mission} />
                ))
              )}
              <div className="h-4" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <BottomNav />
    </div>
  );
}
