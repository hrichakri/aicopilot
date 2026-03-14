import React, { useState, useEffect } from 'react';
import { AlertTriangle, XCircle, AlertCircle, CheckCircle, X, Bell } from 'lucide-react';

const AINotifications = () => {
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: 'error',
      title: 'High Rejection Risk Detected',
      message: 'Application APP-2024-1238 has 78% rejection probability',
      timestamp: new Date(),
      read: false
    },
    {
      id: 2,
      type: 'warning',
      title: 'Missing Required Document',
      message: 'Income certificate not uploaded for APP-2024-1240',
      timestamp: new Date(),
      read: false
    },
    {
      id: 3,
      type: 'warning',
      title: 'Eligibility Mismatch',
      message: 'Applicant age 55 - pension requires minimum 60 years',
      timestamp: new Date(),
      read: false
    },
    {
      id: 4,
      type: 'info',
      title: 'Document Verification Pending',
      message: '3 applications waiting for document verification',
      timestamp: new Date(),
      read: false
    },
    {
      id: 5,
      type: 'success',
      title: 'Application Approved',
      message: 'APP-2024-1235 successfully submitted with low risk',
      timestamp: new Date(),
      read: true
    }
  ]);

  const [showPanel, setShowPanel] = useState(false);

  const getNotificationStyle = (type) => {
    switch (type) {
      case 'error':
        return {
          icon: XCircle,
          bgColor: 'bg-red-50',
          borderColor: 'border-red-500',
          iconColor: 'text-red-500',
          textColor: 'text-red-800'
        };
      case 'warning':
        return {
          icon: AlertTriangle,
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-500',
          iconColor: 'text-yellow-500',
          textColor: 'text-yellow-800'
        };
      case 'info':
        return {
          icon: AlertCircle,
          bgColor: 'bg-blue-50',
          borderColor: 'border-blue-500',
          iconColor: 'text-blue-500',
          textColor: 'text-blue-800'
        };
      case 'success':
        return {
          icon: CheckCircle,
          bgColor: 'bg-green-50',
          borderColor: 'border-green-500',
          iconColor: 'text-green-500',
          textColor: 'text-green-800'
        };
      default:
        return {
          icon: AlertCircle,
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-500',
          iconColor: 'text-gray-500',
          textColor: 'text-gray-800'
        };
    }
  };

  const dismissNotification = (id) => {
    setNotifications(notifications.filter(n => n.id !== id));
  };

  const markAsRead = (id) => {
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <>
      {/* Floating Notifications */}
      <div className="fixed top-20 right-6 z-40 space-y-3 max-w-md">
        {notifications.slice(0, 3).filter(n => !n.read).map((notification) => {
          const style = getNotificationStyle(notification.type);
          const Icon = style.icon;

          return (
            <div
              key={notification.id}
              className={`${style.bgColor} border-l-4 ${style.borderColor} rounded-lg shadow-lg p-4 animate-slide-in`}
            >
              <div className="flex items-start space-x-3">
                <Icon size={20} className={style.iconColor} />
                <div className="flex-1">
                  <h4 className={`text-sm font-semibold ${style.textColor}`}>
                    {notification.title}
                  </h4>
                  <p className="text-xs text-gray-700 mt-1">{notification.message}</p>
                  <div className="flex items-center space-x-3 mt-3">
                    <button
                      onClick={() => markAsRead(notification.id)}
                      className="text-xs font-medium text-blue-600 hover:text-blue-700"
                    >
                      View
                    </button>
                    <button
                      onClick={() => dismissNotification(notification.id)}
                      className="text-xs font-medium text-gray-600 hover:text-gray-700"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
                <button
                  onClick={() => dismissNotification(notification.id)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Notification Panel */}
      {showPanel && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-start justify-end">
          <div className="bg-white w-96 h-full shadow-2xl overflow-hidden flex flex-col">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Bell size={24} />
                <div>
                  <h3 className="font-bold">AI Notifications</h3>
                  <p className="text-xs text-blue-100">{unreadCount} unread alerts</p>
                </div>
              </div>
              <button onClick={() => setShowPanel(false)} className="p-1 hover:bg-blue-500 rounded">
                <X size={20} />
              </button>
            </div>

            {/* Notifications List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {notifications.map((notification) => {
                const style = getNotificationStyle(notification.type);
                const Icon = style.icon;

                return (
                  <div
                    key={notification.id}
                    className={`${style.bgColor} border ${style.borderColor} rounded-lg p-4 ${
                      notification.read ? 'opacity-60' : ''
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <Icon size={18} className={style.iconColor} />
                      <div className="flex-1">
                        <h4 className={`text-sm font-semibold ${style.textColor}`}>
                          {notification.title}
                        </h4>
                        <p className="text-xs text-gray-700 mt-1">{notification.message}</p>
                        <p className="text-xs text-gray-500 mt-2">
                          {notification.timestamp.toLocaleTimeString()}
                        </p>
                      </div>
                      <button
                        onClick={() => dismissNotification(notification.id)}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div className="p-4 border-t bg-gray-50">
              <button className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors">
                Mark All as Read
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toggle Button */}
      <button
        onClick={() => setShowPanel(!showPanel)}
        className="fixed bottom-6 right-6 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-all z-40"
      >
        <Bell size={24} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      <style jsx>{`
        @keyframes slide-in {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
    </>
  );
};

export default AINotifications;
