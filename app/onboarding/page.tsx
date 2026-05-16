'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { ChevronRight, ChevronLeft, Check, Sparkles } from 'lucide-react';
import { ALL_INTERESTS } from '@/lib/interests';
import { saveOnboarding } from '@/lib/store';
import { Interest, Intention, OnboardingData } from '@/types';
import { createClient } from '@/lib/supabase/client';

const INTENTIONS: { id: Intention; emoji: string; label: string }[] = [
  { id: 'play', emoji: '🎮', label: 'Jugar juntos' },
  { id: 'learn', emoji: '📚', label: 'Aprender' },
  { id: 'teach', emoji: '🧑‍🏫', label: 'Enseñar' },
  { id: 'build', emoji: '🔨', label: 'Build / Colab' },
  { id: 'attend', emoji: '🎟️', label: 'Asistir a eventos' },
  { id: 'host', emoji: '🏠', label: 'Organizar' },
  { id: 'friends', emoji: '👥', label: 'Hacer amigos' },
  { id: 'date', emoji: '💜', label: 'Citas' },
];

const PROMPTS = [
  'Mi hot take sobre [interés] es…',
  'Busco a alguien que…',
  'Lo mejor que he hecho / jugado / construido es…',
  'Siempre haré tiempo para…',
];

const AVATARS = [
  'https://images.unsplash.com/photo-1535713875-d780754f349f?auto=format&fit=crop&w=200&h=200&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&h=200&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&h=200&q=80',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&h=200&q=80',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&h=200&q=80',
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const TOTAL_STEPS = 4;

  // Step 1
  const [selectedInterests, setSelectedInterests] = useState<Interest[]>([]);

  // Step 2
  const [intentions, setIntentions] = useState<Record<string, Intention[]>>({});
  const [currentInterestIdx, setCurrentInterestIdx] = useState(0);

  // Step 3
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [location, setLocation] = useState('');
  const [selectedPrompts, setSelectedPrompts] = useState<string[]>([PROMPTS[0], PROMPTS[3]]);
  const [promptAnswers, setPromptAnswers] = useState<Record<string, string>>({});

  // Step 4
  const [avatarIndex, setAvatarIndex] = useState(0);

  const toggleInterest = (interest: Interest) => {
    setSelectedInterests((prev) => {
      const exists = prev.find((i) => i.id === interest.id);
      if (exists) return prev.filter((i) => i.id !== interest.id);
      if (prev.length >= 5) return prev;
      return [...prev, interest];
    });
  };

  const toggleIntention = (interestId: string, intention: Intention) => {
    setIntentions((prev) => {
      const existing = prev[interestId] || [];
      const exists = existing.includes(intention);
      return {
        ...prev,
        [interestId]: exists
          ? existing.filter((i) => i !== intention)
          : [...existing, intention],
      };
    });
  };

  const handleNext = () => {
    if (step === 2 && currentInterestIdx < selectedInterests.length - 1) {
      setCurrentInterestIdx((prev) => prev + 1);
      return;
    }
    if (step < TOTAL_STEPS) {
      setStep((s) => s + 1);
      setCurrentInterestIdx(0);
    }
  };

  const handleBack = () => {
    if (step === 2 && currentInterestIdx > 0) {
      setCurrentInterestIdx((prev) => prev - 1);
      return;
    }
    if (step > 1) setStep((s) => s - 1);
  };

  const handleFinish = async () => {
    const data: OnboardingData = {
      selectedInterests,
      intentions,
      name: name || 'Tú',
      age: age || '25',
      location: location || 'CDMX',
      prompts: selectedPrompts.map((q) => ({
        question: q,
        answer: promptAnswers[q] || '',
      })),
      avatarIndex,
    };
    saveOnboarding(data);

    // Save to Supabase if authenticated
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const username = `user_${user.id.slice(0, 8)}`;
        const parsedAge = parseInt(age) || 25;
        const today = new Date();
        const birthYear = today.getFullYear() - parsedAge;
        const birthDate = `${birthYear}-01-01`;

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const supabaseAny = supabase as any;
        await supabaseAny.from('profiles').update({
          username,
          display_name: name || 'Usuario',
          bio: null,
          birth_date: birthDate,
          age_verified: parsedAge >= 18,
          location_city: location || 'CDMX',
          avatar_url: `https://api.dicebear.com/9.x/avataaars/svg?seed=${username}`,
        }).eq('id', user.id);

        // Lookup interest UUIDs by slug and upsert user_interests
        for (const interest of selectedInterests) {
          const { data: interestRow } = await supabaseAny
            .from('interests')
            .select('id')
            .eq('slug', interest.id)
            .single();

          if (interestRow?.id) {
            await supabaseAny.from('user_interests').upsert({
              user_id: user.id,
              interest_id: interestRow.id,
              intention: intentions[interest.id] || ['friends'],
              intensity: 'casual',
            });
          }
        }
      }
    } catch {
      // Non-blocking: localStorage was already saved
    }

    router.push('/discover');
  };

  const canProceed = () => {
    if (step === 1) return selectedInterests.length >= 1;
    if (step === 2) return true;
    if (step === 3) return name.trim().length > 0;
    return true;
  };

  const currentInterest = selectedInterests[currentInterestIdx];
  const progress = (step / TOTAL_STEPS) * 100;

  return (
    <div className="min-h-screen bg-mesh-bg flex flex-col max-w-md mx-auto">
      {/* Progress bar */}
      <div className="w-full h-1 bg-mesh-surface">
        <motion.div
          className="h-full bg-gradient-to-r from-mesh-violet to-mesh-violet-light"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.4, ease: 'easeInOut' }}
        />
      </div>

      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4">
        <button
          onClick={handleBack}
          className={`p-2 rounded-xl text-mesh-muted hover:text-mesh-text transition-colors ${step === 1 ? 'opacity-0 pointer-events-none' : ''}`}
        >
          <ChevronLeft size={24} />
        </button>
        <div className="flex gap-1.5">
          {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i < step ? 'w-8 bg-mesh-violet-light' : 'w-4 bg-mesh-border'
              }`}
            />
          ))}
        </div>
        <div className="w-10" />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          {/* STEP 1 */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              className="px-5 pb-32"
            >
              <div className="pt-6 mb-6">
                <h1 className="text-3xl font-black text-mesh-text mb-2">
                  ¿Qué te apasiona?
                </h1>
                <p className="text-mesh-muted text-sm">
                  Elige hasta 5 intereses. Te matcheamos por lo que te mueve.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {ALL_INTERESTS.map((interest) => {
                  const isSelected = selectedInterests.some((i) => i.id === interest.id);
                  return (
                    <motion.button
                      key={interest.id}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => toggleInterest(interest)}
                      className={`relative p-4 rounded-2xl border-2 transition-all duration-200 text-left ${
                        isSelected
                          ? 'border-mesh-violet-light bg-mesh-violet/10'
                          : 'border-mesh-border bg-mesh-card hover:border-mesh-violet/50'
                      }`}
                    >
                      <div className="text-3xl mb-2">{interest.emoji}</div>
                      <div className="font-semibold text-mesh-text text-sm">{interest.name}</div>
                      {isSelected && (
                        <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-mesh-violet-light flex items-center justify-center">
                          <Check size={12} className="text-white" strokeWidth={3} />
                        </div>
                      )}
                      {isSelected && (
                        <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${interest.color} opacity-10 pointer-events-none`} />
                      )}
                    </motion.button>
                  );
                })}
              </div>

              <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto p-5 bg-mesh-bg border-t border-mesh-border">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-mesh-muted text-sm">{selectedInterests.length}/5 seleccionados</span>
                  {selectedInterests.length > 0 && (
                    <div className="flex gap-1">
                      {selectedInterests.map((i) => (
                        <span key={i.id} className="text-lg">{i.emoji}</span>
                      ))}
                    </div>
                  )}
                </div>
                <button
                  onClick={handleNext}
                  disabled={!canProceed()}
                  className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-mesh-violet to-mesh-violet-light text-white font-bold text-lg rounded-2xl disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 active:scale-98 transition-all"
                >
                  Continuar
                  <ChevronRight size={20} />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 2 */}
          {step === 2 && currentInterest && (
            <motion.div
              key={`step2-${currentInterestIdx}`}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              className="px-5 pb-32"
            >
              <div className="pt-6 mb-6">
                <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r ${currentInterest.color} text-white font-bold mb-4`}>
                  <span className="text-2xl">{currentInterest.emoji}</span>
                  <span>{currentInterest.name}</span>
                </div>
                <h1 className="text-2xl font-black text-mesh-text mb-2">
                  ¿Qué quieres hacer?
                </h1>
                <p className="text-mesh-muted text-sm">
                  ({currentInterestIdx + 1}/{selectedInterests.length}) Elige todo lo que aplique.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {INTENTIONS.map((intention) => {
                  const isSelected = (intentions[currentInterest.id] || []).includes(intention.id);
                  const isDate = intention.id === 'date';
                  return (
                    <motion.button
                      key={intention.id}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => toggleIntention(currentInterest.id, intention.id)}
                      className={`p-4 rounded-2xl border-2 text-left transition-all ${
                        isSelected
                          ? 'border-mesh-violet-light bg-mesh-violet/10'
                          : 'border-mesh-border bg-mesh-card hover:border-mesh-violet/50'
                      } ${isDate ? 'opacity-60' : ''}`}
                    >
                      <div className={`text-2xl mb-1.5 ${isDate ? 'text-base' : ''}`}>{intention.emoji}</div>
                      <div className={`font-semibold text-mesh-text ${isDate ? 'text-xs text-mesh-muted' : 'text-sm'}`}>
                        {intention.label}
                      </div>
                      {isSelected && (
                        <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-mesh-violet-light flex items-center justify-center">
                          <Check size={10} className="text-white" strokeWidth={3} />
                        </div>
                      )}
                    </motion.button>
                  );
                })}
              </div>

              <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto p-5 bg-mesh-bg border-t border-mesh-border">
                <button
                  onClick={handleNext}
                  className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-mesh-violet to-mesh-violet-light text-white font-bold text-lg rounded-2xl hover:opacity-90 active:scale-98 transition-all"
                >
                  {currentInterestIdx < selectedInterests.length - 1 ? 'Siguiente interés' : 'Continuar'}
                  <ChevronRight size={20} />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              className="px-5 pb-32"
            >
              <div className="pt-6 mb-6">
                <h1 className="text-3xl font-black text-mesh-text mb-2">
                  Cuéntanos de ti
                </h1>
                <p className="text-mesh-muted text-sm">Así te conoce tu gente.</p>
              </div>

              <div className="space-y-4 mb-6">
                <div>
                  <label className="text-xs font-semibold text-mesh-muted uppercase tracking-wider mb-1.5 block">
                    Nombre *
                  </label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Tu nombre"
                    className="w-full bg-mesh-card border border-mesh-border rounded-xl px-4 py-3 text-mesh-text placeholder-mesh-muted focus:outline-none focus:border-mesh-violet transition-colors"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-mesh-muted uppercase tracking-wider mb-1.5 block">
                      Edad
                    </label>
                    <input
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      type="number"
                      placeholder="25"
                      min="18"
                      max="99"
                      className="w-full bg-mesh-card border border-mesh-border rounded-xl px-4 py-3 text-mesh-text placeholder-mesh-muted focus:outline-none focus:border-mesh-violet transition-colors"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-mesh-muted uppercase tracking-wider mb-1.5 block">
                      Ciudad
                    </label>
                    <input
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="CDMX"
                      className="w-full bg-mesh-card border border-mesh-border rounded-xl px-4 py-3 text-mesh-text placeholder-mesh-muted focus:outline-none focus:border-mesh-violet transition-colors"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-mesh-text mb-3">
                  Elige 2 prompts para responder
                </h3>
                <div className="space-y-3">
                  {PROMPTS.map((prompt) => {
                    const isSelected = selectedPrompts.includes(prompt);
                    return (
                      <div key={prompt} className={`rounded-2xl border-2 overflow-hidden transition-all ${isSelected ? 'border-mesh-violet-light' : 'border-mesh-border'}`}>
                        <button
                          onClick={() => {
                            setSelectedPrompts((prev) => {
                              if (prev.includes(prompt)) return prev.filter((p) => p !== prompt);
                              if (prev.length >= 2) return [prev[1], prompt];
                              return [...prev, prompt];
                            });
                          }}
                          className="w-full p-3 text-left flex items-center gap-3 bg-mesh-card hover:bg-mesh-surface transition-colors"
                        >
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${isSelected ? 'border-mesh-violet-light bg-mesh-violet-light' : 'border-mesh-border'}`}>
                            {isSelected && <Check size={10} className="text-white" strokeWidth={3} />}
                          </div>
                          <span className="text-sm text-mesh-text font-medium">{prompt}</span>
                        </button>
                        {isSelected && (
                          <div className="bg-mesh-surface px-3 pb-3">
                            <textarea
                              value={promptAnswers[prompt] || ''}
                              onChange={(e) => setPromptAnswers((prev) => ({ ...prev, [prompt]: e.target.value }))}
                              placeholder="Tu respuesta…"
                              rows={2}
                              className="w-full bg-transparent text-sm text-mesh-text placeholder-mesh-muted focus:outline-none resize-none mt-2"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto p-5 bg-mesh-bg border-t border-mesh-border">
                <button
                  onClick={handleNext}
                  disabled={!canProceed()}
                  className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-mesh-violet to-mesh-violet-light text-white font-bold text-lg rounded-2xl disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition-all"
                >
                  Casi listo
                  <ChevronRight size={20} />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 4 */}
          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              className="px-5 pb-32"
            >
              <div className="pt-6 mb-6">
                <h1 className="text-3xl font-black text-mesh-text mb-2">
                  Tu foto de vibe
                </h1>
                <p className="text-mesh-muted text-sm">Elige un avatar que te represente.</p>
              </div>

              <div className="grid grid-cols-3 gap-3 mb-8">
                {AVATARS.map((url, i) => (
                  <motion.button
                    key={i}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setAvatarIndex(i)}
                    className={`relative aspect-square rounded-2xl overflow-hidden border-3 transition-all ${
                      avatarIndex === i ? 'border-mesh-violet-light ring-2 ring-mesh-violet-light scale-105' : 'border-mesh-border'
                    }`}
                    style={{ borderWidth: avatarIndex === i ? 3 : 2 }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt={`Avatar ${i + 1}`} className="w-full h-full object-cover" />
                    {avatarIndex === i && (
                      <div className="absolute inset-0 bg-mesh-violet/20 flex items-center justify-center">
                        <div className="w-8 h-8 rounded-full bg-mesh-violet-light flex items-center justify-center">
                          <Check size={16} className="text-white" strokeWidth={3} />
                        </div>
                      </div>
                    )}
                  </motion.button>
                ))}
              </div>

              {/* Profile ready preview */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
                className="bg-mesh-card rounded-2xl border border-mesh-border p-5 mb-6"
              >
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-mesh-violet-light flex-shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={AVATARS[avatarIndex]} alt="Tu avatar" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h3 className="font-bold text-mesh-text">{name || 'Tu nombre'}</h3>
                    <p className="text-mesh-muted text-sm">{age || '—'} · {location || '—'}</p>
                    <div className="flex gap-1 mt-1 flex-wrap">
                      {selectedInterests.slice(0, 3).map((i) => (
                        <span key={i.id} className="text-sm">{i.emoji}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>

              <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto p-5 bg-mesh-bg border-t border-mesh-border">
                <button
                  onClick={handleFinish}
                  className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-mesh-coral to-orange-500 text-white font-bold text-lg rounded-2xl hover:opacity-90 active:scale-98 transition-all shadow-lg shadow-mesh-coral/30"
                >
                  <Sparkles size={20} />
                  Encontrar mi gente
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
