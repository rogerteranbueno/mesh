'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

// ─── Data ─────────────────────────────────────────────────────────────────────

const FLOATING_CHIPS = [
  { emoji: '🌿', name: 'Cannabis', color: '#16a34a', delay: 0 },
  { emoji: '🎮', name: 'Gaming', color: '#7c3aed', delay: 0.4 },
  { emoji: '🔥', name: 'BBQ', color: '#ea580c', delay: 0.8 },
  { emoji: '🚀', name: 'Startups', color: '#2563eb', delay: 1.2 },
  { emoji: '🌈', name: 'LGBTQ+', color: '#db2777', delay: 1.6 },
  { emoji: '🐕', name: 'Mascotas', color: '#d97706', delay: 0.2 },
  { emoji: '🎵', name: 'Música', color: '#0891b2', delay: 0.6 },
  { emoji: '🏋️', name: 'Fitness', color: '#059669', delay: 1.0 },
  { emoji: '🗳️', name: 'Política', color: '#dc2626', delay: 1.4 },
  { emoji: '🌱', name: 'Desarrollo', color: '#65a30d', delay: 0.3 },
  { emoji: '📸', name: 'Foto', color: '#9333ea', delay: 0.9 },
  { emoji: '🍄', name: 'Microdosing', color: '#c026d3', delay: 1.8 },
];

const MARQUEE_ROW1 = [
  '🌿 Cannabis Culture',
  '🎮 Gaming',
  '🔥 BBQ',
  '🚀 Startups',
  '🎵 Música',
  '🐕 Mascotas',
  '📸 Fotografía',
  '🏋️ Fitness',
  '🌈 LGBTQ+',
  '🏄 Surf',
  '🎸 Bandas',
  '☕ Café',
];

const MARQUEE_ROW2 = [
  '🗳️ Política',
  '🌱 Desarrollo Humano',
  '🍄 Microdosing',
  '🧘 Yoga',
  '🏃 Running',
  '🎨 Arte',
  '📚 Lectura',
  '🎬 Cine',
  '💞 Poliamor',
  '🖤 Kink/BDSM Ed.',
  '🍺 Cerveza',
  '🌙 Espiritualidad',
];

const INTEREST_CARDS = [
  { emoji: '🌿', name: 'Cannabis Culture', desc: 'Comunidad sin juicios para consumidores conscientes', badge: '18+' },
  { emoji: '🎮', name: 'Gaming', desc: 'Squads, torneos y partidas espontáneas', badge: null },
  { emoji: '🔥', name: 'BBQ & Parrilla', desc: 'Asadores, recetas y reuniones carnívoras', badge: null },
  { emoji: '🐕', name: 'Mascotas', desc: 'Perritos, gatitos y sus dueños locos', badge: null },
  { emoji: '🗳️', name: 'Política', desc: 'Debate real, sin echo chambers', badge: null },
  { emoji: '🌱', name: 'Desarrollo Humano', desc: 'Mindset, hábitos, crecimiento personal', badge: null },
  { emoji: '🌈', name: 'LGBTQ+', desc: 'Comunidad segura, sin filtros', badge: null },
  { emoji: '🚀', name: 'Emprendimiento', desc: 'Founders, builders y side-hustlers', badge: null },
  { emoji: '🍄', name: 'Microdosing', desc: 'Experiencias psicodélicas con intención', badge: '18+' },
];

const CARD_COLORS = [
  'from-green-900/50 to-green-800/20 border-green-700/30',
  'from-violet-900/50 to-violet-800/20 border-violet-700/30',
  'from-orange-900/50 to-orange-800/20 border-orange-700/30',
  'from-amber-900/50 to-amber-800/20 border-amber-700/30',
  'from-red-900/50 to-red-800/20 border-red-700/30',
  'from-emerald-900/50 to-emerald-800/20 border-emerald-700/30',
  'from-pink-900/50 to-pink-800/20 border-pink-700/30',
  'from-blue-900/50 to-blue-800/20 border-blue-700/30',
  'from-purple-900/50 to-purple-800/20 border-purple-700/30',
];

