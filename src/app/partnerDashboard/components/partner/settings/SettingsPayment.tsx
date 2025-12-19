'use client';

import React from 'react';
import { Percent, CreditCard, Download } from 'lucide-react';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { SSoKBadge } from '@/components/design-system/SSoKBadge';

interface SettingsPaymentProps {
  commissionRate: number;
}

export function SettingsPayment({ commissionRate }: SettingsPaymentProps) {
  return (
    <div className="space-y-4">
      {/* 수수료율 정보 (비공개) */}
      <SSoKCard>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2
              className="text-[#1E293B] text-xl mb-1"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              수수료 정책
            </h2>
            <p className="text-[#64748B] text-sm">
              SSoK 플랫폼 이용 수수료율 (견적 금액 기준)
            </p>
          </div>
          <SSoKBadge variant="default">비공개</SSoKBadge>
        </div>
        <div className="p-4 bg-gradient-to-br from-[#6366F1]/10 to-[#8B5CF6]/10 rounded-xl border-2 border-[#6366F1]/20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* 좌측: 현재 적용 수수료율 */}
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-white rounded-xl shadow-sm">
                <Percent className="w-5 h-5 text-[#6366F1]" />
              </div>
              <div>
                <p className="text-[#64748B] text-sm mb-0.5">현재 적용 수수료율</p>
                <p
                  className="text-[#6366F1] text-3xl"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  {commissionRate}%
                </p>
              </div>
            </div>

            {/* 우측: 월 평균 수수료 & 누적 수수료 */}
            <div className="space-y-2">
              <div className="p-2.5 bg-white/60 rounded-lg flex items-center justify-between">
                <p className="text-[#64748B] text-sm">월 평균 수수료</p>
                <p
                  className="text-[#1E293B]"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  ₩240,500
                </p>
              </div>
              <div className="p-2.5 bg-white/60 rounded-lg flex items-center justify-between">
                <p className="text-[#64748B] text-sm">누적 수수료</p>
                <p
                  className="text-[#1E293B]"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  ₩2,886,000
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-3 p-3 bg-[#F8FAFC] rounded-xl">
          <p className="text-[#64748B] text-sm leading-relaxed">
            💡 <span className="text-[#1E293B]">수수료율 안내:</span> 견적 확정 및 이사 완료 후 고객 결제 금액에서 자동으로 차감됩니다.<br />
            우수 파트너의 경우 수수료 할인 혜택이 제공될 수 있습니다.
          </p>
        </div>
      </SSoKCard>

      {/* 정산 계좌 & 정산 내역 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 정산 계좌 정보 */}
        <SSoKCard>
          <div className="flex items-center justify-between mb-3">
            <h2
              className="text-[#1E293B] text-xl"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              정산 계좌 정보
            </h2>
            <SSoKButton variant="primary">
              <CreditCard className="w-4 h-4 mr-1.5" />
              새 계좌 추가
            </SSoKButton>
          </div>
          <div className="p-4 bg-[#F8FAFC] rounded-xl">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 bg-white rounded-lg">
                  <CreditCard className="w-4 h-4 text-[#6366F1]" />
                </div>
                <div>
                  <p
                    className="text-[#1E293B] mb-0.5"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    국민은행
                  </p>
                  <p className="text-[#64748B] text-sm">123-456-789012</p>
                  <p className="text-[#64748B] text-sm">예금주: 믿음이사</p>
                </div>
              </div>
              <SSoKBadge variant="primary">주 계좌</SSoKBadge>
            </div>
          </div>
        </SSoKCard>

        {/* 최근 정산 내역 */}
        <SSoKCard>
          <div className="flex items-center justify-between mb-3">
            <h2
              className="text-[#1E293B] text-xl"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              최근 정산 내역
            </h2>
            <SSoKButton variant="ghost">
              <Download className="w-4 h-4 mr-1.5" />
              전체 내역
            </SSoKButton>
          </div>
          <div className="space-y-2">
            {[
              { date: '2024.12.01', amount: '2,840,000', status: '완료' },
              { date: '2024.11.01', amount: '3,250,000', status: '완료' },
              { date: '2024.10.01', amount: '2,980,000', status: '완료' }
            ].map((settlement, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 bg-[#F8FAFC] rounded-xl"
              >
                <div>
                  <p
                    className="text-[#1E293B] mb-0.5"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    {settlement.date} 정산
                  </p>
                  <p className="text-[#64748B] text-sm">계좌이체</p>
                </div>
                <div className="text-right">
                  <p
                    className="text-[#6366F1] mb-0.5"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    +₩{settlement.amount}
                  </p>
                  <SSoKBadge variant="success">{settlement.status}</SSoKBadge>
                </div>
              </div>
            ))}
          </div>
        </SSoKCard>
      </div>
    </div>
  );
}
