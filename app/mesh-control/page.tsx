'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import type { SuggestionStatus } from '@/types';

const ADMIN_EMAIL = 'joserogelioteran@gmail.com';

// ─── Types ────────────────────────────────────────────────────────────────────

type Stats = {
  totalUsers: number;
  totalMatches: number;
  totalMissions: number;
  totalSuggestions: number;
  totalMessages: number;
  totalVotes: number;
};

type SuggestionRow = {
  id: string;
  title: string;
  type: string;
  votes_count: number;
  status: SuggestionStatus;
  admin_notes: string | null;
  roadmap_priority: number | null;
  created_at: string;
  is_anonymous: boolean;
  user_id: string | null;
};

type ProfileRow = {
  id: string;
  username: string;
  display_name: string | null;
  location_city: string | null;
  created_at: string;
  is_premium: boolean;
  reputation_score: number;
};

type MatchRow = {
  id: string;
  user1_id: string;
  user2_id: string;
  created_at: string;
};

type MessageRow = {
  id: string;
  match_id: string;
  sender_id: string;
  created_at: string;
};

// ─── Status config ────────────────────────────────────────────────────────────

const STATUS_OPTIONS: { value: SuggestionStatus; label: string; color: string }[] = [
  { value: 'pending', label: 'Pendiente', color: '#f59e0b' },
  { value: 'reviewing', label: 'Revisando', color: '#3b82f6' },
  { value: 'approved', label: 'Aprobado', color: '#10b981' },
  { value: 'launched', label: 'Lanzado', color: '#00ff88' },
  { value: 'wontdo', label: 'No haremos', color: '#ef4444' },
  { value: 'rejected', label: 'Rechazado', color: '#dc2626' },
];

function statusColor(status: SuggestionStatus): string {
  return STATUS_OPTIONS.find((s) => s.value === status)?.color ?? '#6b7280';
}

function statusLabel(status: SuggestionStatus): string {
  return STATUS_OPTIONS.find((s) => s.value === status)?.label ?? status;
}

// ─── Stat card ────────────────────────────────────────────────────────────────

