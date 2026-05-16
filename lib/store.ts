'use client';

import { OnboardingData, UserProfile, Match } from '@/types';
import { MOCK_PROFILES, MOCK_MATCHES } from './mock-data';

const STORAGE_KEY = 'mesh_onboarding';
const MATCHES_KEY = 'mesh_matches';
const CURRENT_INDEX_KEY = 'mesh_current_index';

export function saveOnboarding(data: OnboardingData): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function loadOnboarding(): OnboardingData | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as OnboardingData;
  } catch {
    return null;
  }
}

export function hasCompletedOnboarding(): boolean {
  if (typeof window === 'undefined') return false;
  return !!localStorage.getItem(STORAGE_KEY);
}

export function saveMatches(matches: Match[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(MATCHES_KEY, JSON.stringify(matches));
}

export function loadMatches(): Match[] {
  if (typeof window === 'undefined') return MOCK_MATCHES;
  const raw = localStorage.getItem(MATCHES_KEY);
  if (!raw) return MOCK_MATCHES;
  try {
    return JSON.parse(raw) as Match[];
  } catch {
    return MOCK_MATCHES;
  }
}

export function addMatch(profile: UserProfile): Match {
  const matches = loadMatches();
  const existing = matches.find((m) => m.profile.id === profile.id);
  if (existing) return existing;

  const newMatch: Match = {
    id: `match_${profile.id}_${Date.now()}`,
    profile,
    matchedAt: new Date().toISOString(),
    sharedInterests: profile.interests.slice(0, 2),
    messages: [],
  };
  const updated = [newMatch, ...matches];
  saveMatches(updated);
  return newMatch;
}

export function getCurrentCardIndex(): number {
  if (typeof window === 'undefined') return 0;
  const raw = localStorage.getItem(CURRENT_INDEX_KEY);
  return raw ? parseInt(raw, 10) : 0;
}

export function setCurrentCardIndex(index: number): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CURRENT_INDEX_KEY, String(index));
}

export function getRemainingProfiles(): UserProfile[] {
  const idx = getCurrentCardIndex();
  return MOCK_PROFILES.slice(idx);
}

export function clearAll(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(MATCHES_KEY);
  localStorage.removeItem(CURRENT_INDEX_KEY);
}
