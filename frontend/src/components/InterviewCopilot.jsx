import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User, Sparkles, Loader2, ChevronRight } from 'lucide-react';
import { api } from '../lib/api';

export default function InterviewCopilot({ isOpen, onClose, context = {} }) {
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: `Hello! I am your **CareerLab Technical Interview Coach** 🤖.\n\nI tailor technical interview questions, algorithmic patterns, and behavioral STAR coaching directly around your diagnosed gaps. Select a prompt below or ask your own question!`,
      chips: [
        'Give me top interview questions for my gaps',
        'How to explain overfitting vs underfitting?',
        'Practice STAR behavioral response',
        'Explain event loop microtasks'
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
  }, [messages, loading]);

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
          targetRole: context.targetRole || 'AI / Machine Learning Engineer',
          readinessScore: context.readinessScore || 65,
          missingSkills: context.missingSkills || ['Machine Learning', 'SQL']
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
          text: 'I ran into an issue retrieving advice. Please try again or select one of the suggested chips.',
          chips: ['Top interview questions', 'How to bridge gaps?']
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-[420px] bg-white border-l border-slate-200 shadow-2xl z-50 flex flex-col animate-in slide-in-from-right duration-300">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/90">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
              Technical Interview Coach
              <span className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.2 rounded font-bold">
                AI Guided
              </span>
            </h3>
            <p className="text-[11px] text-slate-500">Targeting your diagnosed trial gaps</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/50 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Message History */}
      <div ref={scrollRef} className="flex-1 p-4 overflow-y-auto space-y-4 text-xs bg-slate-50/30">
        {messages.map((m, idx) => (
          <div key={idx} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
            <div className={`max-w-[88%] rounded-2xl p-3.5 leading-relaxed whitespace-pre-wrap ${
              m.role === 'user'
                ? 'bg-blue-600 text-white rounded-tr-none shadow-xs'
                : 'bg-white text-slate-800 rounded-tl-none border border-slate-200 shadow-2xs'
            }`}>
              {m.text}
            </div>

            {/* Suggested Chips */}
            {m.chips && m.chips.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5 max-w-[95%]">
                {m.chips.map((chip, cIdx) => (
                  <button
                    key={cIdx}
                    onClick={() => handleSend(chip)}
                    className="text-[11px] bg-white text-blue-700 border border-blue-200 px-3 py-1 rounded-full hover:bg-blue-50 transition-colors flex items-center gap-1 text-left shadow-2xs font-medium"
                  >
                    <span>{chip}</span>
                    <ChevronRight className="w-3 h-3 shrink-0 text-blue-500" />
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-slate-500 text-xs p-2 bg-white rounded-xl border border-slate-200">
            <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
            <span>Formulating personalized technical guidance...</span>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-3.5 border-t border-slate-200 bg-white">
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
            placeholder="Ask a technical or interview question..."
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="p-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-xl transition-colors shadow-xs"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
