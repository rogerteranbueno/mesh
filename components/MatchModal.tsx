'use client';

import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { UserProfile, Interest } from '@/types';
import { X, MessageCircle, RefreshCw } from 'lucide-react';
import InterestBadge from './InterestBadge';

interface MatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  sharedInterests?: Interest[];
  onMessage?: () => void;
}

export default function MatchModal({
  isOpen,
  onClose,
  profile,
  sharedInterests = [],
  onMessage,
}: MatchModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ scale: 0.6, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 30 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className="relative z-10 w-full max-w-sm"
          >
            {/* Glow rings */}
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-mesh-violet/30 to-mesh-coral/30 blur-2xl scale-110" />

            <div className="relative bg-mesh-card rounded-3xl border border-mesh-violet/40 overflow-hidden">
              {/* Header */}
              <div className="p-6 text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: 'spring', stiffness: 400, damping: 15 }}
                  className="text-5xl mb-2"
                >
                  ✨
                </motion.div>
                <motion.h2
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-3xl font-black bg-gradient-to-r from-mesh-violet-light to-mesh-coral bg-clip-text text-transparent"
                >
                  It&apos;s a Mesh!
                </motion.h2>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="text-mesh-muted text-sm mt-1"
                >
                  Tú y {profile.name} tienen algo en común 🔥
                </motion.p>
              </div>

              {/* Photos */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.25 }}
                className="flex justify-center gap-4 px-6 pb-4"
              >
                {/* Current user avatar */}
                <div className="relative">
                  <div className="w-28 h-28 rounded-2xl bg-gradient-to-br from-mesh-violet to-mesh-cyan overflow-hidden border-2 border-mesh-violet">
                    <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-white">
                      Yo
                    </div>
                  </div>
                  <div className="absolute -bottom-2 -right-2 w-7 h-7 bg-mesh-violet rounded-full border-2 border-mesh-card flex items-center justify-center text-xs">
                    ❤️
                  </div>
                </div>

                {/* Match profile photo */}
                <div className="relative">
                  <div className="w-28 h-28 rounded-2xl overflow-hidden border-2 border-mesh-coral">
                    <Image
                      src={profile.photos[0]}
                      alt={profile.name}
                      width={112}
                      height={112}
                      className="w-full h-full object-cover"
                      unoptimized
                    />
                  </div>
                  <div className="absolute -bottom-2 -left-2 w-7 h-7 bg-mesh-coral rounded-full border-2 border-mesh-card flex items-center justify-center text-xs">
                    ❤️
                  </div>
                </div>
              </motion.div>

              {/* Shared interests */}
              {sharedInterests.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="px-6 pb-4"
                >
                  <p className="text-center text-xs text-mesh-muted mb-2">Intereses en común</p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {sharedInterests.map((interest) => (
                      <InterestBadge key={interest.id} interest={interest} selected size="sm" />
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Actions */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="p-6 pt-2 flex flex-col gap-3"
              >
                {onMessage && (
                  <button
                    onClick={onMessage}
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-mesh-violet to-mesh-violet-light text-white font-semibold py-3.5 rounded-2xl hover:opacity-90 transition-opacity"
                  >
                    <MessageCircle size={18} />
                    Enviar mensaje
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="w-full flex items-center justify-center gap-2 bg-mesh-surface border border-mesh-border text-mesh-muted font-semibold py-3.5 rounded-2xl hover:text-mesh-text hover:border-mesh-violet/50 transition-all"
                >
                  <RefreshCw size={18} />
                  Seguir explorando
                </button>
              </motion.div>

              {/* Close button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-mesh-surface border border-mesh-border text-mesh-muted hover:text-mesh-text transition-colors"
              >
                <X size={16} />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
