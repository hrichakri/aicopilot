import React from 'react';
import { Bell, X, AlertTriangle, FileText, CheckCircle, Info } from 'lucide-react';

const ICON_MAP = {
  risk:     { icon: AlertTriangle, color: 'text-red-500',    bg: 'bg-red-50'    },
  document: { icon: FileText,      color: 'text-yellow-500', bg: 'bg-yellow-50' },
  success:  { icon: CheckCircle,   color: 'text-green-500',  bg: 'bg-green-50'  },
  info:     { icon: Info,          color: 'text-blue-500',   bg: 'bg-blue-50'   },
};

export default function NotificationPanel({ notifications, onDismiss, onDismissAll, isOpen, onToggle }) {
  const unread = notifications.filter(n => !n.read).length;

  return (
    <>
      {/* Bell button */}
      <button
        onClick={onToggle}
        className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
      >
        <Bell size={20} />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {/* Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-40" onClick={onToggle} />
      )}

      {/* Panel */}
      <div className={`
        fixed top-0 right-0 h-full w-96 bg-white shadow-2xl z-50 flex flex-col
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : 'translate-x-full'}
      `}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b bg-white">
          <div className="flex items-center space-x-2">
            <Bell size={18} className="text-blue-600" />
            <h2 className="text-base font-bold text-gray-800">Notifications</h2>
            {unread > 0 && (
              <span className="bg-red-100 text-red-600 text-xs font-semibold px-2 py-0.5 rounded-full">
                {unread} new
              </span>
            )}
          </div>
          <div className="flex items-center space-x-2">
            {notifications.length > 0 && (
              <button
                onClick={onDismissAll}
                className="text-xs text-blue-600 hover:text-blue-800 font-medium"
              >
                Clear all
              </button>
            )}
            <button onClick={onToggle} className="p-1 hover:bg-gray-100 rounded-lg">
              <X size={18} className="text-gray-500" />
            </button>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 space-y-2">
              <Bell size={40} className="opacity-30" />
              <p className="text-sm">No notifications</p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {notifications.map(n => {
                const { icon: Icon, color, bg } = ICON_MAP[n.type] ?? ICON_MAP.info;
                return (
                  <li key={n.id} className={`flex items-start space-x-3 px-5 py-4 hover:bg-gray-50 transition-colors ${!n.read ? 'bg-blue-50/40' : ''}`}>
                    <div className={`${bg} p-2 rounded-lg flex-shrink-0 mt-0.5`}>
                      <Icon size={16} className={color} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800">{n.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{n.description}</p>
                      <p className="text-xs text-gray-400 mt-1">{n.time}</p>
                    </div>
                    <button
                      onClick={() => onDismiss(n.id)}
                      className="p-1 hover:bg-gray-200 rounded flex-shrink-0 mt-0.5"
                    >
                      <X size={14} className="text-gray-400" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
