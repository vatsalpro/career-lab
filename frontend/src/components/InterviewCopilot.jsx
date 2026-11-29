import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, ChevronRight, Sparkles } from 'lucide-react';
import CoachMascot from './CoachMascot';
import { api } from '../lib/api';

function renderInlineMarkdown(text) {
  if (!text) return null;
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-bold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={idx} className="font-mono text-[11px] bg-indigo-50 text-indigo-800 px-1.5 py-0.5 rounded border border-indigo-100">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function FormattedMessage({ content, isUser }) {
  if (isUser) return <span>{content}</span>;
  const lines = (content || '').split('\n');
  return (
    <div className="space-y-1.5">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;
        if (trimmed.startsWith('### ')) {
          return (
            <h4 key={i} className="font-display font-bold text-sm text-slate-900 pt-1">
              {renderInlineMarkdown(trimmed.slice(4))}
            </h4>
          );
        }
        if (/^[-•]\s+/.test(trimmed)) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0 mt-2" />
              <span>{renderInlineMarkdown(trimmed.replace(/^[-•]\s+/, ''))}</span>
            </div>
          );
        }
        return <p key={i}>{renderInlineMarkdown(line)}</p>;
      })}
    </div>
  );
}

export default function InterviewCopilot({ isOpen, onClose, context = {} }) {
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: `Hi there! I’m **Lumi**, your friendly Career & Interview Guide ✨\n\nI tailor mock questions, edge-case walk-throughs, and **STAR** behavioral coaching directly to your current career track and skill gaps. Pick a prompt below or ask me anything!`,
      chips: [
        'Give me top interview questions for my gaps',
        'Explain JavaScript event loop microtasks',
        'Explain SQL LEFT JOIN vs WHERE filter',
        'Practice STAR behavioral response'
      ]
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, isOpen]);

  const handleSend = async (textToSend) => {
    const query = (textToSend || input).trim();
    if (!query || loading) return;

    const userMsg = { role: 'user', text: query };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.sendChatMessage({
        message: query,
        context: {
          userName: context.userName || 'Student',
          targetRole: context.targetRole || 'Software Engineer',
          readinessScore: context.readinessScore ?? 65,
          missingSkills: context.missingSkills?.length ? context.missingSkills : ['React', 'SQL']
        }
      });

      if (res.success) {
        setMessages(prev => [
          ...prev,
          {
            role: 'bot',
            text: res.reply,
            chips: res.suggestedChips || []
          }
        ]);
      }
    } catch (e) {
      setMessages(prev => [
        ...prev,
        {
          role: 'bot',
          text: 'Oops—I hit a small hiccup fetching that note! Try clicking one of the quick prompts below.',
          chips: ['Top interview questions', 'How to bridge my gaps?']
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Soft translucent backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/20 backdrop-blur-[2px] z-40"
          />

          {/* Animated Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed inset-y-0 right-0 w-full sm:w-[440px] bg-white/95 backdrop-blur-xl border-l border-slate-200/90 shadow-2xl z-50 flex flex-col"
          >
            {/* Friendly Mascot Header */}
            <div className="p-4 sm:p-5 border-b border-slate-200/80 flex items-center justify-between bg-gradient-to-r from-blue-50/80 via-indigo-50/60 to-violet-50/70">
              <div className="flex items-center gap-3">
                <CoachMascot size={44} mood={loading ? 'thinking' : 'idle'} />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display font-extrabold text-base text-slate-900">
                      Lumi Career Guide
                    </h3>
                    <span className="inline-flex items-center gap-1 text-[10px] bg-white text-indigo-700 px-2 py-0.5 rounded-full font-bold border border-indigo-200 shadow-2xs">
                      <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                      Gap-Aware
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Coaching for <strong className="text-slate-800">{context.targetRole || 'your career path'}</strong>
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-white/80 transition-colors"
                aria-label="Close Lumi Guide"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Message History */}
            <div ref={scrollRef} className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4 text-xs sm:text-sm">
              {messages.map((m, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-end gap-2 max-w-[92%]">
                    {m.role === 'bot' && (
                      <div className="mb-1 shrink-0">
                        <CoachMascot size={28} mood="idle" interactive={false} />
                      </div>
                    )}
                    <div
                      className={`rounded-2xl p-4 leading-relaxed ${
                        m.role === 'user'
                          ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-br-xs shadow-sm'
                          : 'bg-white text-slate-700 rounded-bl-xs border border-slate-200/90 shadow-2xs'
                      }`}
                    >
                      <FormattedMessage content={m.text} isUser={m.role === 'user'} />
                    </div>
                  </div>

                  {/* Suggested Chips */}
                  {m.chips && m.chips.length > 0 && (
                    <div className="mt-2.5 pl-9 flex flex-wrap gap-1.5 max-w-[96%]">
                      {m.chips.map((chip, cIdx) => (
                        <motion.button
                          key={cIdx}
                          whileHover={{ scale: 1.02, y: -1 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleSend(chip)}
                          className="text-xs bg-indigo-50/70 hover:bg-indigo-100/80 text-indigo-800 border border-indigo-200/80 px-3 py-1.5 rounded-full transition-colors flex items-center gap-1 text-left font-semibold"
                        >
                          <span>{chip}</span>
                          <ChevronRight className="w-3 h-3 shrink-0 text-indigo-500" />
                        </motion.button>
                      ))}
                    </div>
                  )}
                </motion.div>
              ))}

              {loading && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2.5 text-slate-600 text-xs p-3 bg-indigo-50/50 rounded-2xl border border-indigo-100 w-fit"
                >
                  <CoachMascot size={26} mood="thinking" interactive={false} />
                  <span className="font-medium">Lumi is thinking through your career profile...</span>
                </motion.div>
              )}
            </div>

            {/* Input Footer */}
            <div className="p-4 border-t border-slate-200/80 bg-white">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask Lumi an interview or roadmap question..."
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                />
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.95 }}
                  type="submit"
                  disabled={!input.trim() || loading}
                  className="p-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-40 text-white rounded-xl transition-all shadow-xs"
                  aria-label="Send question"
                >
                  <Send className="w-4 h-4" />
                </motion.button>
              </form>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
