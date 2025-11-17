'use client';

import React from 'react';
import { FileText, Building2, Star } from 'lucide-react';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { SSoKAlert } from '@/components/design-system/SSoKAlert';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useRequestForm } from '../../context/RequestFormContext';

interface Step4MethodProps {
  onOpenCompanyModal: () => void;
}

export default function Step4Method({ onOpenCompanyModal }: Step4MethodProps) {
  const { formData, partners, setFormData } = useRequestForm();

  const handleMethodChange = (value: "AUCTION" | "DIRECT") => {
    setFormData(prev => ({ ...prev, requestMethod: value }));
  };

  const handleRemoveCompany = (companyId: string) => {
    const newVendorIds = formData.designatedVendorIds.filter((id: string) => id !== companyId);
    setFormData(prev => ({ ...prev, designatedVendorIds: newVendorIds }));
  };

  return (
    <SSoKCard>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <FileText className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="text-foreground">견적 방식 선택</h2>
          <p className="text-muted">원하는 견적 받기 방식을 선택해주세요</p>
        </div>
      </div>

      <RadioGroup
        value={formData.requestMethod}
        onValueChange={handleMethodChange}
        className="grid md:grid-cols-2 gap-4"
      >
        {/* 역경매 방식 */}
        <div>
          <RadioGroupItem value="AUCTION" id="auction" className="peer sr-only" />
          <Label
            htmlFor="auction"
            className="flex flex-col h-full p-6 rounded-xl border-2 border-input bg-input-background cursor-pointer hover:bg-accent hover:-translate-y-1 hover:shadow-xl peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 peer-data-[state=checked]:-translate-y-0.5 peer-data-[state=checked]:shadow-lg transition-all duration-300"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-foreground">여러 업체의 견적 받기</span>
              <span className="px-3 py-1 bg-primary/10 text-primary rounded-lg text-xs">추천</span>
            </div>
            <p className="text-muted mb-4 flex-1">
              여러 이사 업체가 귀하의 요청을 보고 최적의 견적을 제안합니다.
              다양한 견적을 비교하여 가장 합리적인 가격을 선택할 수 있습니다.
            </p>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-muted">
                <span>⏱</span>
                <span>평균 30분 내 견적 도착</span>
              </div>
              <div className="flex items-center gap-2 text-muted">
                <span>💰</span>
                <span>경쟁을 통한 합리적 가격</span>
              </div>
            </div>
          </Label>
        </div>

        {/* 직접 선택 방식 */}
        <div>
          <RadioGroupItem value="DIRECT" id="direct" className="peer sr-only" />
          <Label
            htmlFor="direct"
            className="flex flex-col h-full p-6 rounded-xl border-2 border-input bg-input-background cursor-pointer hover:bg-accent hover:-translate-y-1 hover:shadow-xl peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 peer-data-[state=checked]:-translate-y-0.5 peer-data-[state=checked]:shadow-lg transition-all duration-300"
          >
            <span className="text-foreground mb-3">원하는 업체 직접 선택</span>
            <p className="text-muted mb-4 flex-1">
              파트너 업체 목록에서 원하는 업체를 직접 선택하여 견적을 요청합니다.
              업체의 리뷰와 평점을 확인하고 신뢰할 수 있는 업체를 선택할 수 있습니다.
            </p>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-muted">
                <span>⭐</span>
                <span>검증된 파트너 업체</span>
              </div>
              <div className="flex items-center gap-2 text-muted">
                <span>📋</span>
                <span>상세한 업체 정보 제공</span>
              </div>
            </div>
          </Label>
        </div>
      </RadioGroup>

      {/* 직접 선택 방식일 때 업체 선택 UI */}
      {formData.requestMethod === 'DIRECT' && (
        <div className="mt-6">
          <div className="flex items-center justify-between mb-4">
            <Label>원하는 업체 선택 (최소 1개)</Label>
            <SSoKButton
              type="button"
              variant="ghost"
              onClick={onOpenCompanyModal}
              className="!py-2 !px-4"
            >
              <Building2 className="w-4 h-4 mr-2" />
              업체 선택하기
            </SSoKButton>
          </div>

          {formData.designatedVendorIds && formData.designatedVendorIds.length > 0 ? (
            <div className="space-y-3">
              {formData.designatedVendorIds.map((companyId: string) => {
                const company = partners.find(c => c.id === companyId);
                if (!company) return null;

                return (
                  <div
                    key={companyId}
                    className="p-4 rounded-xl border-2 border-primary bg-primary/5 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Building2 className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <p className="text-foreground">{company.name}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <div className="flex items-center gap-1">
                            <Star className="w-3 h-3 text-primary fill-primary" />
                            <span className="text-muted text-xs">{company.rating?.toFixed(1) || 'N/A'}</span>
                          </div>
                          <span className="text-muted text-xs">•</span>
                          <span className="text-muted text-xs">{company.reviewCount || 0}개 리뷰</span>
                        </div>
                      </div>
                    </div>
                    <SSoKButton
                      type="button"
                      variant="ghost"
                      onClick={() => handleRemoveCompany(companyId)}
                      className="!py-1 !px-3 text-muted hover:text-foreground"
                    >
                      제거
                    </SSoKButton>
                  </div>
                );
              })}
            </div>
          ) : (
            <SSoKAlert>
              <p>업체를 선택하면 선택한 업체들에게만 견적 요청이 전송됩니다.</p>
            </SSoKAlert>
          )}
        </div>
      )}
    </SSoKCard>
  );
}
