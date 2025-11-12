import React from 'react';
import {
  X,
  Star,
  Phone,
  MapPin,
  FileText,
  CheckCircle2,
  Package,
  MessageCircle,
} from 'lucide-react';
import { QuoteResponse } from '@/types/request';

interface QuoteDetailPanelProps {
  quote: QuoteResponse | null;
  onClose: () => void;
}

export default function QuoteDetailPanel({ quote, onClose }: QuoteDetailPanelProps) {
  if (!quote) return null;

  // 가격 포맷팅
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ko-KR').format(price);
  };

  return (
    <>
      {/* 우측 패널 */}
      <div
        className={`fixed top-0 right-0 h-full w-[500px] bg-white border-l border-gray-200 shadow-2xl transform transition-transform duration-500 ease-in-out z-50 ${
          quote ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="h-full flex flex-col">
          {/* 패널 헤더 */}
          <div className="px-6 py-6 border-b border-gray-200">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center text-2xl">
                  {quote.vendorImageUrl || quote.profileImageUrl ? (
                    <img
                      src={quote.vendorImageUrl || quote.profileImageUrl || ''}
                      alt={quote.companyName}
                      className="w-full h-full rounded-xl object-cover"
                    />
                  ) : (
                    <span>🏢</span>
                  )}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">{quote.companyName}</h2>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    <span className="text-sm font-medium text-gray-900">
                      {quote.rating.toFixed(1)}
                    </span>
                    <span className="text-sm text-gray-500">({quote.reviewCount}개 리뷰)</span>
                  </div>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-10 h-10 rounded-xl hover:bg-gray-100 flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {quote.certifications.map((cert) => (
                <span
                  key={cert}
                  className="flex items-center gap-1 px-2 py-1 text-xs font-medium bg-green-50 text-green-700 border border-green-200 rounded"
                >
                  <CheckCircle2 className="w-3 h-3" />
                  {cert}
                </span>
              ))}
            </div>
          </div>

          {/* 패널 내용 - 스크롤 가능 */}
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
            {/* 견적 금액 */}
            <div className="bg-gradient-to-br from-[#7000E3]/10 to-[#7000E3]/5 rounded-xl p-6 border-2 border-[#7000E3]/30">
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-2">총 견적 금액</p>
                <div className="flex items-baseline justify-center gap-2 mb-2">
                  <span className="text-4xl font-bold text-[#7000E3]">
                    {formatPrice(quote.quotePrice)}
                  </span>
                  <span className="text-xl text-gray-900">원</span>
                </div>
                <p className="text-xs text-gray-500">부가세 포함</p>
              </div>
            </div>

            {/* 업체 정보 */}
            {(quote.contact || quote.address || quote.businessRegistrationNumber) && (
              <div>
                <h3 className="text-base font-bold text-gray-900 mb-3">업체 정보</h3>
                <div className="space-y-2 text-sm">
                  {quote.contact && (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-gray-50">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-900">{quote.contact}</span>
                    </div>
                  )}
                  {quote.address && (
                    <div className="flex items-start gap-2 p-3 rounded-xl bg-gray-50">
                      <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
                      <span className="text-gray-900">{quote.address}</span>
                    </div>
                  )}
                  {quote.businessRegistrationNumber && (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-gray-50">
                      <FileText className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-900">
                        사업자번호: {quote.businessRegistrationNumber}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 업체 메시지 */}
            {quote.vendorMessage && (
              <div>
                <h3 className="text-base font-bold text-gray-900 mb-3">업체 메시지</h3>
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                  <div className="flex items-start gap-2">
                    <MessageCircle className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-gray-900 leading-relaxed">{quote.vendorMessage}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 패널 하단 - 액션 버튼 */}
          <div className="px-6 py-4 border-t border-gray-200 space-y-2">
            <button className="w-full py-3 bg-[#7000E3] text-white font-medium rounded-lg hover:bg-[#5a00b8] transition-colors flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              이 업체 선택하기
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button className="py-2 bg-white text-gray-700 font-medium rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors flex items-center justify-center gap-2">
                <MessageCircle className="w-4 h-4" />
                문의하기
              </button>
              <button className="py-2 bg-white text-gray-700 font-medium rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors flex items-center justify-center gap-2">
                <Phone className="w-4 h-4" />
                전화하기
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 오버레이 */}
      {quote && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 transition-opacity duration-300"
          onClick={onClose}
        />
      )}
    </>
  );
}
