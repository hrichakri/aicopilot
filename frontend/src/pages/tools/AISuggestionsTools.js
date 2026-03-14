import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Brain, Send, Loader } from 'lucide-react';

const API = 'http://127.0.0.1:8000';

const CHIPS = [
  'pension documents',
  'scholarship docs',
  'suggest improvements',
  'eligible for ration card',
  'missing docs APP-2024-1234',
];

export default function AISuggestionsTools() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([
    { role: 'ai', text: 'Ask me anything about CSC schemes, eligibility, or application improvements.', items: [] },
  ]);
  const [input, setInput]     = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef             = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, loading]);

  const send = async (text) => {
    const q = (text || input).trim();
    if (!q) return;
    setMessages(prev => [...prev, { role: 'user', text: q, items: [] }]);
    setInput('');
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/assistant`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: q }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'ai', text: data.reply, items: data.items || [] }]);
    } catch {
      setMessages(prev => [...prev, { role: 'ai', text: 'Could not reach server.', items: [] }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-6 py-4 flex items-center space-x-3">
          <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-gray-100 rounded-lg"><ArrowLeft size={20} /></button>
          <Brain size={22} className="text-pink-600" />
          <h1 className="text-xl font-bold text-gray-800">AI Suggestions</h1>
        </div>
      </div>

      {/* Quick chips */}
      <div className="max-w-2xl mx-auto w-full px-6 pt-4">
        <div className="flex flex-wrap gap-2">
          {CHIPS.map(c => (
            <button key={c} onClick={() => send(c)}
              className="text-xs px-3 py-1.5 bg-pink-50 border border-pink-200 text-pink-700 rounded-full hover:bg-pink-600 hover:text-white hover:border-pink-600 transition-colors font-medium">
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 max-w-2xl mx-auto w-full px-6 py-4 space-y-4 overflow-y-auto">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-xl px-4 py-3 text-sm ${
              m.role === 'user' ? 'bg-pink-600 text-white' : 'bg-white border border-gray-100 shadow-sm text-gray-800'
            }`}>
              <p>{m.text}</p>
              {m.items?.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {m.items.map((item, j) => (
                    <li key={j} className="text-xs bg-gray-50 rounded px-2 py-1 font-mono text-gray-700">{item}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-100 shadow-sm rounded-xl px-4 py-3">
              <Loader size={16} className="text-pink-500 animate-spin" />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="bg-white border-t">
        <div className="max-w-2xl mx-auto px-6 py-3 flex space-x-3">
          <input value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && send()}
            placeholder="Ask about schemes, eligibility, documents…"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-pink-500" />
          <button onClick={() => send()} disabled={!input.trim() || loading}
            className="px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 disabled:opacity-40 transition-colors">
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
