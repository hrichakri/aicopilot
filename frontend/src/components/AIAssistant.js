import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, X, AlertCircle, Lightbulb, Zap } from 'lucide-react';

const QUICK_ACTIONS = [
  { label: '📋 Pension docs',        message: 'pension documents'              },
  { label: '🔍 Check application',   message: 'Check APP-2024-1234'            },
  { label: '❌ Missing docs',        message: 'missing docs APP-2024-1234'     },
  { label: '✅ Eligibility',         message: 'eligible for pension'           },
  { label: '💡 Suggestions',         message: 'suggest improvements'           },
  { label: '📄 Scholarship docs',    message: 'scholarship documents'          },
];

const TypingIndicator = () => (
  <div className="flex items-start space-x-2">
    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
      <Bot size={16} className="text-blue-600" />
    </div>
    <div className="bg-white rounded-lg rounded-tl-none px-4 py-3 shadow-sm">
      <div className="flex space-x-1 items-center h-4">
        {[0, 150, 300].map(delay => (
          <span
            key={delay}
            className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </div>
    </div>
  </div>
);

const AIMessage = ({ message }) => (
  <div className="flex items-start space-x-2">
    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
      <Bot size={16} className="text-blue-600" />
    </div>
    <div className="bg-white rounded-lg rounded-tl-none p-3 shadow-sm max-w-[85%]">
      <p className="text-sm text-gray-800 mb-1">{message.text}</p>
      {message.items?.length > 0 && (
        <ul className="mt-2 space-y-1">
          {message.items.map((item, i) => (
            <li key={i} className="text-xs text-gray-700 bg-gray-50 rounded px-2 py-1 font-mono">
              {item}
            </li>
          ))}
        </ul>
      )}
      <p className="text-xs text-gray-400 mt-2">
        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </p>
    </div>
  </div>
);

const UserMessage = ({ message }) => (
  <div className="flex justify-end">
    <div className="bg-blue-600 rounded-lg rounded-tr-none p-3 shadow-sm max-w-[80%]">
      <p className="text-sm text-white">{message.text}</p>
      <p className="text-xs text-blue-200 mt-1">
        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </p>
    </div>
  </div>
);

const AlertMessage = ({ message, onAction }) => (
  <div className={`border-l-4 rounded-lg p-3 ${
    message.severity === 'error' ? 'bg-red-50 border-red-500' : 'bg-yellow-50 border-yellow-500'
  }`}>
    <div className="flex items-start space-x-2 mb-2">
      <AlertCircle size={16} className={message.severity === 'error' ? 'text-red-500' : 'text-yellow-500'} />
      <p className="text-sm text-gray-800 flex-1">{message.text}</p>
    </div>
    {message.actions && (
      <div className="flex flex-wrap gap-1.5">
        {message.actions.map((action, idx) => (
          <button
            key={idx}
            onClick={() => onAction(message.id, action)}
            className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-colors ${
              action === 'Fix Issue'
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : action === 'View Details'
                ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
          >
            {action}
          </button>
        ))}
      </div>
    )}
  </div>
);

let msgId = 10;
const nextId = () => ++msgId;

const AIAssistant = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState([
    {
      id: 1, type: 'ai', timestamp: new Date(),
      text: "Hello! I'm your CSC AI Assistant. I can help you with:",
      items: [
        '🔍 Check application status',
        '📄 Required documents for any scheme',
        '❌ Detect missing documents',
        '✅ Eligibility verification',
        '💡 Smart suggestions to reduce rejection',
      ],
    },
  ]);
  const [inputText, setInputText]   = useState('');
  const [isTyping, setIsTyping]     = useState(false);
  const messagesEndRef               = useRef(null);
  const inputRef                     = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 100);
  }, [isOpen]);

  const addMessage = (msg) =>
    setMessages(prev => [...prev, { ...msg, id: nextId(), timestamp: new Date() }]);

  const handleSend = async (text) => {
    const query = (text || inputText).trim();
    if (!query) return;

    addMessage({ type: 'user', text: query });
    setInputText('');
    setIsTyping(true);

    try {
      const res = await fetch('http://127.0.0.1:8000/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: query }),
      });

      if (!res.ok) throw new Error(`Server error ${res.status}`);
      const data = await res.json();

      setIsTyping(false);
      addMessage({ type: 'ai', text: data.reply, items: data.items || [] });

    } catch (err) {
      setIsTyping(false);
      addMessage({
        type: 'ai',
        text: 'Could not reach the server. Please ensure the backend is running on port 8000.',
        items: [],
      });
    }
  };

  const handleAction = (messageId, action) => {
    if (action === 'Fix Issue')    handleSend('suggest improvements');
    if (action === 'View Details') handleSend('Check application details');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed right-0 top-0 h-full w-96 bg-white shadow-2xl z-50 flex flex-col border-l">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-3 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 bg-white rounded-full flex items-center justify-center">
            <Bot size={20} className="text-blue-600" />
          </div>
          <div>
            <h3 className="font-bold text-sm">CSC AI Assistant</h3>
            <div className="flex items-center space-x-1">
              <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
              <p className="text-xs text-blue-100">Online</p>
            </div>
          </div>
        </div>
        <button onClick={onClose} className="p-1.5 hover:bg-blue-500 rounded-lg transition-colors">
          <X size={18} />
        </button>
      </div>

      {/* Quick actions */}
      <div className="px-3 py-2 bg-blue-50 border-b flex-shrink-0">
        <div className="flex items-center space-x-1 mb-1.5">
          <Zap size={12} className="text-blue-500" />
          <span className="text-xs font-semibold text-blue-600">Quick Actions</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_ACTIONS.map(qa => (
            <button
              key={qa.label}
              onClick={() => handleSend(qa.message)}
              className="text-xs px-2 py-1 bg-white border border-blue-200 text-blue-700 rounded-full hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-colors font-medium"
            >
              {qa.label}
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.map(msg => (
          <div key={msg.id}>
            {msg.type === 'ai'    && <AIMessage    message={msg} />}
            {msg.type === 'user'  && <UserMessage  message={msg} />}
            {msg.type === 'alert' && <AlertMessage message={msg} onAction={handleAction} />}
          </div>
        ))}
        {isTyping && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 bg-white border-t flex-shrink-0">
        <div className="flex items-center space-x-2">
          <input
            ref={inputRef}
            type="text"
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
            placeholder="Ask about documents, eligibility…"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={() => handleSend()}
            disabled={!inputText.trim() || isTyping}
            className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <Send size={18} />
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-1.5 text-center">
          <Lightbulb size={10} className="inline mr-1" />
          Try: "pension documents" or "Check APP-2024-1234"
        </p>
      </div>
    </div>
  );
};

export default AIAssistant;
