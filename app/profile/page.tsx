'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Shield, Edit3, Settings, Share2, LogOut } from 'lucide-react';
import BottomNav from '@/components/BottomNav';
import InterestBadge from '@/components/InterestBadge';
import { createClient } from '@/lib/supabase/client';
import { ALL_INTERESTS } from '@/lib/interests';
import { Interest } from '@/types';
import Link from 'next/link';

const INTENTION_LABELS: Record<string, string> = {
  play: '🎮 Jugar',
  learn: '📚 Aprender',
  teach: '🧑‍🏫 Enseñar',
  build: '🔨 Build',
  attend: '🎟️ Asistir',
  host: '🏠 Organizar',
  friends: '👥 Amigos',
  date: '💜 Citas',
  collaborate: '🤝 Colaborar',
};

type ProfileData = {
  id: string;
  username: string;
  display_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  birth_date: string | null;
  location_city: string | null;
  is_premium: boolean;
  reputation_score: number;
  interests: Array<{
    interest: Interest;
    intention: string[];
  }>;
};

function dicebearUrl(seed: string) {
  return `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [matchCount, setMatchCount] = useState(0);
  const [missionCount, setMissionCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const supabase = createClient();

      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setIsLoggedIn(false);
        setLoading(false);
        return;
      }

      setIsLoggedIn(true);

      // Fetch profile with interests
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: profileData } = await (supabase as any)
        .from('profiles')
        .select('*, user_interests(intention, interests(id, slug, name, emoji))')
        .eq('id', user.id)
        .single();

      if (profileData) {
        const interests = (profileData.user_interests || []).map(
          (ui: Record<string, unknown>) => {
            const dbInterest = ui.interests as Record<string, unknown> | null;
            if (!dbInterest) return null;
            const slug = dbInterest.slug as string;
            const local = ALL_INTERESTS.find((i) => i.id === slug);
            return {
              interest: local || {
                id: slug || (dbInterest.id as string),
                name: (dbInterest.name as string) || slug,
                emoji: (dbInterest.emoji as string) || '✨',
                color: 'from-mesh-violet to-mesh-cyan',
              },
              intention: (ui.intention as string[]) || [],
            };
          }
        ).filter(Boolean) as ProfileData['interests'];

        setProfile({
          id: profileData.id,
          username: profileData.username,
          display_name: profileData.display_name,
          bio: profileData.bio,
          avatar_url: profileData.avatar_url,
          birth_date: profileData.birth_date,
          location_city: profileData.location_city,
          is_premium: profileData.is_premium,
          reputation_score: profileData.reputation_score,
          interests,
        });
      }

      // Match count
      const { count: mc } = await supabase
        .from('matches')
        .select('*', { count: 'exact', head: true })
        .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`);
      setMatchCount(mc || 0);

      // Mission count
      const { count: mmc } = await supabase
        .from('missions')
        .select('*', { count: 'exact', head: true })
        .eq('creator_id', user.id);
      setMissionCount(mmc || 0);

      setLoading(false);
    };

    load();
  }, []);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = '/';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-mesh-bg flex items-center justify-center max-w-md mx-auto">
        <div className="w-8 h-8 border-2 border-mesh-violet/30 border-t-mesh-violet rounded-full animate-spin" />
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-mesh-bg flex flex-col max-w-md mx-auto">
        <div className="flex-1 flex flex-col items-center justify-center px-8 text-center gap-4">
          <div className="text-5xl">👤</div>
          <h2 className="text-xl font-bold text-mesh-text">Inicia sesión para ver tu perfil</h2>
          <p className="text-mesh-muted text-sm">Crea tu cuenta y empieza a conectar con personas que comparten tus intereses.</p>
          <Link href="/auth" className="mt-2 px-6 py-3 bg-gradient-to-r from-mesh-violet to-mesh-violet-light text-white font-bold rounded-2xl hover:opacity-90 transition-all">
            Entrar a Mesh
          </Link>
        </div>
        <BottomNav />
      </div>
    );
  }

  const displayName = profile?.display_name || profile?.username || 'Usuario';
  const avatarUrl = profile?.avatar_url || dicebearUrl(profile?.username || 'user');
  const coverColor = profile?.interests?.[0]?.interest?.color || 'from-mesh-violet to-mesh-cyan';
  const age = profile?.birth_date
    ? Math.floor((Date.now() - new Date(profile.birth_date).getTime()) / (365.25 * 24 * 60 * 60 * 1000))
    : null;

  return (
    <div className="min-h-screen bg-mesh-bg flex flex-col max-w-md mx-auto">
      <div className="flex-1 overflow-y-auto pb-28">
        {/* Cover + Avatar */}
        <div className="relative">
          <div className={`h-40 bg-gradient-to-br ${coverColor} relative overflow-hidden`}>
            <div className="absolute inset-0 bg-black/20" />
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.3) 1px, transparent 1px)',
                backgroundSize: '20px 20px',
              }}
            />
          </div>

          {/* Action buttons */}
          <div className="absolute top-12 right-4 flex gap-2">
            <button className="w-9 h-9 rounded-xl glass flex items-center justify-center text-white/80 hover:text-white">
              <Share2 size={16} />
            </button>
            <button className="w-9 h-9 rounded-xl glass flex items-center justify-center text-white/80 hover:text-white">
              <Settings size={16} />
            </button>
          </div>

          {/* Avatar */}
          <div className="absolute -bottom-14 left-5">
            <div className="relative">
              <div className="w-28 h-28 rounded-2xl overflow-hidden border-4 border-mesh-bg shadow-xl">
                <img
                  src={avatarUrl}
                  alt={displayName}
                  className="w-full h-full object-cover"
                />
              </div>
              {profile?.is_premium && (
                <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-mesh-cyan rounded-full border-2 border-mesh-bg flex items-center justify-center">
                  <CheckCircle size={14} className="text-white" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Profile info */}
        <div className="pt-16 px-5">
          {/* Name + edit */}
          <div className="flex items-start justify-between mb-1">
            <div>
              <h1 className="text-2xl font-black text-mesh-text">{displayName}</h1>
              <p className="text-mesh-muted text-sm">
                {age ? `${age}` : ''}
                {age && profile?.location_city ? ' · ' : ''}
                {profile?.location_city || ''}
              </p>
              <p className="text-mesh-muted text-xs mt-0.5">@{profile?.username}</p>
            </div>
            <Link
              href="/onboarding"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-mesh-card border border-mesh-border text-mesh-muted text-xs font-medium hover:text-mesh-text hover:border-mesh-violet/40 transition-all"
            >
              <Edit3 size={12} />
              Editar
            </Link>
          </div>

          {/* Bio */}
          {profile?.bio && (
            <p className="text-mesh-muted text-sm leading-relaxed mt-3 mb-4">{profile.bio}</p>
          )}

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            {[
              { value: matchCount.toString(), label: 'Matches' },
              { value: (profile?.interests?.length || 0).toString(), label: 'Intereses' },
              { value: missionCount.toString(), label: 'Misiones' },
            ].map((stat) => (
              <div key={stat.label} className="bg-mesh-card rounded-xl border border-mesh-border p-3 text-center">
                <div className="text-xl font-black text-mesh-text">{stat.value}</div>
                <div className="text-[10px] text-mesh-muted">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Interest Passport */}
          {profile?.interests && profile.interests.length > 0 && (
            <section className="mb-6">
              <h2 className="text-sm font-bold text-mesh-text mb-3 flex items-center gap-2">
                <span className="text-base">🌐</span>
                Interest Passport
              </h2>
              <div className="space-y-3">
                {profile.interests.map(({ interest, intention }) => (
                  <div
                    key={interest.id}
                    className="bg-mesh-card rounded-2xl border border-mesh-border p-4"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${interest.color} flex items-center justify-center text-base`}>
                        {interest.emoji}
                      </div>
                      <span className="font-semibold text-mesh-text">{interest.name}</span>
                    </div>
                    {intention.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {intention.map((int) => (
                          <span
                            key={int}
                            className="text-[11px] px-2.5 py-1 rounded-full bg-mesh-violet/15 border border-mesh-violet/30 text-mesh-violet-light font-medium"
                          >
                            {INTENTION_LABELS[int] || int}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        <span className="text-[11px] px-2.5 py-1 rounded-full bg-mesh-violet/15 border border-mesh-violet/30 text-mesh-violet-light font-medium">
                          👥 Amigos
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Interests display */}
          {profile?.interests && profile.interests.length > 0 && (
            <section className="mb-6">
              <h2 className="text-sm font-bold text-mesh-text mb-3 flex items-center gap-2">
                <span className="text-base">✨</span>
                Intereses
              </h2>
              <div className="flex flex-wrap gap-2">
                {profile.interests.map(({ interest }) => (
                  <InterestBadge key={interest.id} interest={interest} selected />
                ))}
              </div>
            </section>
          )}

          {/* Badges */}
          <section className="mb-6">
            <h2 className="text-sm font-bold text-mesh-text mb-3 flex items-center gap-2">
              <span className="text-base">🏅</span>
              Badges
            </h2>
            <div className="flex flex-wrap gap-2">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-mesh-violet/20 to-mesh-cyan/20 border border-mesh-violet/30 text-mesh-violet-light text-xs font-semibold"
              >
                Early Adopter
              </motion.div>
              {(profile?.reputation_score || 0) > 0 && (
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-mesh-violet/20 to-mesh-cyan/20 border border-mesh-violet/30 text-mesh-violet-light text-xs font-semibold"
                >
                  Rep: {profile?.reputation_score}
                </motion.div>
              )}
            </div>
          </section>

          {/* Reputation */}
          {profile?.is_premium && (
            <section className="mb-6">
              <h2 className="text-sm font-bold text-mesh-text mb-3 flex items-center gap-2">
                <Shield size={14} className="text-mesh-cyan" />
                Verificación
              </h2>
              <div className="flex items-center gap-3 bg-mesh-card rounded-xl border border-mesh-border px-4 py-3">
                <CheckCircle size={14} className="text-mesh-cyan" />
                <span className="text-sm text-mesh-text">Cuenta Premium</span>
              </div>
            </section>
          )}

          {/* Sign out */}
          <div className="pt-4 border-t border-mesh-border">
            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 text-sm text-mesh-muted hover:text-red-400 transition-colors"
            >
              <LogOut size={14} />
              Cerrar sesión
            </button>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
