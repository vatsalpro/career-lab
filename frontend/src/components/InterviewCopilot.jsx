import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, ChevronRight, Sparkles, RotateCcw } from 'lucide-react';
import CoachMascot from './CoachMascot';
import { api } from '../lib/api';

function renderInlineMarkdown(text) {
  if (!text) return null;
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*\n]+\*)/g);
  return tokens.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="font-mono text-[11px] bg-indigo-50 text-indigo-800 px-1.5 py-0.5 rounded border border-indigo-100"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-slate-900">
          {renderInlineMarkdown(part.slice(2, -2))}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic text-slate-800">
          {renderInlineMarkdown(part.slice(1, -1))}
        </em>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function renderProseBlock(blockText, blockKey) {
  const lines = (blockText || '').split('\n');
  const elements = [];
  let idx = 0;

  while (idx < lines.length) {
    const line = lines[idx];
    const trimmed = line.trim();

    if (!trimmed) {
      elements.push(<div key={idx} className="h-1" />);
      idx++;
      continue;
    }

    if (/^---+$/.test(trimmed)) {
      elements.push(<hr key={idx} className="border-slate-200/80 my-1.5" />);
      idx++;
      continue;
    }

    // Markdown pipe table support
    if (trimmed.startsWith('|') && trimmed.endsWith('|') && idx + 1 < lines.length && /^\|\s*[-:]+/.test(lines[idx + 1].trim())) {
      const parseRow = (r) => r.trim().slice(1, -1).split('|').map((c) => c.trim());
      const headers = parseRow(trimmed);
      idx += 2; // skip header + separator
      const rows = [];
      while (idx < lines.length && lines[idx].trim().startsWith('|') && lines[idx].trim().endsWith('|')) {
        rows.push(parseRow(lines[idx]));
        idx++;
      }
      elements.push(
        <div key={`tbl-${idx}`} className="overflow-x-auto my-2 rounded-xl border border-slate-200">
          <table className="w-full text-left text-[11.5px] border-collapse">
            <thead className="bg-indigo-50/70 text-slate-800 font-bold">
              <tr>
                {headers.map((h, hIdx) => (
                  <th key={hIdx} className="px-2.5 py-1.5 border-b border-slate-200">
                    {renderInlineMarkdown(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {rows.map((r, rIdx) => (
                <tr key={rIdx}>
                  {r.map((cell, cIdx) => (
                    <td key={cIdx} className="px-2.5 py-1.5 align-top">
                      {renderInlineMarkdown(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,4})\s+(.*)$/);
    if (headingMatch) {
      elements.push(
        <h4 key={idx} className="font-display font-bold text-sm text-slate-900 pt-1">
          {renderInlineMarkdown(headingMatch[2])}
        </h4>
      );
      idx++;
      continue;
    }

    const numberedMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
    if (numberedMatch) {
      elements.push(
        <div key={idx} className="flex items-start gap-2 pl-0.5">
          <span className="font-bold text-indigo-600 text-xs mt-0.5 shrink-0 min-w-[16px]">
            {numberedMatch[1]}.
          </span>
          <span>{renderInlineMarkdown(numberedMatch[2])}</span>
        </div>
      );
      idx++;
      continue;
    }

    if (/^[-•*]\s+/.test(trimmed)) {
      elements.push(
        <div key={idx} className="flex items-start gap-2 pl-1">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0 mt-2" />
          <span>{renderInlineMarkdown(trimmed.replace(/^[-•*]\s+/, ''))}</span>
        </div>
      );
      idx++;
      continue;
    }

    elements.push(<p key={idx}>{renderInlineMarkdown(line)}</p>);
    idx++;
  }

  return (
    <div key={blockKey} className="space-y-1.5">
      {elements}
    </div>
  );
}

function FormattedMessage({ content, isUser }) {
  if (isUser) return <span className="whitespace-pre-wrap">{content}</span>;

  const segments = [];
  const codeBlockRegex = /```([a-zA-Z0-9_+-]*)\n?([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(content || '')) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: 'prose',
        content: content.slice(lastIndex, match.index)
      });
    }
    segments.push({
      type: 'code',
      lang: match[1] || 'code',
      content: match[2].replace(/\n$/, '')
    });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < (content || '').length) {
    segments.push({
      type: 'prose',
      content: (content || '').slice(lastIndex)
    });
  }

  return (
    <div className="space-y-2.5">
      {segments.map((seg, idx) => {
        if (seg.type === 'code') {
          return (
            <div
              key={idx}
              className="rounded-xl overflow-hidden border border-slate-800 bg-slate-900 text-slate-100 shadow-xs my-1.5"
            >
              <div className="px-3 py-1 bg-slate-800/90 border-b border-slate-700/80 flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-indigo-300">
                <span>{seg.lang}</span>
              </div>
              <pre className="p-3 text-[11.5px] font-mono leading-relaxed overflow-x-auto">
                <code>{seg.content}</code>
              </pre>
            </div>
          );
        }
        return renderProseBlock(seg.content, idx);
      })}
    </div>
  );
}

const INITIAL_MESSAGE = {
  role: 'bot',
  isGreeting: true,
  text: `Hi there! I’m **Lumi**, your live AI Career & Interview Guide ✨\n\nAsk me **anything**—custom coding questions, debugging, SQL/React/ML concepts, mock interviews, resume bullets, or career strategy tailored to your profile!`,
  chips: [
    'Give me top interview questions for my gaps',
    'Write a JS debounce function and explain when to use it',
    'Explain SQL LEFT JOIN vs WHERE filter with an example',
    'Run a 1-question mock technical interview with me'
  ]
};

export default function InterviewCopilot({ isOpen, onClose, context = {} }) {
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeProvider, setActiveProvider] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, isOpen]);

  const handleResetChat = () => {
    if (loading) return;
    setMessages([INITIAL_MESSAGE]);
    setInput('');
  };

  const handleSend = async (textToSend) => {
    const query = (textToSend || input).trim();
    if (!query || loading) return;

    const priorHistory = messages
      .filter((m) => !m.isGreeting && m.text)
      .slice(-6)
      .map((m) => ({
        role: m.role === 'user' ? 'user' : 'assistant',
        text: m.text
      }));

    const normalizedContext = {
      userName: context.userName || 'Student',
      preferredTrack: context.preferredTrack || 'Web Development',
      targetRole: context.targetRole || 'Software Engineer',
      readinessScore: context.readinessScore ?? 65,
      missingSkills: context.missingSkills?.length ? context.missingSkills : ['React', 'SQL']
    };

    const userMsg = { role: 'user', text: query };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.sendChatMessage({
        message: query,
        history: priorHistory,
        context: normalizedContext
      });

      if (res && res.success && res.reply) {
        if (res.source === 'ai' && res.provider) {
          setActiveProvider(res.provider);
        }
        setMessages((prev) => [
          ...prev,
          {
            role: 'bot',
            source: res.source || 'fallback',
            provider: res.provider || null,
            text: res.reply,
            chips: res.suggestedChips || []
          }
        ]);
      } else {
        throw new Error('Empty chat response');
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: 'Oops—I hit a quick network hiccup! Please try asking your question again.',
          chips: ['Give me top interview questions for my gaps', 'How to bridge my skill gaps?']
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
            className="fixed inset-y-0 right-0 w-full sm:w-[460px] bg-white/95 backdrop-blur-xl border-l border-slate-200/90 shadow-2xl z-50 flex flex-col"
          >
            {/* Friendly Mascot Header */}
            <div className="p-4 sm:p-5 border-b border-slate-200/80 flex items-center justify-between bg-gradient-to-r from-blue-50/80 via-indigo-50/60 to-violet-50/70">
              <div className="flex items-center gap-3">
                <CoachMascot size={44} mood={loading ? 'thinking' : 'idle'} />
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-display font-extrabold text-base text-slate-900">
                      Lumi Career Guide
                    </h3>
                    <span className="inline-flex items-center gap-1 text-[10px] bg-white text-indigo-700 px-2 py-0.5 rounded-full font-bold border border-indigo-200 shadow-2xs">
                      <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                      {activeProvider ? 'Live AI' : 'Gap-Aware AI'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Coaching for <strong className="text-slate-800">{context.targetRole || 'your career path'}</strong>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {messages.length > 1 && (
                  <button
                    onClick={handleResetChat}
                    title="Reset conversation"
                    className="p-2 rounded-xl text-slate-400 hover:text-indigo-600 hover:bg-white/80 transition-colors"
                    aria-label="Reset conversation"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-white/80 transition-colors"
                  aria-label="Close Lumi Guide"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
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
                  <div className="flex items-end gap-2 max-w-[94%]">
                    {m.role === 'bot' && (
                      <div className="mb-1 shrink-0">
                        <CoachMascot size={28} mood="idle" interactive={false} />
                      </div>
                    )}
                    <div
                      className={`rounded-2xl p-4 leading-relaxed overflow-hidden ${
                        m.role === 'user'
                          ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-br-xs shadow-sm'
                          : 'bg-white text-slate-700 rounded-bl-xs border border-slate-200/90 shadow-2xs'
                      }`}
                    >
                      <FormattedMessage content={m.text} isUser={m.role === 'user'} />
                    </div>
                  </div>

                  {/* Suggested Chips */}
                  {m.chips && m.chips.length > 0 && idx === messages.length - 1 && (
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
                  <span className="font-medium">Lumi is crafting a tailored answer...</span>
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
                  placeholder="Ask Lumi anything (coding, concepts, mock interview)..."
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
