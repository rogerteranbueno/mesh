'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, ArrowLeft, Circle } from 'lucide-react';
import BottomNav from '@/components/BottomNav';
import { Interest } from '@/types';
import InterestBadge from '@/components/InterestBadge';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit', hour12: false });
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString('es', { day: 'numeric', month: 'short' });
}

function dicebearUrl(seed: string) {
  return `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
}

type DbMessage = {
  id: string;
  match_id: string;
  sender_id: string;
  content: string;
  created_at: string;
  sender?: {
    username: string;
    display_name: string | null;
    avatar_url: string | null;
  };
};

type MatchPartner = {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  location_city: string | null;
};

type DbMatch = {
  id: string;
  created_at: string;
  interest?: {
    id: string;
    slug: string;
    name: string;
    emoji: string;
  } | null;
  partner: MatchPartner;
  messages: DbMessage[];
};

export default function MatchesPage() {
  const [matches, setMatches] = useState<DbMatch[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<DbMatch | null>(null);
  const [messages, setMessages] = useState<DbMessage[]>([]);
  const [input, setInput] = useState('');
  const [mobileView, setMobileView] = useState<'list' | 'chat'>('list');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const channelRef = useRef<ReturnType<ReturnType<typeof createClient>['channel']> | null>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setIsLoggedIn(false);
        setLoading(false);
        return;
      }

      setIsLoggedIn(true);
      setCurrentUserId(user.id);

      // Fetch matches via API
      const res = await fetch('/api/match');
      if (res.ok) {
        const data = await res.json();
        const rawMatches: DbMatch[] = (data.matches || []).map((m: Record<string, unknown>) => ({
          id: m.id as string,
          created_at: m.created_at as string,
          interest: m.interest as DbMatch['interest'],
          partner: m.partner as MatchPartner,
          messages: [],
        }));
        setMatches(rawMatches);
      }

      setLoading(false);
    };

    load();
  }, []);

  const openChat = useCallback(async (match: DbMatch) => {
    setSelectedMatch(match);
    setMobileView('chat');
    setMessages([]);

    const supabase = createClient();

    // Fetch existing messages
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: msgs } = await (supabase as any)
      .from('messages')
      .select('*, sender:profiles!messages_sender_id_fkey(username, display_name, avatar_url)')
      .eq('match_id', match.id)
      .order('created_at', { ascending: true });

    if (msgs) setMessages(msgs as DbMessage[]);

    // Unsubscribe previous channel
    if (channelRef.current) {
      await supabase.removeChannel(channelRef.current);
    }

    // Subscribe to realtime
    const channel = supabase
      .channel(`messages:${match.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `match_id=eq.${match.id}`,
        },
        (payload) => {
          setMessages((prev) => {
            // Avoid duplicates
            const exists = prev.some((m) => m.id === (payload.new as DbMessage).id);
            if (exists) return prev;
            return [...prev, payload.new as DbMessage];
          });
        }
      )
      .subscribe();

    channelRef.current = channel;
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      const supabase = createClient();
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
      }
    };
  }, []);

  const sendMessage = async () => {
    if (!input.trim() || !selectedMatch || !currentUserId || sending) return;

    const text = input.trim();
    setInput('');
    setSending(true);

    const supabase = createClient();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: newMsg, error } = await (supabase as any)
      .from('messages')
      .insert({
        match_id: selectedMatch.id,
        sender_id: currentUserId,
        content: text,
      })
      .select('*, sender:profiles!messages_sender_id_fkey(username, display_name, avatar_url)')
      .single();

    if (!error && newMsg) {
      setMessages((prev) => {
        const exists = prev.some((m) => m.id === newMsg.id);
        if (exists) return prev;
        return [...prev, newMsg as DbMessage];
      });
    }

    setSending(false);
  };

  const getPartnerAvatar = (partner: MatchPartner) => {
    return partner.avatar_url || dicebearUrl(partner.username || partner.id);
  };

  const getPartnerName = (partner: MatchPartner) => {
    return partner.display_name || partner.username || 'Usuario';
  };

  const getMatchInterest = (match: DbMatch): Interest | null => {
    if (!match.interest) return null;
    return {
      id: match.interest.id,
      name: match.interest.name,
      emoji: match.interest.emoji,
      color: 'from-mesh-violet to-mesh-cyan',
    };
  };

  // Not logged in: show mock preview
  if (!isLoggedIn && !loading) {
    return (
      <div className="min-h-screen bg-mesh-bg flex flex-col max-w-md mx-auto">
        <div className="flex flex-col h-screen">
          <div className="px-5 pt-12 pb-4 flex-shrink-0">
            <h1 className="text-2xl font-black text-mesh-text">Matches</h1>
            <p className="text-mesh-muted text-sm">Tus conexiones te esperan</p>
          </div>
          <div className="flex-1 flex flex-col items-center justify-center px-8 text-center gap-4">
            <div className="text-5xl">💜</div>
            <h2 className="text-xl font-bold text-mesh-text">Inicia sesión para ver tus matches</h2>
            <p className="text-mesh-muted text-sm">Conecta con personas que comparten tus intereses y empieza a chatear en tiempo real.</p>
            <Link href="/auth" className="mt-2 px-6 py-3 bg-gradient-to-r from-mesh-violet to-mesh-violet-light text-white font-bold rounded-2xl hover:opacity-90 transition-all">
              Entrar a Mesh
            </Link>
          </div>
          <BottomNav />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-mesh-bg flex flex-col max-w-md mx-auto">
      {mobileView === 'list' || !selectedMatch ? (
        <div className="flex flex-col h-screen">
          <div className="px-5 pt-12 pb-4 flex-shrink-0">
            <h1 className="text-2xl font-black text-mesh-text">Matches</h1>
            <p className="text-mesh-muted text-sm">
              {loading ? 'Cargando…' : `${matches.length} conexiones esperando`}
            </p>
          </div>

          <div className="flex-1 overflow-y-auto px-4 pb-28">
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <div className="w-8 h-8 border-2 border-mesh-violet/30 border-t-mesh-violet rounded-full animate-spin" />
              </div>
            ) : matches.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center gap-3">
                <div className="text-5xl">🎯</div>
                <h3 className="text-lg font-bold text-mesh-text">Aún no hay matches</h3>
                <p className="text-mesh-muted text-sm">Sigue descubriendo personas para conectar.</p>
                <Link href="/discover" className="mt-2 px-5 py-2.5 bg-gradient-to-r from-mesh-violet to-mesh-violet-light text-white font-semibold rounded-xl text-sm hover:opacity-90 transition-all">
                  Ir a Discover
                </Link>
              </div>
            ) : (
              <>
                {/* New matches row */}
                <div className="mb-5">
                  <h3 className="text-xs font-semibold text-mesh-muted uppercase tracking-wider mb-3 px-1">
                    Nuevos matches
                  </h3>
                  <div className="flex gap-4 overflow-x-auto pb-2 -mx-1 px-1">
                    {matches.map((match) => (
                      <button
                        key={match.id}
                        onClick={() => openChat(match)}
                        className="flex-shrink-0 flex flex-col items-center gap-1.5"
                      >
                        <div className="relative">
                          <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-mesh-violet-light ring-2 ring-mesh-violet/30">
                            <img
                              src={getPartnerAvatar(match.partner)}
                              alt={getPartnerName(match.partner)}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-mesh-bg" />
                        </div>
                        <span className="text-[11px] text-mesh-muted font-medium">
                          {getPartnerName(match.partner).split(' ')[0]}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Conversations */}
                <div>
                  <h3 className="text-xs font-semibold text-mesh-muted uppercase tracking-wider mb-3 px-1">
                    Mensajes
                  </h3>
                  <div className="space-y-1">
                    {matches.map((match) => {
                      const interest = getMatchInterest(match);
                      return (
                        <motion.button
                          key={match.id}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => openChat(match)}
                          className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-mesh-card transition-colors text-left"
                        >
                          <div className="relative flex-shrink-0">
                            <div className="w-14 h-14 rounded-xl overflow-hidden border border-mesh-border">
                              <img
                                src={getPartnerAvatar(match.partner)}
                                alt={getPartnerName(match.partner)}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-green-500 rounded-full border-2 border-mesh-bg" />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-0.5">
                              <span className="font-semibold text-mesh-text text-sm">{getPartnerName(match.partner)}</span>
                              <span className="text-[10px] text-mesh-muted">{formatDate(match.created_at)}</span>
                            </div>
                            <p className="text-xs truncate text-mesh-muted">
                              Matched! ¡Di hola 👋
                            </p>
                            {interest && (
                              <div className="flex gap-1 mt-1">
                                <span className="text-[10px]">{interest.emoji} {interest.name}</span>
                              </div>
                            )}
                          </div>

                          <Circle size={8} className="text-mesh-violet-light fill-mesh-violet-light flex-shrink-0" />
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>

          <BottomNav />
        </div>
      ) : (
        /* CHAT VIEW */
        <div className="flex flex-col h-screen">
          {/* Chat header */}
          <div className="flex items-center gap-3 px-4 pt-12 pb-4 border-b border-mesh-border flex-shrink-0">
            <button
              onClick={() => {
                setSelectedMatch(null);
                setMobileView('list');
                const supabase = createClient();
                if (channelRef.current) {
                  supabase.removeChannel(channelRef.current);
                  channelRef.current = null;
                }
              }}
              className="text-mesh-muted hover:text-mesh-text transition-colors"
            >
              <ArrowLeft size={22} />
            </button>
            <div className="w-10 h-10 rounded-xl overflow-hidden border border-mesh-border flex-shrink-0">
              <img
                src={getPartnerAvatar(selectedMatch.partner)}
                alt={getPartnerName(selectedMatch.partner)}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-mesh-text text-sm leading-tight">{getPartnerName(selectedMatch.partner)}</h3>
              {getMatchInterest(selectedMatch) && (
                <div className="flex gap-1.5 mt-0.5 flex-wrap">
                  <InterestBadge interest={getMatchInterest(selectedMatch)!} size="sm" selected />
                </div>
              )}
            </div>
            <div className="flex items-center gap-1 text-green-400">
              <div className="w-2 h-2 rounded-full bg-green-400" />
              <span className="text-[10px]">Online</span>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
            {/* Match announcement */}
            <div className="text-center py-2">
              <span className="text-[11px] text-mesh-muted bg-mesh-surface px-3 py-1 rounded-full border border-mesh-border">
                ✨ Match el {formatDate(selectedMatch.created_at)}
              </span>
            </div>

            <AnimatePresence initial={false}>
              {messages.map((msg) => {
                const isMe = msg.sender_id === currentUserId;
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isMe && (
                      <div className="w-8 h-8 rounded-xl overflow-hidden mr-2 flex-shrink-0 self-end">
                        <img
                          src={msg.sender?.avatar_url || getPartnerAvatar(selectedMatch.partner)}
                          alt={msg.sender?.display_name || msg.sender?.username || 'Usuario'}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="max-w-[75%]">
                      <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                        isMe
                          ? 'bg-gradient-to-br from-mesh-violet to-mesh-violet-light text-white rounded-br-md'
                          : 'bg-mesh-card border border-mesh-border text-mesh-text rounded-bl-md'
                      }`}>
                        {msg.content}
                      </div>
                      <div className={`text-[10px] text-mesh-muted mt-0.5 ${isMe ? 'text-right' : 'text-left'}`}>
                        {formatTime(msg.created_at)}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="px-4 pb-6 pt-3 border-t border-mesh-border flex-shrink-0">
            <div className="flex gap-2 items-center">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) sendMessage(); }}
                placeholder={`Escríbele a ${getPartnerName(selectedMatch.partner).split(' ')[0]}…`}
                className="flex-1 bg-mesh-card border border-mesh-border rounded-2xl px-4 py-3 text-mesh-text placeholder-mesh-muted text-sm focus:outline-none focus:border-mesh-violet transition-colors"
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim() || sending}
                className="w-11 h-11 flex items-center justify-center rounded-xl bg-gradient-to-br from-mesh-violet to-mesh-violet-light text-white disabled:opacity-40 hover:opacity-90 active:scale-95 transition-all"
              >
                {sending ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Send size={16} />
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
