'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter, Bell } from 'lucide-react';
import BottomNav from '@/components/BottomNav';
import SwipeDeck from '@/components/SwipeDeck';
import MissionCard from '@/components/MissionCard';
import { MOCK_PROFILES, MOCK_MISSIONS } from '@/lib/mock-data';

const TABS = ['People', 'Missions'];

export default function DiscoverPage() {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <div className="min-h-screen bg-mesh-bg flex flex-col max-w-md mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-12 pb-3">
        <div className="flex items-center gap-2">
          {/* Mesh logo small */}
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
              <SwipeDeck profiles={MOCK_PROFILES} />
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
              {MOCK_MISSIONS.map((mission) => (
                <MissionCard key={mission.id} mission={mission} />
              ))}
              <div className="h-4" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <BottomNav />
    </div>
  );
}
