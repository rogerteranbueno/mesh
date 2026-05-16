'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { UserProfile } from '@/types';
import { MapPin, CheckCircle, Shield } from 'lucide-react';
import InterestBadge from './InterestBadge';

interface ProfileCardProps {
  profile: UserProfile;
  showFull?: boolean;
}

export default function ProfileCard({ profile, showFull = false }: ProfileCardProps) {
  return (
    <div className="bg-mesh-card rounded-2xl border border-mesh-border overflow-hidden">
      {/* Photo */}
      <div className="relative h-48">
        <Image
          src={profile.photos[0]}
          alt={profile.name}
          fill
          className="object-cover"
          unoptimized
        />
        <div className="absolute inset-0 bg-gradient-to-t from-mesh-card via-transparent to-transparent" />

        {/* Verified badge */}
        {profile.isVerified && (
          <div className="absolute top-3 right-3 bg-mesh-cyan/20 border border-mesh-cyan/40 rounded-full px-2 py-1 flex items-center gap-1">
            <CheckCircle size={12} className="text-mesh-cyan" />
            <span className="text-mesh-cyan text-[10px] font-medium">Verified</span>
          </div>
        )}
      </div>

      <div className="p-4">
        {/* Name + location */}
        <div className="flex items-start justify-between mb-2">
          <div>
            <h3 className="font-bold text-mesh-text text-lg leading-tight">
              {profile.name}, {profile.age}
            </h3>
            <div className="flex items-center gap-1 text-mesh-muted text-xs mt-0.5">
              <MapPin size={11} />
              <span>{profile.location}</span>
            </div>
          </div>
        </div>

        {/* Bio */}
        {showFull && profile.bio && (
          <p className="text-mesh-muted text-sm mb-3 leading-relaxed">{profile.bio}</p>
        )}

        {/* Interests */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {profile.interests.slice(0, showFull ? undefined : 3).map((interest) => (
            <InterestBadge key={interest.id} interest={interest} size="sm" selected />
          ))}
        </div>

        {/* Prompts */}
        {showFull && profile.prompts.length > 0 && (
          <div className="space-y-2 mb-3">
            {profile.prompts.map((prompt, i) => (
              <div key={i} className="bg-mesh-surface rounded-xl p-3 border border-mesh-border">
                <p className="text-mesh-muted text-[10px] font-medium mb-1">{prompt.question}</p>
                <p className="text-mesh-text text-sm">&ldquo;{prompt.answer}&rdquo;</p>
              </div>
            ))}
          </div>
        )}

        {/* Badges */}
        <div className="flex flex-wrap gap-1">
          {profile.badges.slice(0, showFull ? undefined : 3).map((badge) => (
            <span
              key={badge}
              className="px-2 py-0.5 rounded-full bg-mesh-violet/20 border border-mesh-violet/30 text-mesh-violet-light text-[10px] font-medium"
            >
              {badge}
            </span>
          ))}
        </div>

        {/* Proof */}
        {showFull && profile.proof && profile.proof.length > 0 && (
          <div className="mt-3 pt-3 border-t border-mesh-border">
            <div className="flex items-center gap-1.5 mb-2">
              <Shield size={12} className="text-mesh-cyan" />
              <span className="text-[10px] font-medium text-mesh-cyan">Proof</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {profile.proof.map((p, i) => (
                <span
                  key={i}
                  className="text-[10px] px-2 py-1 rounded-lg bg-mesh-surface border border-mesh-border text-mesh-muted"
                >
                  {p.label}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
