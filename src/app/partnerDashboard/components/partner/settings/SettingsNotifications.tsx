'use client';

import React from 'react';
import {
  Bell,
  CheckCircle2,
  Trash2,
  MessageCircle,
  Star,
  CreditCard
} from 'lucide-react';
import { SSoKCard } from '@/components/design-system/SSoKCard';

interface Notifications {
  newQuoteRequest: boolean;
  quoteAccepted: boolean;
  quoteRejected: boolean;
  newMessage: boolean;
  newReview: boolean;
  paymentReceived: boolean;
}

interface SettingsNotificationsProps {
  notifications: Notifications;
  toggleNotification: (key: keyof Notifications) => void;
}

export function SettingsNotifications({ notifications, toggleNotification }: SettingsNotificationsProps) {
  return (
    <div className="space-y-4">
      <SSoKCard>
        <h2
          className="text-[#1E293B] text-xl mb-4"
          style={{ fontFamily: 'GmarketSans, sans-serif' }}
        >
          알림 설정
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            { key: 'newQuoteRequest', label: '새 견적 요청', icon: Bell },
            { key: 'quoteAccepted', label: '견적 수락', icon: CheckCircle2 },
            { key: 'quoteRejected', label: '견적 거절', icon: Trash2 },
            { key: 'newMessage', label: '새 메시지', icon: MessageCircle },
            { key: 'newReview', label: '새 리뷰', icon: Star },
            { key: 'paymentReceived', label: '결제 수령', icon: CreditCard }
          ].map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between gap-3 p-4 bg-[#F8FAFC] rounded-xl"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-lg">
                  <item.icon className="w-5 h-5 text-[#6366F1]" />
                </div>
                <span className="text-[#1E293B]">{item.label}</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifications[item.key as keyof Notifications]}
                  onChange={() => toggleNotification(item.key as keyof Notifications)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-[#E2E8F0] peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#6366F1]/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#6366F1]"></div>
              </label>
            </div>
          ))}
        </div>
      </SSoKCard>
    </div>
  );
}
