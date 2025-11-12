'use client';

import React from 'react';
import { Building2, Search, Star } from 'lucide-react';
import { SSoKModal } from '@/components/design-system/SSoKModal';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { SSoKInput } from '@/components/design-system/SSoKInput';
import { Partner } from '@/types';

interface CompanySelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  partners: Partner[];
  selectedVendorIds: string[];
  onToggleCompany: (companyId: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onClearSelection: () => void;
}

export default function CompanySelectModal({
  isOpen,
  onClose,
  partners,
  selectedVendorIds,
  onToggleCompany,
  searchQuery,
  onSearchChange,
  onClearSelection
}: CompanySelectModalProps) {
  const filteredPartners = partners.filter(company =>
    company.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleConfirm = () => {
    onClose();
    onSearchChange('');
  };

  const handleClearAndClose = () => {
    onClearSelection();
    onClose();
    onSearchChange('');
  };

  return (
    <SSoKModal
      isOpen={isOpen}
      onClose={onClose}
      title="파트너 업체 선택"
    >
      <div className="space-y-6">
        <div className="relative">
          <SSoKInput
            label="업체 검색"
            name="companySearchQuery"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="업체 이름을 입력하세요"
          />
          <Search className="absolute right-4 top-11 w-5 h-5 text-muted pointer-events-none" />
        </div>

        {/* 고정 높이의 스크롤 영역 */}
        <div className="h-[500px] overflow-y-auto pr-2 -mr-2">
          {filteredPartners.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-4">
              {filteredPartners.map((company) => (
                <div
                  key={company.id}
                  onClick={() => onToggleCompany(company.id)}
                  className={`relative rounded-xl overflow-hidden cursor-pointer border-2 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl group ${
                    selectedVendorIds.includes(company.id)
                      ? 'border-primary shadow-lg'
                      : 'border-input hover:border-primary/50'
                  }`}
                >
                  {/* 썸네일 */}
                  <div className="relative aspect-video overflow-hidden bg-muted">
                    <img
                      src={company.profileImageUrl}
                      alt={company.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {selectedVendorIds.includes(company.id) && (
                      <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center animate-in zoom-in-0 duration-200">
                          <svg
                            className="w-7 h-7 text-primary-foreground"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={3}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 정보 */}
                  <div className="p-4 bg-card">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-foreground">{company.name}</h3>
                      <Star className="w-5 h-5 text-primary flex-shrink-0" />
                    </div>
                    <div className="flex items-center gap-2 text-muted mb-2">
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-primary fill-primary" />
                        <span className="text-xs">{company.rating}</span>
                      </div>
                      <span className="text-xs">•</span>
                      <span className="text-xs">{company.reviewCount}개 리뷰</span>
                    </div>
                    <div className="flex flex-wrap gap-1 mb-2">
                      {company.services.map((service: string, idx: number) => (
                        <span key={idx} className="px-2 py-0.5 bg-primary/10 text-primary rounded text-xs">
                          {service}
                        </span>
                      ))}
                    </div>
                    <p className="text-muted text-xs">{company.description}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <Building2 className="w-16 h-16 text-muted/30 mb-4" />
              <p className="text-foreground mb-2">검색 결과가 없습니다</p>
              <p className="text-muted text-sm">다른 키워드로 검색해보세요</p>
            </div>
          )}
        </div>

        {/* 선택된 업체 수 표시 */}
        {selectedVendorIds.length > 0 && (
          <div className="bg-primary/10 rounded-xl p-4 text-center">
            <p className="text-primary">
              <span className="font-semibold">{selectedVendorIds.length}개</span> 업체 선택됨
            </p>
          </div>
        )}

        {/* 모달 버튼 */}
        <div className="flex gap-3 justify-end pt-4 border-t border-border/30">
          {selectedVendorIds.length > 0 ? (
            <>
              <SSoKButton
                type="button"
                variant="ghost"
                onClick={handleClearAndClose}
              >
                선택 안함
              </SSoKButton>
              <SSoKButton
                type="button"
                variant="primary"
                onClick={handleConfirm}
              >
                선택 완료
              </SSoKButton>
            </>
          ) : (
            <SSoKButton
              type="button"
              variant="ghost"
              onClick={() => {
                onClose();
                onSearchChange('');
              }}
            >
              닫기
            </SSoKButton>
          )}
        </div>
      </div>
    </SSoKModal>
  );
}