const MODES = [
  {
    icon: '👥',
    title: 'Hangout',
    desc: 'Encuentra gente con tus mismos intereses para hacer planes reales. Sin compromiso, puro disfrute.',
    gradient: 'from-violet-600 to-purple-700',
    glow: 'shadow-violet-500/30',
  },
  {
    icon: '⚡',
    title: 'Crew',
    desc: 'Únete a grupos activos de tu comunidad: gaming, fitness, foodies. Tu tribu te espera.',
    gradient: 'from-cyan-600 to-blue-700',
    glow: 'shadow-cyan-500/30',
  },
  {
    icon: '🔨',
    title: 'Collab',
    desc: 'Conecta con builders, artistas y founders para crear juntos. Ideas que se vuelven realidad.',
    gradient: 'from-orange-600 to-red-700',
    glow: 'shadow-orange-500/30',
  },
];

const STEPS = [
  { num: '01', title: 'Elige lo que te mueve', desc: 'Intereses, obsesiones, hobbies. Sin límites de lo políticamente correcto.' },
  { num: '02', title: 'Di para qué', desc: 'Jugar, aprender, hacer amigos, construir algo. Tu intención define el match.' },
  { num: '03', title: 'Conecta con quien también quiere', desc: 'Algoritmo por interés real, no por cara. Mucho más preciso.' },
  { num: '04', title: 'Hazlo real', desc: 'Misiones, crews, planes concretos. No solo chats — cosas que pasan.' },
];

const TESTIMONIALS = [
  { text: 'Encontré mi squad de Fortnite en 2 días. Sin toxicidad.', handle: '@alex_gaming', city: 'CDMX' },
  { text: 'Hice match con mi co-founder aquí. Lanzamos hace 3 meses.', handle: '@morgan_builds', city: 'MTY' },
  { text: 'Por fin un lugar donde hablar de cannabis sin juicios.', handle: '@diego_weed', city: 'CDMX' },
  { text: 'Armé mi crew de running. Salimos cada domingo.', handle: '@camila_run', city: 'MTY' },
];

// ─── SVG Logo ─────────────────────────────────────────────────────────────────

