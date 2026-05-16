'use client';

import { useRef } from 'react';
import { motion, useMotionValue, useTransform, PanInfo } from 'framer-motion';
import Image from 'next/image';
import { UserProfile } from '@/types';
import { MapPin, CheckCircle, Star } from 'lucide-react';
import InterestBadge from './InterestBadge';

interface SwipeCardProps {
  profile: UserProfile;
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  onSwipeUp: () => void;
  isTop: boolean;
  stackIndex: number;
}

export default function SwipeCard({
  profile,
  onSwipeLeft,
  onSwipeRight,
  onSwipeUp,
  isTop,
  stackIndex,
}: SwipeCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotate = useTransform(x, [-200, 200], [-20, 20]);

  const likeOpacity = useTransform(x, [50, 150], [0, 1]);
  const passOpacity = useTransform(x, [-50, -150], [0, 1]);
  const superOpacity = useTransform(y, [-50, -150], [0, 1]);

  const scale = useTransform(
    x,
    [-200, 0, 200],
    [0.95, 1, 0.95],
  );

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    const threshold = 100;
    const upThreshold = -100;

    if (info.offset.y < upThreshold && Math.abs(info.offset.x) < 60) {
      onSwipeUp();
    } else if (info.offset.x > threshold) {
      onSwipeRight();
    } else if (info.offset.x < -threshold) {
      onSwipeLeft();
    }
  };

  const stackStyles = {
    0: { scale: 1, y: 0, zIndex: 10 },
    1: { scale: 0.96, y: 8, zIndex: 9 },
    2: { scale: 0.92, y: 16, zIndex: 8 },
  };

  const style = stackStyles[stackIndex as keyof typeof stackStyles] || stackStyles[2];

  return (
    <motion.div
      ref={cardRef}
      className="absolute inset-0 swipe-card"
      style={{
        x: isTop ? x : undefined,
        y: isTop ? y : style.y,
        rotate: isTop ? rotate : undefined,
        scale: isTop ? scale : style.scale,
        zIndex: style.zIndex,
      }}
      initial={{ scale: style.scale, y: style.y }}
      drag={isTop ? true : false}
      dragConstraints={{ left: -500, right: 500, top: -500, bottom: 100 }}
      dragElastic={0.7}
      onDragEnd={isTop ? handleDragEnd : undefined}
      whileTap={isTop ? { cursor: 'grabbing' } : undefined}
    >
      {/* Card */}
      <div className="relative w-full h-full rounded-3xl overflow-hidden shadow-2xl bg-mesh-card border border-mesh-border">
        {/* Photo */}
        <Image
          src={profile.photos[0]}
          alt={profile.name}
          fill
          className="object-cover"
          priority={isTop}
          unoptimized
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

        {/* Top badges */}
        <div className="absolute top-4 left-4 right-4 flex items-start justify-between">
          <div className="flex flex-wrap gap-1.5">
            {profile.interests.slice(0, 2).map((interest) => (
              <div
                key={interest.id}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r ${interest.color} text-white text-xs font-semibold shadow-lg`}
              >
                <span>{interest.emoji}</span>
                <span>{interest.name}</span>
              </div>
            ))}
          </div>
          {profile.isVerified && (
            <div className="bg-mesh-cyan/20 border border-mesh-cyan/40 rounded-full p-1.5">
              <CheckCircle size={14} className="text-mesh-cyan" />
            </div>
          )}
        </div>

        {/* Bottom info */}
        <div className="absolute bottom-0 left-0 right-0 p-5">
          {/* Name & age */}
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-2xl font-black text-white">{profile.name}</h3>
            <span className="text-xl font-light text-white/70">{profile.age}</span>
          </div>

          {/* Location */}
          <div className="flex items-center gap-1 text-white/60 text-sm mb-3">
            <MapPin size={12} />
            <span>{profile.location}</span>
          </div>

          {/* Prompt teaser */}
          {profile.prompts[0] && (
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/10">
              <p className="text-white/50 text-[10px] font-medium mb-1">
                {profile.prompts[0].question}
              </p>
              <p className="text-white text-sm font-medium line-clamp-2">
                &ldquo;{profile.prompts[0].answer}&rdquo;
              </p>
            </div>
          )}

          {/* Badges */}
          {profile.badges.length > 0 && (
            <div className="flex gap-1.5 mt-2 flex-wrap">
              {profile.badges.slice(0, 3).map((badge) => (
                <span
                  key={badge}
                  className="px-2 py-0.5 rounded-full bg-mesh-violet/30 border border-mesh-violet/40 text-mesh-violet-light text-[10px] font-medium"
                >
                  {badge}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Swipe direction overlays */}
        {isTop && (
          <>
            {/* VIBE (right) overlay */}
            <motion.div
              style={{ opacity: likeOpacity }}
              className="absolute inset-0 rounded-3xl bg-gradient-to-br from-green-500/30 to-emerald-600/20 flex items-center justify-center"
            >
              <div className="absolute top-8 left-6 rotate-[-20deg] border-4 border-green-400 rounded-xl px-4 py-2">
                <p className="text-green-400 font-black text-3xl tracking-widest">VIBE ✓</p>
              </div>
            </motion.div>

            {/* PASS (left) overlay */}
            <motion.div
              style={{ opacity: passOpacity }}
              className="absolute inset-0 rounded-3xl bg-gradient-to-bl from-red-500/30 to-rose-600/20 flex items-center justify-center"
            >
              <div className="absolute top-8 right-6 rotate-[20deg] border-4 border-red-400 rounded-xl px-4 py-2">
                <p className="text-red-400 font-black text-3xl tracking-widest">PASS ✕</p>
              </div>
            </motion.div>

            {/* SUPER VIBE (up) overlay */}
            <motion.div
              style={{ opacity: superOpacity }}
              className="absolute inset-0 rounded-3xl bg-gradient-to-t from-mesh-violet/30 to-mesh-violet-light/20 flex items-center justify-center"
            >
              <div className="flex flex-col items-center gap-2">
                <Star size={40} className="text-mesh-violet-light fill-mesh-violet-light" />
                <p className="text-mesh-violet-light font-black text-3xl tracking-wider">🔥 VIBE</p>
              </div>
            </motion.div>
          </>
        )}
      </div>
    </motion.div>
  );
}
