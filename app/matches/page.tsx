'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { Send, ArrowLeft, Circle } from 'lucide-react';
import BottomNav from '@/components/BottomNav';
import { MOCK_MATCHES } from '@/lib/mock-data';
import { Match, ChatMessage } from '@/types';
import InterestBadge from '@/components/InterestBadge';

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit', hour12: false });
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString('es', { day: 'numeric', month: 'short' });
}

export default function MatchesPage() {
  const [matches] = useState<Match[]>(MOCK_MATCHES);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [messages, setMessages] = useState<Record<string, ChatMessage[]>>(
    Object.fromEntries(matches.map((m) => [m.id, m.messages])),
  );
  const [input, setInput] = useState('');
  const [mobileView, setMobileView] = useState<'list' | 'chat'>('list');

  const sendMessage = () => {
    if (!input.trim() || !selectedMatch) return;
    const newMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      senderId: 'me',
      text: input.trim(),
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => ({
      ...prev,
      [selectedMatch.id]: [...(prev[selectedMatch.id] || []), newMsg],
    }));
    setInput('');

    // Simulate reply after 1.2s
    setTimeout(() => {
      const replies = [
        '¡Qué bueno! 😄',
        'Totalmente de acuerdo',
        '¿Cuándo nos organizamos?',
        'Me interesa mucho eso',
        'Jajaja sí exacto',
        '¡Wow, qué cool!',
      ];
      const reply: ChatMessage = {
        id: `msg_${Date.now()}_reply`,
        senderId: selectedMatch.id,
        text: replies[Math.floor(Math.random() * replies.length)],
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => ({
        ...prev,
        [selectedMatch.id]: [...(prev[selectedMatch.id] || []), reply],
      }));
    }, 1200);
  };

  const selectMatch = (match: Match) => {
    setSelectedMatch(match);
    setMobileView('chat');
  };

  const currentMessages = selectedMatch ? messages[selectedMatch.id] || [] : [];

  return (
    <div className="min-h-screen bg-mesh-bg flex flex-col max-w-md mx-auto">
      {/* Mobile: show list or chat */}
      {/* Header */}
      {mobileView === 'list' || !selectedMatch ? (
        <div className="flex flex-col h-screen">
          <div className="px-5 pt-12 pb-4 flex-shrink-0">
            <h1 className="text-2xl font-black text-mesh-text">Matches</h1>
            <p className="text-mesh-muted text-sm">{matches.length} conexiones esperando</p>
          </div>

          {/* Match list */}
          <div className="flex-1 overflow-y-auto px-4 pb-28">
            {/* New matches row */}
            <div className="mb-5">
              <h3 className="text-xs font-semibold text-mesh-muted uppercase tracking-wider mb-3 px-1">
                Nuevos matches
              </h3>
              <div className="flex gap-4 overflow-x-auto pb-2 -mx-1 px-1">
                {matches.map((match) => (
                  <button
                    key={match.id}
                    onClick={() => selectMatch(match)}
                    className="flex-shrink-0 flex flex-col items-center gap-1.5"
                  >
                    <div className="relative">
                      <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-mesh-violet-light ring-2 ring-mesh-violet/30">
                        <Image
                          src={match.profile.photos[0]}
                          alt={match.profile.name}
                          width={64}
                          height={64}
                          className="w-full h-full object-cover"
                          unoptimized
                        />
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-mesh-bg" />
                    </div>
                    <span className="text-[11px] text-mesh-muted font-medium">
                      {match.profile.name.split(' ')[0]}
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
                  const msgs = messages[match.id] || [];
                  const lastMsg = msgs[msgs.length - 1];
                  const hasUnread = msgs.some((m) => m.senderId !== 'me');

                  return (
                    <motion.button
                      key={match.id}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => selectMatch(match)}
                      className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-mesh-card transition-colors text-left"
                    >
                      <div className="relative flex-shrink-0">
                        <div className="w-14 h-14 rounded-xl overflow-hidden border border-mesh-border">
                          <Image
                            src={match.profile.photos[0]}
                            alt={match.profile.name}
                            width={56}
                            height={56}
                            className="w-full h-full object-cover"
                            unoptimized
                          />
                        </div>
                        <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-green-500 rounded-full border-2 border-mesh-bg" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="font-semibold text-mesh-text text-sm">{match.profile.name}</span>
                          <span className="text-[10px] text-mesh-muted">{formatDate(match.matchedAt)}</span>
                        </div>
                        <p className={`text-xs truncate ${hasUnread ? 'text-mesh-text font-medium' : 'text-mesh-muted'}`}>
                          {lastMsg
                            ? lastMsg.senderId === 'me'
                              ? `Tú: ${lastMsg.text}`
                              : lastMsg.text
                            : 'Matched! ¡Di hola 👋'}
                        </p>
                        <div className="flex gap-1 mt-1 flex-wrap">
                          {match.sharedInterests.slice(0, 2).map((interest) => (
                            <span key={interest.id} className="text-[10px]">{interest.emoji} {interest.name}</span>
                          ))}
                        </div>
                      </div>

                      {hasUnread && (
                        <Circle size={8} className="text-mesh-violet-light fill-mesh-violet-light flex-shrink-0" />
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>

          <BottomNav />
        </div>
      ) : (
        /* CHAT VIEW */
        <div className="flex flex-col h-screen">
          {/* Chat header */}
          <div className="flex items-center gap-3 px-4 pt-12 pb-4 border-b border-mesh-border flex-shrink-0">
            <button
              onClick={() => { setSelectedMatch(null); setMobileView('list'); }}
              className="text-mesh-muted hover:text-mesh-text transition-colors"
            >
              <ArrowLeft size={22} />
            </button>
            <div className="w-10 h-10 rounded-xl overflow-hidden border border-mesh-border flex-shrink-0">
              <Image
                src={selectedMatch.profile.photos[0]}
                alt={selectedMatch.profile.name}
                width={40}
                height={40}
                className="w-full h-full object-cover"
                unoptimized
              />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-mesh-text text-sm leading-tight">{selectedMatch.profile.name}</h3>
              <div className="flex gap-1.5 mt-0.5 flex-wrap">
                {selectedMatch.sharedInterests.slice(0, 2).map((i) => (
                  <InterestBadge key={i.id} interest={i} size="sm" selected />
                ))}
              </div>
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
                ✨ Match el {formatDate(selectedMatch.matchedAt)}
              </span>
            </div>

            <AnimatePresence initial={false}>
              {currentMessages.map((msg) => {
                const isMe = msg.senderId === 'me';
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
                        <Image
                          src={selectedMatch.profile.photos[0]}
                          alt={selectedMatch.profile.name}
                          width={32}
                          height={32}
                          className="w-full h-full object-cover"
                          unoptimized
                        />
                      </div>
                    )}
                    <div className={`max-w-[75%]`}>
                      <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                        isMe
                          ? 'bg-gradient-to-br from-mesh-violet to-mesh-violet-light text-white rounded-br-md'
                          : 'bg-mesh-card border border-mesh-border text-mesh-text rounded-bl-md'
                      }`}>
                        {msg.text}
                      </div>
                      <div className={`text-[10px] text-mesh-muted mt-0.5 ${isMe ? 'text-right' : 'text-left'}`}>
                        {formatTime(msg.timestamp)}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Input */}
          <div className="px-4 pb-6 pt-3 border-t border-mesh-border flex-shrink-0">
            <div className="flex gap-2 items-center">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') sendMessage(); }}
                placeholder={`Escríbele a ${selectedMatch.profile.name.split(' ')[0]}…`}
                className="flex-1 bg-mesh-card border border-mesh-border rounded-2xl px-4 py-3 text-mesh-text placeholder-mesh-muted text-sm focus:outline-none focus:border-mesh-violet transition-colors"
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim()}
                className="w-11 h-11 flex items-center justify-center rounded-xl bg-gradient-to-br from-mesh-violet to-mesh-violet-light text-white disabled:opacity-40 hover:opacity-90 active:scale-95 transition-all"
              >
                <Send size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