function StatCard({ label, value, icon }: { label: string; value: number | string; icon: string }) {
  return (
    <div className="bg-[#1A1A26] border border-[#2A2A3A] rounded-2xl p-5">
      <div className="text-2xl mb-2">{icon}</div>
      <div className="text-2xl font-black text-white">{value}</div>
      <div className="text-[#6B7280] text-sm mt-1">{label}</div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function AdminPage() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  // Data
  const [stats, setStats] = useState<Stats | null>(null);
  const [suggestions, setSuggestions] = useState<SuggestionRow[]>([]);
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [recentMatches, setRecentMatches] = useState<MatchRow[]>([]);
  const [recentMessages, setRecentMessages] = useState<MessageRow[]>([]);

  // Editing state per suggestion
  const [edits, setEdits] = useState<Record<string, { status: SuggestionStatus; admin_notes: string; roadmap_priority: string }>>({});
  const [saving, setSaving] = useState<string | null>(null);

  // ── Auth check ──────────────────────────────────────────────────────────────
  useEffect(() => {
    async function checkAuth() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || user.email !== ADMIN_EMAIL) {
        router.replace('/');
        return;
      }
      setAuthorized(true);
      loadData();
    }
    checkAuth();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Load data ───────────────────────────────────────────────────────────────
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      // Suggestions
      const { data: suggs } = await supabase
        .from('suggestions')
        .select('*')
        .order('created_at', { ascending: false });

      if (suggs) {
        setSuggestions(suggs as SuggestionRow[]);
        // Init edits
        const initEdits: typeof edits = {};
        suggs.forEach((s: SuggestionRow) => {
          initEdits[s.id] = {
            status: s.status,
            admin_notes: s.admin_notes ?? '',
            roadmap_priority: s.roadmap_priority?.toString() ?? '',
          };
        });
        setEdits(initEdits);
      }

      // Profiles (last 20)
      const { data: profs } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);

      if (profs) setProfiles(profs as ProfileRow[]);

      // Matches (last 10)
      const { data: matchData } = await supabase
        .from('matches')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);

      if (matchData) setRecentMatches(matchData as MatchRow[]);

      // Messages (last 10)
      const { data: msgData } = await supabase
        .from('messages')
        .select('id, match_id, sender_id, created_at')
        .order('created_at', { ascending: false })
        .limit(10);

      if (msgData) setRecentMessages(msgData as MessageRow[]);

      // Stats
      const [
        { count: usersCount },
        { count: matchesCount },
        { count: suggsCount },
        { count: msgsCount },
        { count: votesCount },
      ] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('matches').select('*', { count: 'exact', head: true }),
        supabase.from('suggestions').select('*', { count: 'exact', head: true }),
        supabase.from('messages').select('*', { count: 'exact', head: true }),
        supabase.from('suggestion_votes').select('*', { count: 'exact', head: true }),
      ]);

      setStats({
        totalUsers: usersCount ?? 0,
        totalMatches: matchesCount ?? 0,
        totalMissions: 0, // no missions table yet
        totalSuggestions: suggsCount ?? 0,
        totalMessages: msgsCount ?? 0,
        totalVotes: votesCount ?? 0,
      });
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  // ── Save suggestion edit ────────────────────────────────────────────────────
  async function saveSuggestion(id: string) {
    const edit = edits[id];
    if (!edit) return;
    setSaving(id);

    const res = await fetch('/api/admin/suggestions', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id,
        status: edit.status,
        admin_notes: edit.admin_notes || null,
        roadmap_priority: edit.roadmap_priority ? parseInt(edit.roadmap_priority) : null,
      }),
    });

    if (res.ok) {
      const { suggestion } = await res.json();
      setSuggestions((prev) => prev.map((s) => (s.id === id ? { ...s, ...suggestion } : s)));
    }

    setSaving(null);
  }

  // ── Render ──────────────────────────────────────────────────────────────────
  if (!authorized || loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="text-[#6B7280] text-sm">
          {!authorized ? 'Verificando acceso...' : 'Cargando panel...'}
        </div>
      </div>
    );
  }

  const now = new Date().toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-[#F0F0FF] pb-20">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-[#0a0a0f]/90 backdrop-blur-xl border-b border-[#2A2A3A] px-4 py-3 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-black">⚙️ Mesh Control</h1>
          <p className="text-[#6B7280] text-xs">Panel de Admin</p>
        </div>
        <div className="text-[#6B7280] text-xs bg-[#1A1A26] border border-[#2A2A3A] rounded-xl px-3 py-1.5">
          {now}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 space-y-12">

        {/* Stats */}
        {stats && (
          <section>
            <h2 className="text-xl font-black mb-5">📊 Estadísticas</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <StatCard icon="👥" label="Usuarios" value={stats.totalUsers} />
              <StatCard icon="💞" label="Matches" value={stats.totalMatches} />
              <StatCard icon="🎯" label="Misiones" value={stats.totalMissions} />
              <StatCard icon="💡" label="Sugerencias" value={stats.totalSuggestions} />
              <StatCard icon="💬" label="Mensajes" value={stats.totalMessages} />
              <StatCard icon="👍" label="Votos" value={stats.totalVotes} />
            </div>
          </section>
        )}

        {/* Sugerencias */}
        <section>
          <h2 className="text-xl font-black mb-5">💡 Gestión de Sugerencias</h2>

          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto rounded-2xl border border-[#2A2A3A] bg-[#1A1A26]">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#2A2A3A]">
                  <th className="text-left px-4 py-3 text-[#6B7280] font-semibold w-1/3">Título</th>
                  <th className="text-left px-4 py-3 text-[#6B7280] font-semibold">Tipo</th>
                  <th className="text-left px-4 py-3 text-[#6B7280] font-semibold">Votos</th>
                  <th className="text-left px-4 py-3 text-[#6B7280] font-semibold">Status</th>
                  <th className="text-left px-4 py-3 text-[#6B7280] font-semibold">Prioridad</th>
                  <th className="text-left px-4 py-3 text-[#6B7280] font-semibold">Notas admin</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {suggestions.map((s) => {
                  const edit = edits[s.id] ?? { status: s.status, admin_notes: '', roadmap_priority: '' };
                  return (
                    <tr key={s.id} className="border-b border-[#2A2A3A]/50 hover:bg-white/2 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-medium text-white line-clamp-2">{s.title}</div>
                        <div className="text-[#6B7280] text-xs mt-0.5">
                          {new Date(s.created_at).toLocaleDateString('es-MX')}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-full bg-white/8 text-xs font-medium">{s.type}</span>
                      </td>
                      <td className="px-4 py-3 font-bold text-violet-300">{s.votes_count}</td>
                      <td className="px-4 py-3">
                        <select
                          value={edit.status}
                          onChange={(e) => setEdits((prev) => ({ ...prev, [s.id]: { ...prev[s.id], status: e.target.value as SuggestionStatus } }))}
                          className="bg-[#0a0a0f] border border-[#2A2A3A] rounded-lg px-2 py-1 text-xs font-medium w-full"
                          style={{ color: statusColor(edit.status) }}
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value} style={{ color: opt.color }}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min={1}
                          max={3}
                          placeholder="1-3"
                          value={edit.roadmap_priority}
                          onChange={(e) => setEdits((prev) => ({ ...prev, [s.id]: { ...prev[s.id], roadmap_priority: e.target.value } }))}
                          className="bg-[#0a0a0f] border border-[#2A2A3A] rounded-lg px-2 py-1 text-xs w-16 text-center"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          placeholder="Nota interna..."
                          value={edit.admin_notes}
                          onChange={(e) => setEdits((prev) => ({ ...prev, [s.id]: { ...prev[s.id], admin_notes: e.target.value } }))}
                          className="bg-[#0a0a0f] border border-[#2A2A3A] rounded-lg px-2 py-1 text-xs w-full"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => saveSuggestion(s.id)}
                          disabled={saving === s.id}
                          className="px-3 py-1.5 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-xs font-bold rounded-lg transition-colors whitespace-nowrap"
                        >
                          {saving === s.id ? '...' : 'Guardar'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-4">
            {suggestions.map((s) => {
              const edit = edits[s.id] ?? { status: s.status, admin_notes: '', roadmap_priority: '' };
              return (
                <div key={s.id} className="bg-[#1A1A26] border border-[#2A2A3A] rounded-2xl p-4">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <div className="font-semibold text-sm text-white">{s.title}</div>
                      <div className="text-[#6B7280] text-xs mt-0.5">
                        {s.type} · {s.votes_count} votos · {new Date(s.created_at).toLocaleDateString('es-MX')}
                      </div>
                    </div>
                    <span
                      className="text-xs font-bold px-2 py-0.5 rounded-full flex-shrink-0"
                      style={{ color: statusColor(s.status), background: statusColor(s.status) + '22' }}
                    >
                      {statusLabel(s.status)}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <select
                      value={edit.status}
                      onChange={(e) => setEdits((prev) => ({ ...prev, [s.id]: { ...prev[s.id], status: e.target.value as SuggestionStatus } }))}
                      className="w-full bg-[#0a0a0f] border border-[#2A2A3A] rounded-xl px-3 py-2 text-sm"
                      style={{ color: statusColor(edit.status) }}
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value} style={{ color: opt.color }}>
                          {opt.label}
                        </option>
                      ))}
                    </select>

                    <div className="flex gap-2">
                      <input
                        type="number"
                        min={1}
                        max={3}
                        placeholder="Prioridad (1-3)"
                        value={edit.roadmap_priority}
                        onChange={(e) => setEdits((prev) => ({ ...prev, [s.id]: { ...prev[s.id], roadmap_priority: e.target.value } }))}
                        className="flex-1 bg-[#0a0a0f] border border-[#2A2A3A] rounded-xl px-3 py-2 text-sm"
                      />
                    </div>

                    <input
                      type="text"
                      placeholder="Nota de admin..."
                      value={edit.admin_notes}
                      onChange={(e) => setEdits((prev) => ({ ...prev, [s.id]: { ...prev[s.id], admin_notes: e.target.value } }))}
                      className="w-full bg-[#0a0a0f] border border-[#2A2A3A] rounded-xl px-3 py-2 text-sm"
                    />

                    <button
                      onClick={() => saveSuggestion(s.id)}
                      disabled={saving === s.id}
                      className="w-full py-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-sm font-bold rounded-xl transition-colors"
                    >
                      {saving === s.id ? 'Guardando...' : 'Guardar cambios'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Usuarios */}
        <section>
          <h2 className="text-xl font-black mb-5">👥 Usuarios recientes</h2>
          <div className="overflow-x-auto rounded-2xl border border-[#2A2A3A] bg-[#1A1A26]">
            <table className="w-full text-sm min-w-[540px]">
              <thead>
                <tr className="border-b border-[#2A2A3A]">
                  <th className="text-left px-4 py-3 text-[#6B7280] font-semibold">Usuario</th>
                  <th className="text-left px-4 py-3 text-[#6B7280] font-semibold">Ciudad</th>
                  <th className="text-left px-4 py-3 text-[#6B7280] font-semibold">Premium</th>
                  <th className="text-left px-4 py-3 text-[#6B7280] font-semibold">Rep.</th>
                  <th className="text-left px-4 py-3 text-[#6B7280] font-semibold">Registro</th>
                </tr>
              </thead>
              <tbody>
                {profiles.map((p) => (
                  <tr key={p.id} className="border-b border-[#2A2A3A]/40 hover:bg-white/2 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={`https://api.dicebear.com/7.x/shapes/svg?seed=${p.username}`}
                          alt=""
                          className="w-8 h-8 rounded-full bg-[#2A2A3A]"
                        />
                        <div>
                          <div className="font-medium text-white text-sm">{p.display_name ?? p.username}</div>
                          <div className="text-[#6B7280] text-xs">@{p.username}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#9CA3AF] text-sm">{p.location_city ?? '—'}</td>
                    <td className="px-4 py-3">
                      {p.is_premium ? (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-bold">Premium</span>
                      ) : (
                        <span className="text-xs text-[#6B7280]">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-violet-300 font-bold text-sm">{p.reputation_score}</td>
                    <td className="px-4 py-3 text-[#6B7280] text-xs">
                      {new Date(p.created_at).toLocaleDateString('es-MX')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Actividad reciente */}
        <section>
          <h2 className="text-xl font-black mb-5">⚡ Actividad reciente</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Matches */}
            <div className="bg-[#1A1A26] border border-[#2A2A3A] rounded-2xl p-5">
              <h3 className="font-bold text-base mb-4 text-violet-300">💞 Últimos matches</h3>
              <div className="space-y-3">
                {recentMatches.length === 0 && <p className="text-[#6B7280] text-sm">Sin datos</p>}
                {recentMatches.map((m) => (
                  <div key={m.id} className="flex items-center justify-between py-1.5 border-b border-[#2A2A3A]/50 last:border-0">
                    <div className="text-sm text-[#D1D5DB]">
                      <span className="font-mono text-xs text-[#6B7280]">{m.user1_id.slice(0, 8)}</span>
                      <span className="text-[#6B7280] mx-1">↔</span>
                      <span className="font-mono text-xs text-[#6B7280]">{m.user2_id.slice(0, 8)}</span>
                    </div>
                    <span className="text-[#6B7280] text-xs">
                      {new Date(m.created_at).toLocaleDateString('es-MX')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Messages */}
            <div className="bg-[#1A1A26] border border-[#2A2A3A] rounded-2xl p-5">
              <h3 className="font-bold text-base mb-4 text-cyan-300">💬 Últimos mensajes</h3>
              <div className="space-y-3">
                {recentMessages.length === 0 && <p className="text-[#6B7280] text-sm">Sin datos</p>}
                {recentMessages.map((msg) => (
                  <div key={msg.id} className="flex items-center justify-between py-1.5 border-b border-[#2A2A3A]/50 last:border-0">
                    <div className="text-sm text-[#D1D5DB]">
                      Usuario{' '}
                      <span className="font-mono text-xs text-cyan-400">{msg.sender_id.slice(0, 8)}</span>{' '}
                      envió mensaje en match{' '}
                      <span className="font-mono text-xs text-[#6B7280]">{msg.match_id.slice(0, 8)}</span>
                    </div>
                    <span className="text-[#6B7280] text-xs ml-2 flex-shrink-0">
                      {new Date(msg.created_at).toLocaleDateString('es-MX')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
