'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { Mission } from '@/types';
import { MapPin, Clock, Users, Plus, MessageSquare } from 'lucide-react';
import { useState } from 'react';

interface MissionCardProps {
  mission: Mission;
  variant?: 'grid' | 'list';
}

export default function MissionCard({ mission, variant = 'grid' }: MissionCardProps) {
  const [joined, setJoined] = useState(false);
  const spotsPercent = ((mission.totalSpots - mission.spotsLeft) / mission.totalSpots) * 100;
  const isAlmostFull = mission.spotsLeft <= 3;

  return (
    <motion.div
      whileHover={{ y: -2, scale: 1.01 }}
      className="bg-mesh-card rounded-2xl border border-mesh-border overflow-hidden hover:border-mesh-violet/40 transition-all duration-200"
    >
      {/* Top interest bar */}
      <div className={`h-1.5 w-full bg-gradient-to-r ${mission.interest.color}`} />

      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">{mission.interest.emoji}</span>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full bg-gradient-to-r ${mission.interest.color} text-white`}>
                {mission.interest.name}
              </span>
              {isAlmostFull && (
                <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-mesh-coral/20 text-mesh-coral border border-mesh-coral/30">
                  ¡Casi lleno!
                </span>
              )}
            </div>
            <h3 className="font-bold text-mesh-text text-sm leading-tight">{mission.title}</h3>
          </div>
        </div>

        {/* Description */}
        <p className="text-mesh-muted text-xs leading-relaxed mb-3 line-clamp-2">
          {mission.description}
        </p>

        {/* Details */}
        <div className="space-y-1.5 mb-3">
          <div className="flex items-center gap-2 text-xs text-mesh-muted">
            <Clock size={12} className="text-mesh-violet-light flex-shrink-0" />
            <span>{mission.when}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-mesh-muted">
            <MapPin size={12} className="text-mesh-coral flex-shrink-0" />
            <span>{mission.where}</span>
          </div>
        </div>

        {/* Host */}
        <div className="flex items-center gap-2 mb-3">
          {mission.host.photos?.[0] ? (
            <Image
              src={mission.host.photos[0]}
              alt={mission.host.name || 'Host'}
              width={24}
              height={24}
              className="rounded-full object-cover border border-mesh-border w-6 h-6"
              unoptimized
            />
          ) : (
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-mesh-violet to-mesh-cyan flex items-center justify-center text-[10px] font-bold text-white">
              {mission.host.name?.[0]}
            </div>
          )}
          <span className="text-xs text-mesh-muted">
            Host: <span className="text-mesh-text font-medium">{mission.host.name}</span>
          </span>
        </div>

        {/* Spots bar */}
        <div className="mb-3">
          <div className="flex items-center justify-between text-[10px] text-mesh-muted mb-1">
            <div className="flex items-center gap-1">
              <Users size={10} />
              <span>{mission.spotsLeft} spots left</span>
            </div>
            <span>{mission.totalSpots - mission.spotsLeft}/{mission.totalSpots} joined</span>
          </div>
          <div className="h-1.5 w-full bg-mesh-surface rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${mission.interest.color} transition-all duration-500`}
              style={{ width: `${spotsPercent}%` }}
            />
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mb-3">
          {mission.tags.slice(0, 3).map((tag) => (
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
            onClick={() => setJoined(!joined)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-semibold transition-all active:scale-95 ${
              joined
                ? 'bg-green-500/20 border border-green-500/40 text-green-400'
                : `bg-gradient-to-r ${mission.interest.color} text-white hover:opacity-90`
            }`}
          >
            {joined ? '✓ Apuntado' : (
              <>
                <Plus size={14} />
                Me apunto
              </>
            )}
          </button>
          <button className="px-3 py-2.5 rounded-xl bg-mesh-surface border border-mesh-border text-mesh-muted hover:text-mesh-text hover:border-mesh-violet/40 transition-all">
            <MessageSquare size={15} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