function MeshLogo({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="22" cy="22" r="22" fill="url(#meshGradLogo)" />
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
        <linearGradient id="meshGradLogo" x1="0" y1="0" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7C3AED" />
          <stop offset="1" stopColor="#06B6D4" />
        </linearGradient>
      </defs>
    </svg>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function LandingPage() {
  const marqueeRow1 = [...MARQUEE_ROW1, ...MARQUEE_ROW1];
  const marqueeRow2 = [...MARQUEE_ROW2, ...MARQUEE_ROW2];

  return (
    <main className="min-h-screen bg-[#0a0a0f] overflow-x-hidden text-[#F0F0FF]">

      {/* ── NAVBAR ─────────────────────────────────────────────────────────── */}
      <nav className="sticky top-0 z-50 w-full px-4 py-3 flex items-center justify-between backdrop-blur-xl bg-[#0a0a0f]/80 border-b border-white/5">
        <div className="flex items-center gap-2">
          <MeshLogo size={32} />
          <span className="text-xl font-black tracking-tight">mesh</span>
        </div>
        <Link
          href="/auth"
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-500 text-white text-sm font-bold hover:opacity-90 transition-opacity"
        >
          Entrar
        </Link>
      </nav>

      {/* ── HERO ───────────────────────────────────────────────────────────── */}
      <section className="relative min-h-[calc(100vh-56px)] flex flex-col items-center justify-center px-4 pt-12 pb-20 overflow-hidden">
        {/* Background glows */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[700px] rounded-full bg-violet-600/10 blur-[120px]" />
          <div className="absolute top-1/3 left-1/4 w-[350px] h-[350px] rounded-full bg-cyan-500/8 blur-[90px]" />
          <div className="absolute bottom-1/3 right-1/4 w-[300px] h-[300px] rounded-full bg-pink-600/8 blur-[90px]" />
        </div>

        {/* Floating chips — scattered */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {FLOATING_CHIPS.map((chip, i) => {
            const positions = [
              { top: '12%', left: '5%' },
              { top: '8%', right: '10%' },
              { top: '22%', left: '2%' },
              { top: '18%', right: '4%' },
              { top: '60%', left: '3%' },
              { top: '55%', right: '5%' },
              { top: '70%', left: '8%' },
              { top: '72%', right: '3%' },
              { top: '35%', left: '1%' },
              { top: '38%', right: '2%' },
              { top: '85%', left: '6%' },
              { top: '82%', right: '8%' },
            ];
            const pos = positions[i % positions.length];
            return (
              <motion.div
                key={chip.name}
                className="absolute hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-white"
                style={{
                  ...pos,
                  backgroundColor: chip.color + '33',
                  border: `1px solid ${chip.color}55`,
                }}
                animate={{ y: [0, -12, 0] }}
                transition={{ repeat: Infinity, duration: 3 + (i % 3) * 0.5, delay: chip.delay, ease: 'easeInOut' }}
              >
                <span>{chip.emoji}</span>
                <span style={{ color: chip.color }}>{chip.name}</span>
              </motion.div>
            );
          })}
        </div>

        {/* Content */}
        <div className="relative z-10 text-center max-w-2xl mx-auto w-full">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-600/15 border border-violet-500/30 text-violet-300 text-sm font-medium mb-8"
          >
            <span>🚀</span>
            <span>Ya somos 15,000+ personas</span>
          </motion.div>

          {/* H1 */}
          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-5xl sm:text-6xl md:text-7xl font-black leading-[1.02] mb-6 tracking-tight"
          >
            Conecta por lo que{' '}
            <span className="bg-gradient-to-r from-violet-400 via-purple-300 to-cyan-400 bg-clip-text text-transparent">
              realmente te mueve
            </span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="text-[#9CA3AF] text-lg md:text-xl leading-relaxed mb-10 max-w-xl mx-auto"
          >
            Match por intereses, no por fotos. Cannabis, gaming, BBQ, startups, política, desarrollo humano, mascotas, música y 26 categorías más.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3"
          >
            <Link
              href="/auth"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-gradient-to-r from-violet-600 to-purple-500 text-white font-bold text-base rounded-2xl shadow-lg shadow-violet-600/30 hover:shadow-violet-600/50 hover:scale-105 transition-all duration-300"
            >
              Empieza gratis →
            </Link>
            <a
              href="#how"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-white/5 border border-white/10 text-[#D1D5DB] font-semibold text-base rounded-2xl hover:bg-white/10 transition-all duration-300"
            >
              Ver cómo funciona ↓
            </a>
          </motion.div>

          {/* Mobile floating chips — inline row */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="flex flex-wrap justify-center gap-2 mt-10 md:hidden"
          >
            {FLOATING_CHIPS.slice(0, 8).map((chip) => (
              <motion.span
                key={chip.name}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium"
                style={{ backgroundColor: chip.color + '25', border: `1px solid ${chip.color}44`, color: chip.color }}
                animate={{ y: [0, -6, 0] }}
                transition={{ repeat: Infinity, duration: 3 + chip.delay, ease: 'easeInOut' }}
              >
                {chip.emoji} {chip.name}
              </motion.span>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── MARQUEE ────────────────────────────────────────────────────────── */}
      <section className="py-10 overflow-hidden border-y border-white/5 bg-[#0d0d14]">
        {/* Row 1 — left */}
        <div className="marquee-track mb-4">
          <div className="marquee-content marquee-left">
            {marqueeRow1.map((item, i) => (
              <span key={i} className="inline-block px-5 py-2 mx-2 rounded-full bg-white/5 border border-white/8 text-sm font-medium text-[#D1D5DB] whitespace-nowrap">
                {item}
              </span>
            ))}
          </div>
        </div>
        {/* Row 2 — right */}
        <div className="marquee-track">
          <div className="marquee-content marquee-right">
            {marqueeRow2.map((item, i) => (
              <span key={i} className="inline-block px-5 py-2 mx-2 rounded-full bg-white/5 border border-white/8 text-sm font-medium text-[#D1D5DB] whitespace-nowrap">
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── PARA TODO LO QUE ERES ─────────────────────────────────────────── */}
      <section className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="text-4xl md:text-5xl font-black mb-3">
              Para todo lo que eres
            </h2>
            <p className="text-[#9CA3AF] text-lg">Sin filtros. Sin pretensiones. Intereses reales.</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {INTEREST_CARDS.map((card, i) => (
              <motion.div
                key={card.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className={`relative p-5 rounded-2xl border bg-gradient-to-br ${CARD_COLORS[i]} hover:scale-[1.02] transition-transform duration-300 cursor-default`}
              >
                {card.badge && (
                  <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-red-500/20 border border-red-500/30 text-red-400 text-[10px] font-bold">
                    {card.badge}
                  </span>
                )}
                <div className="text-4xl mb-3">{card.emoji}</div>
                <h3 className="font-bold text-base text-white mb-1">{card.name}</h3>
                <p className="text-[#9CA3AF] text-sm leading-snug">{card.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TRES FORMAS DE CONECTAR ────────────────────────────────────────── */}
      <section className="py-24 px-4 bg-[#0d0d14]">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="text-4xl md:text-5xl font-black mb-3">Tres formas de conectar</h2>
            <p className="text-[#9CA3AF] text-lg">Elige cómo quieres meshearte</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {MODES.map((mode, i) => (
              <motion.div
                key={mode.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12 }}
                className={`bg-[#1A1A26] rounded-3xl border border-white/8 p-7 hover:border-white/15 transition-colors shadow-xl ${mode.glow}`}
              >
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${mode.gradient} flex items-center justify-center text-3xl mb-5 shadow-lg`}>
                  {mode.icon}
                </div>
                <h3 className="text-xl font-black text-white mb-2">{mode.title}</h3>
                <p className="text-[#9CA3AF] leading-relaxed">{mode.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CÓMO FUNCIONA ─────────────────────────────────────────────────── */}
      <section id="how" className="py-24 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-black mb-3">Cómo funciona</h2>
            <p className="text-[#9CA3AF] text-lg">Cuatro pasos, sin complicaciones</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {STEPS.map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="flex items-start gap-5"
              >
                <div className="flex-shrink-0 text-6xl font-black bg-gradient-to-br from-violet-500 to-cyan-400 bg-clip-text text-transparent leading-none">
                  {step.num}
                </div>
                <div className="pt-1">
                  <h3 className="font-bold text-lg text-white mb-1">{step.title}</h3>
                  <p className="text-[#9CA3AF] leading-relaxed">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── EL MATCHING QUE FALTABA ────────────────────────────────────────── */}
      <section className="py-24 px-4 bg-[#0d0d14]">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="text-4xl md:text-5xl font-black mb-3">El matching que faltaba</h2>
            <p className="text-[#9CA3AF] text-lg">La diferencia es enorme</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Bad column */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="p-7 rounded-3xl bg-red-950/20 border border-red-500/20"
            >
              <div className="text-2xl font-black text-red-400 mb-5">❌ Otras apps</div>
              <div className="space-y-4">
                {[
                  { step: 'Match por cara', sub: '"Oye, guapo/a"' },
                  { step: '"Hola"', sub: '...' },
                  { step: 'Silencio', sub: 'Conversación muerta' },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-red-500 mt-2 flex-shrink-0" />
                    <div>
                      <div className="font-semibold text-red-300">{item.step}</div>
                      <div className="text-[#9CA3AF] text-sm">{item.sub}</div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Good column */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="p-7 rounded-3xl bg-emerald-950/20 border border-emerald-500/20"
            >
              <div className="text-2xl font-black text-emerald-400 mb-5">✅ Mesh</div>
              <div className="space-y-4">
                {[
                  { step: 'Match por interés', sub: 'Ambos aman Fortnite' },
                  { step: '"Oye, ¿jugamos hoy?"', sub: 'Conversación natural' },
                  { step: 'Plan real', sub: 'Partida esa misma tarde' },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 flex-shrink-0" />
                    <div>
                      <div className="font-semibold text-emerald-300">{item.step}</div>
                      <div className="text-[#9CA3AF] text-sm">{item.sub}</div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIOS ───────────────────────────────────────────────────── */}
      <section className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="text-4xl md:text-5xl font-black mb-3">Lo que dicen</h2>
            <p className="text-[#9CA3AF] text-lg">Gente real. Conexiones reales.</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {TESTIMONIALS.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-6 rounded-2xl bg-[#1A1A26] border border-white/8 hover:border-white/15 transition-colors"
              >
                <p className="text-white text-base leading-relaxed mb-4">"{t.text}"</p>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-xs font-bold text-white">
                    {t.handle[1].toUpperCase()}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-violet-300">{t.handle}</div>
                    <div className="text-xs text-[#6B7280]">{t.city}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA FINAL ─────────────────────────────────────────────────────── */}
      <section className="py-24 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative overflow-hidden rounded-3xl p-10 md:p-16 text-center"
            style={{ background: 'linear-gradient(135deg, #7c3aed22 0%, #06b6d422 100%)', border: '1px solid rgba(124,58,237,0.3)' }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-violet-600/15 to-cyan-500/10 pointer-events-none" />
            <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-violet-600/10 blur-[60px] pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-cyan-500/10 blur-[60px] pointer-events-none" />
            <div className="relative z-10">
              <div className="text-5xl mb-6">⚡</div>
              <h2 className="text-3xl md:text-4xl font-black text-white mb-4">
                Tu gente te está buscando
              </h2>
              <p className="text-[#9CA3AF] text-lg mb-10 max-w-lg mx-auto">
                15,000+ personas ya en Mesh. Alguien con tus mismos intereses está en la app ahora mismo.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href="/auth"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-violet-600 to-purple-500 text-white font-bold text-lg rounded-2xl shadow-lg shadow-violet-600/30 hover:shadow-violet-600/50 hover:scale-105 transition-all duration-300"
                >
                  Crear cuenta gratis
                </Link>
                <Link
                  href="#categorias"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/8 border border-white/15 text-[#D1D5DB] font-semibold text-lg rounded-2xl hover:bg-white/12 transition-all duration-300"
                >
                  Ver categorías
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── FOOTER ────────────────────────────────────────────────────────── */}
      <footer className="py-12 px-4 border-t border-white/5">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <MeshLogo size={28} />
              <div>
                <span className="font-black text-lg">mesh</span>
                <p className="text-[#6B7280] text-xs">Find your people. Do your thing.</p>
              </div>
            </div>

            <div className="flex items-center gap-6 flex-wrap justify-center">
              <Link href="/roadmap" className="text-[#6B7280] hover:text-violet-400 transition-colors text-sm">
                🗺️ Roadmap
              </Link>
              <Link href="/suggest" className="text-[#6B7280] hover:text-violet-400 transition-colors text-sm">
                💡 Sugerir
              </Link>
              <Link href="/auth" className="text-[#6B7280] hover:text-violet-400 transition-colors text-sm">
                🔐 Login
              </Link>
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#6B7280] hover:text-violet-400 transition-colors text-sm"
              >
                GitHub
              </a>
            </div>
          </div>

          <p className="text-center text-[#6B7280] text-sm mt-8">
            Hecho con 💜 en México · 2025
          </p>
        </div>
      </footer>
    </main>
  );
}
