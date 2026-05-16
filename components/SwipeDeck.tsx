'use client';

import { useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { UserProfile } from '@/types';
import SwipeCard from './SwipeCard';
import MatchModal from './MatchModal';
import { addMatch } from '@/lib/store';
import { X, Star, Heart } from 'lucide-react';

interface SwipeDeckProps {
  profiles: UserProfile[];
}

export default function SwipeDeck({ profiles: initialProfiles }: SwipeDeckProps) {
  const [profiles, setProfiles] = useState(initialProfiles);
  const [matchProfile, setMatchProfile] = useState<UserProfile | null>(null);
  const [showMatch, setShowMatch] = useState(false);
  const [likeCount, setLikeCount] = useState(0);

  const removeTop = useCallback(() => {
    setProfiles((prev) => prev.slice(1));
  }, []);

  const handleLike = useCallback(() => {
    if (profiles.length === 0) return;
    const top = profiles[0];
    setLikeCount((c) => c + 1);

    // ~40% chance of match
    if (Math.random() < 0.4) {
      addMatch(top);
      setMatchProfile(top);
      setShowMatch(true);
    }
    removeTop();
  }, [profiles, removeTop]);

  const handlePass = useCallback(() => {
    if (profiles.length === 0) return;
    removeTop();
  }, [profiles, removeTop]);

  const handleSuper = useCallback(() => {
    if (profiles.length === 0) return;
    const top = profiles[0];
    addMatch(top);
    setMatchProfile(top);
    setShowMatch(true);
    removeTop();
  }, [profiles, removeTop]);

  const topCards = profiles.slice(0, 3);

  return (
    <div className="flex flex-col h-full">
      {/* Deck */}
      <div className="relative flex-1 mx-4 mt-2">
        <AnimatePresence mode="popLayout">
          {topCards.length > 0 ? (
            topCards
              .slice()
              .reverse()
              .map((profile, reversedIdx) => {
                const stackIndex = topCards.length - 1 - reversedIdx;
                return (
                  <SwipeCard
                    key={profile.id}
                    profile={profile}
                    isTop={stackIndex === 0}
                    stackIndex={stackIndex}
                    onSwipeRight={handleLike}
                    onSwipeLeft={handlePass}
                    onSwipeUp={handleSuper}
                  />
                );
              })
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl bg-mesh-card border border-mesh-border"
            >
              <div className="text-6xl mb-4">🎉</div>
              <h3 className="text-xl font-bold text-mesh-text mb-2">¡Lo viste todo!</h3>
              <p className="text-mesh-muted text-sm text-center px-8">
                Diste {likeCount} likes. Revisa tus matches para iniciar conversaciones.
              </p>
              <button
                onClick={() => setProfiles(initialProfiles)}
                className="mt-6 px-6 py-3 bg-gradient-to-r from-mesh-violet to-mesh-violet-light text-white font-semibold rounded-2xl hover:opacity-90 transition-opacity"
              >
                Volver a empezar
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Action buttons */}
      {topCards.length > 0 && (
        <div className="flex items-center justify-center gap-5 py-5 px-4">
          {/* Pass */}
          <button
            onClick={handlePass}
            className="w-14 h-14 rounded-full bg-mesh-card border-2 border-red-500/40 flex items-center justify-center text-red-400 hover:bg-red-500/10 hover:border-red-500 active:scale-95 transition-all shadow-lg"
          >
            <X size={24} strokeWidth={2.5} />
          </button>

          {/* Super like */}
          <button
            onClick={handleSuper}
            className="w-12 h-12 rounded-full bg-mesh-card border-2 border-mesh-violet/40 flex items-center justify-center text-mesh-violet-light hover:bg-mesh-violet/10 hover:border-mesh-violet active:scale-95 transition-all shadow-lg"
          >
            <Star size={20} strokeWidth={2.5} />
          </button>

          {/* Like */}
          <button
            onClick={handleLike}
            className="w-14 h-14 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-green-500/30"
          >
            <Heart size={24} strokeWidth={2.5} className="fill-white" />
          </button>
        </div>
      )}

      {/* Match Modal */}
      {matchProfile && (
        <MatchModal
          isOpen={showMatch}
          onClose={() => setShowMatch(false)}
          profile={matchProfile}
          sharedInterests={matchProfile.interests.slice(0, 2)}
          onMessage={() => {
            setShowMatch(false);
            window.location.href = '/matches';
          }}
        />
      )}
    </div>
  );
}
