'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, Users, Zap, Rocket, Star, ChevronDown } from 'lucide-react';

const FLOATING_CARDS = [
  { emoji: '🔥', name: 'BBQ', color: 'from-orange-500 to-red-600', delay: 0 },
  { emoji: '🎮', name: 'Gaming', color: 'from-indigo-500 to-purple-600', delay: 0.3 },
  { emoji: '🚀', name: 'Emprender', color: 'from-blue-500 to-indigo-600', delay: 0.6 },
];

const MODES = [
  {
    icon: '👥',
    title: 'Hangout',
    desc: 'Encuentra gente con tus mismos intereses para hacer planes reales.',
    color: 'from-mesh-violet to-mesh-violet-light',
  },
  {
    icon: '⚡',
    title: 'Crew',
    desc: 'Únete a grupos activos de tu comunidad: gaming, fitness, foodies...',
    color: 'from-mesh-cyan to-blue-500',
  },
  {
    icon: '🔨',
    title: 'Collab',
    desc: 'Conecta con builders, artistas y founders para crear juntos.',
    color: 'from-mesh-coral to-orange-500',
  },
];

const STATS = [
  { value: '12,847', label: 'personas en Mesh' },
  { value: '3,241', label: 'matches esta semana' },
  { value: '841', label: 'misiones activas' },
];

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-mesh-bg overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-4 pt-16 pb-8">
        {/* Background effects */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-mesh-violet/10 blur-[100px]" />
          <div className="absolute top-1/3 left-1/4 w-[300px] h-[300px] rounded-full bg-mesh-cyan/8 blur-[80px]" />
          <div className="absolute bottom-1/4 right-1/4 w-[250px] h-[250px] rounded-full bg-mesh-coral/8 blur-[80px]" />
        </div>

        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3">
            {/* SVG Logo */}
            <svg width="44" height="44" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="22" cy="22" r="22" fill="url(#meshGrad)" />
              <circle cx="14" cy="14" r="3" fill="white" fillOpacity="0.9" />
              <circle cx="30" cy="14" r="3" fill="white" fillOpacity="0.9" />
              <circle cx="14" cy="30" r="3" fill="white" fillOpacity="0.9" />
              <circle cx="30" cy="30" r="3" fill="white" fillOpacity="0.9" />
              <circle cx="22" cy="22" r="4" fill="white" />
              <line x1="14" y1="14" x2="22" y2="22" stroke="white" strokeWidth="1.5" strokeOpacity="0.7" />
              <line x1="30" y1="14" x2="22" y2="22" stroke="white" strokeWidth="1.5" strokeOpacity="0.7" />
              <line x1="14" y1="30" x2="22" y2="22" stroke="white" strokeWidth="1.5" strokeOpacity="0.7" />
              <line x1="30" y1="30" x2="22" y2="22" stroke="white" strokeWidth="1.5" strokeOpacity="0.7" />
              <line x1="14" y1="14" x2="30" y2="14" stroke="white" strokeWidth="1" strokeOpacity="0.4" />
              <line x1="14" y1="30" x2="30" y2="30" stroke="white" strokeWidth="1" strokeOpacity="0.4" />
              <line x1="14" y1="14" x2="14" y2="30" stroke="white" strokeWidth="1" strokeOpacity="0.4" />
              <line x1="30" y1="14" x2="30" y2="30" stroke="white" strokeWidth="1" strokeOpacity="0.4" />
              <defs>
                <linearGradient id="meshGrad" x1="0" y1="0" x2="44" y2="44" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#7C3AED" />
                  <stop offset="1" stopColor="#06B6D4" />
                </linearGradient>
              </defs>
            </svg>
            <span className="text-3xl font-black text-mesh-text tracking-tight">mesh</span>
          </div>
        </motion.div>

        {/* Hero text */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="text-center max-w-lg mb-8"
        >
          <h1 className="text-5xl md:text-6xl font-black text-mesh-text leading-[1.05] mb-4">
            Find your{' '}
            <span className="bg-gradient-to-r from-mesh-violet-light to-mesh-cyan bg-clip-text text-transparent">
              people.
            </span>
            <br />
            Do your{' '}
            <span className="bg-gradient-to-r from-mesh-coral to-orange-400 bg-clip-text text-transparent">
              thing.
            </span>
          </h1>
          <p className="text-mesh-muted text-lg leading-relaxed">
            Match by what you love, not how you look. Conecta por intereses reales — gaming, BBQ, startups, música y más.
          </p>
        </motion.div>

        {/* Floating interest cards */}
        <div className="flex items-center justify-center gap-3 mb-10 flex-wrap">
          {FLOATING_CARDS.map((card, i) => (
            <motion.div
              key={card.name}
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.4 + card.delay, duration: 0.5 }}
              className={`animate-float`}
              style={{ animationDelay: `${i * 0.4}s` }}
            >
              <div className={`flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r ${card.color} shadow-lg shadow-black/30`}>
                <span className="text-2xl">{card.emoji}</span>
                <span className="text-white font-bold text-sm">{card.name}</span>
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA Button */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.8, duration: 0.5 }}
        >
          <Link
            href="/auth"
            className="group inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-mesh-violet to-mesh-violet-light text-white font-bold text-lg rounded-2xl shadow-lg shadow-mesh-violet/30 hover:shadow-mesh-violet/50 hover:scale-105 transition-all duration-300"
          >
            Get Started
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </Link>
          <p className="text-center text-mesh-muted text-sm mt-3">
            Gratis. Sin suscripción. Sin bullshit.
          </p>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce"
        >
          <ChevronDown size={24} className="text-mesh-muted" />
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4">
        <div className="max-w-md mx-auto">
          <div className="grid grid-cols-3 gap-4">
            {STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="text-center"
              >
                <div className="text-2xl font-black bg-gradient-to-r from-mesh-violet-light to-mesh-cyan bg-clip-text text-transparent">
                  {stat.value}
                </div>
                <div className="text-mesh-muted text-xs mt-1">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Modes Section */}
      <section className="py-16 px-4">
        <div className="max-w-md mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <h2 className="text-3xl font-black text-mesh-text mb-2">
              Tres formas de conectar
            </h2>
            <p className="text-mesh-muted">Elige cómo quieres meshearte</p>
          </motion.div>

          <div className="space-y-4">
            {MODES.map((mode, i) => (
              <motion.div
                key={mode.title}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="bg-mesh-card rounded-2xl border border-mesh-border p-5 flex items-center gap-4 hover:border-mesh-violet/40 transition-colors"
              >
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${mode.color} flex items-center justify-center text-2xl flex-shrink-0 shadow-lg`}>
                  {mode.icon}
                </div>
                <div>
                  <h3 className="font-bold text-mesh-text text-lg">{mode.title}</h3>
                  <p className="text-mesh-muted text-sm leading-relaxed">{mode.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 px-4 bg-mesh-surface/50">
        <div className="max-w-md mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <h2 className="text-3xl font-black text-mesh-text mb-2">
              Así de simple
            </h2>
          </motion.div>

          <div className="space-y-6">
            {[
              { step: '01', icon: <Star size={20} />, title: 'Elige tus intereses', desc: 'Gaming, BBQ, startups, música, fitness… lo que te mueve.' },
              { step: '02', icon: <Zap size={20} />, title: 'Define tu intención', desc: '¿Quieres jugar, aprender, enseñar, construir o simplemente hacer amigos?' },
              { step: '03', icon: <Users size={20} />, title: 'Mesh con tu gente', desc: 'Conecta con personas que comparten tus obsesiones. No solo tus gustos.' },
              { step: '04', icon: <Rocket size={20} />, title: 'Hazlo real', description: 'Misiones, crews, colabs. No solo chats — planes reales.' },
            ].map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="flex items-start gap-4"
              >
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-mesh-violet to-mesh-violet-light flex items-center justify-center text-white flex-shrink-0 shadow-lg shadow-mesh-violet/30">
                  {item.icon}
                </div>
                <div className="pt-1">
                  <div className="text-[10px] font-bold text-mesh-muted tracking-widest mb-1">STEP {item.step}</div>
                  <h3 className="font-bold text-mesh-text">{item.title}</h3>
                  <p className="text-mesh-muted text-sm">{item.desc || item.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 px-4">
        <div className="max-w-md mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-mesh-violet/20 to-mesh-cyan/20 rounded-3xl blur-xl" />
            <div className="relative bg-mesh-card rounded-3xl border border-mesh-violet/30 p-10">
              <div className="text-5xl mb-4">⚡</div>
              <h2 className="text-3xl font-black text-mesh-text mb-3">
                Tu gente te está buscando
              </h2>
              <p className="text-mesh-muted mb-8 leading-relaxed">
                12,847 personas ya están en Mesh. Alguien con tus mismos intereses está swipeando ahora mismo.
              </p>
              <Link
                href="/auth"
                className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-mesh-violet to-mesh-violet-light text-white font-bold text-lg rounded-2xl shadow-lg shadow-mesh-violet/30 hover:shadow-mesh-violet/50 hover:scale-105 transition-all duration-300"
              >
                Únete gratis
                <ArrowRight size={20} />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-4 border-t border-mesh-border">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-center gap-6 mb-6 flex-wrap">
            <Link href="/roadmap" className="text-mesh-muted hover:text-mesh-violet-light transition-colors text-sm font-medium">
              🗺️ Roadmap
            </Link>
            <Link href="/suggest" className="text-mesh-muted hover:text-mesh-violet-light transition-colors text-sm font-medium">
              💡 Sugerir algo
            </Link>
            <Link href="/auth" className="text-mesh-muted hover:text-mesh-violet-light transition-colors text-sm font-medium">
              🔐 Login
            </Link>
          </div>
          <p className="text-center text-mesh-muted text-sm">
            © 2025 Mesh · Find your people. Do your thing.
          </p>
        </div>
      </footer>
    </main>
  );
}
