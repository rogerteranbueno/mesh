'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { CheckCircle, Shield, Edit3, Settings, Share2, LogOut } from 'lucide-react';
import BottomNav from '@/components/BottomNav';
import InterestBadge from '@/components/InterestBadge';
import { loadOnboarding } from '@/lib/store';
import { MOCK_PROFILES } from '@/lib/mock-data';
import { UserProfile, OnboardingData } from '@/types';

const AVATARS = [
  'https://images.unsplash.com/photo-1535713875-d780754f349f?auto=format&fit=crop&w=400&h=400&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&h=400&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&h=400&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&h=400&q=80',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&h=400&q=80',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=400&h=400&q=80',
];

function onboardingToProfile(data: OnboardingData): UserProfile {
  return {
    id: 'me',
    name: data.name,
    age: parseInt(data.age) || 25,
    location: data.location,
    bio: 'Usuario de Mesh. Building connections through shared interests.',
    photos: [AVATARS[data.avatarIndex] || AVATARS[0]],
    interests: data.selectedInterests,
    intentions: data.intentions,
    prompts: data.prompts.filter((p) => p.answer),
    badges: ['Early Adopter', 'New Member'],
    isVerified: false,
  };
}

const INTENTION_LABELS: Record<string, string> = {
  play: '🎮 Jugar',
  learn: '📚 Aprender',
  teach: '🧑‍🏫 Enseñar',
  build: '🔨 Build',
  attend: '🎟️ Asistir',
  host: '🏠 Organizar',
  friends: '👥 Amigos',
  date: '💜 Citas',
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile>(MOCK_PROFILES[0]);
  const [onboardingData, setOnboardingData] = useState<OnboardingData | null>(null);

  useEffect(() => {
    const data = loadOnboarding();
    if (data) {
      setOnboardingData(data);
      setProfile(onboardingToProfile(data));
    }
  }, []);

  const coverGradient = profile.interests[0]?.color || 'from-mesh-violet to-mesh-cyan';

  return (
    <div className="min-h-screen bg-mesh-bg flex flex-col max-w-md mx-auto">
      <div className="flex-1 overflow-y-auto pb-28">
        {/* Cover + Avatar */}
        <div className="relative">
          {/* Cover gradient */}
          <div className={`h-40 bg-gradient-to-br ${coverGradient} relative overflow-hidden`}>
            <div className="absolute inset-0 bg-black/20" />
            {/* Pattern overlay */}
            <div className="absolute inset-0 opacity-20"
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
                <Image
                  src={profile.photos[0]}
                  alt={profile.name}
                  width={112}
                  height={112}
                  className="w-full h-full object-cover"
                  unoptimized
                />
              </div>
              {profile.isVerified && (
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
              <h1 className="text-2xl font-black text-mesh-text">{profile.name}</h1>
              <p className="text-mesh-muted text-sm">{profile.age} · {profile.location}</p>
            </div>
            <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-mesh-card border border-mesh-border text-mesh-muted text-xs font-medium hover:text-mesh-text hover:border-mesh-violet/40 transition-all">
              <Edit3 size={12} />
              Editar
            </button>
          </div>

          {/* Bio */}
          {profile.bio && (
            <p className="text-mesh-muted text-sm leading-relaxed mt-3 mb-4">{profile.bio}</p>
          )}

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            {[
              { value: '0', label: 'Matches' },
              { value: profile.interests.length.toString(), label: 'Intereses' },
              { value: '0', label: 'Misiones' },
            ].map((stat) => (
              <div key={stat.label} className="bg-mesh-card rounded-xl border border-mesh-border p-3 text-center">
                <div className="text-xl font-black text-mesh-text">{stat.value}</div>
                <div className="text-[10px] text-mesh-muted">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Interest Passport */}
          <section className="mb-6">
            <h2 className="text-sm font-bold text-mesh-text mb-3 flex items-center gap-2">
              <span className="text-base">🌐</span>
              Interest Passport
            </h2>
            <div className="space-y-3">
              {profile.interests.map((interest) => {
                const myIntentions = onboardingData?.intentions[interest.id] || [];
                return (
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
                    {myIntentions.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {myIntentions.map((intention) => (
                          <span
                            key={intention}
                            className="text-[11px] px-2.5 py-1 rounded-full bg-mesh-violet/15 border border-mesh-violet/30 text-mesh-violet-light font-medium"
                          >
                            {INTENTION_LABELS[intention] || intention}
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
                );
              })}
            </div>
          </section>

          {/* Prompts */}
          {profile.prompts.filter((p) => p.answer).length > 0 && (
            <section className="mb-6">
              <h2 className="text-sm font-bold text-mesh-text mb-3 flex items-center gap-2">
                <span className="text-base">💬</span>
                Mi vibe
              </h2>
              <div className="space-y-3">
                {profile.prompts.filter((p) => p.answer).map((prompt, i) => (
                  <div key={i} className="bg-mesh-card rounded-2xl border border-mesh-border p-4">
                    <p className="text-mesh-muted text-xs font-medium mb-1.5">{prompt.question}</p>
                    <p className="text-mesh-text text-sm leading-relaxed">
                      &ldquo;{prompt.answer}&rdquo;
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Badges */}
          {profile.badges.length > 0 && (
            <section className="mb-6">
              <h2 className="text-sm font-bold text-mesh-text mb-3 flex items-center gap-2">
                <span className="text-base">🏅</span>
                Badges
              </h2>
              <div className="flex flex-wrap gap-2">
                {profile.badges.map((badge) => (
                  <motion.div
                    key={badge}
                    whileHover={{ scale: 1.05 }}
                    className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-mesh-violet/20 to-mesh-cyan/20 border border-mesh-violet/30 text-mesh-violet-light text-xs font-semibold"
                  >
                    {badge}
                  </motion.div>
                ))}
              </div>
            </section>
          )}

          {/* Proof */}
          {profile.proof && profile.proof.length > 0 && (
            <section className="mb-6">
              <h2 className="text-sm font-bold text-mesh-text mb-3 flex items-center gap-2">
                <Shield size={14} className="text-mesh-cyan" />
                Proof
              </h2>
              <div className="space-y-2">
                {profile.proof.map((p, i) => (
                  <div key={i} className="flex items-center gap-3 bg-mesh-card rounded-xl border border-mesh-border px-4 py-3">
                    <CheckCircle size={14} className="text-mesh-cyan" />
                    <span className="text-sm text-mesh-text">{p.label}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Interests display */}
          <section className="mb-6">
            <h2 className="text-sm font-bold text-mesh-text mb-3 flex items-center gap-2">
              <span className="text-base">✨</span>
              Intereses
            </h2>
            <div className="flex flex-wrap gap-2">
              {profile.interests.map((interest) => (
                <InterestBadge key={interest.id} interest={interest} selected />
              ))}
            </div>
          </section>

          {/* Danger zone */}
          <div className="pt-4 border-t border-mesh-border">
            <button
              onClick={() => {
                if (typeof window !== 'undefined') {
                  localStorage.clear();
                  window.location.href = '/';
                }
              }}
              className="flex items-center gap-2 text-sm text-mesh-muted hover:text-red-400 transition-colors"
            >
              <LogOut size={14} />
              Cerrar sesión y reiniciar
            </button>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
