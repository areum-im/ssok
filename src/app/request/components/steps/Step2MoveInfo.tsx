'use client';

import React from 'react';
import { Home } from 'lucide-react';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKInput } from '@/components/design-system/SSoKInput';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useRequestForm } from '../../context/RequestFormContext';

export default function Step2MoveInfo() {
  const { formData, handleInputChange, setFormData, handleBuildingInfoChange } = useRequestForm();

  return (
    <SSoKCard>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Home className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="text-foreground">이사 정보</h2>
          <p className="text-muted">이사할 장소와 날짜를 입력해주세요</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* 이사 종류 */}
        <div>
          <Label className="mb-3 block">이사 종류</Label>
          <RadioGroup
            value={formData.moveType}
            onValueChange={(value) => setFormData(prev => ({ ...prev, moveType: value }))}
            className="grid grid-cols-2 md:grid-cols-4 gap-3"
          >
            {[
              { value: 'studio', label: '원룸' },
              { value: 'tworoom', label: '투룸' },
              { value: 'officetel', label: '오피스텔' },
              { value: 'house', label: '주택' },
            ].map((type) => (
              <div key={type.value}>
                <RadioGroupItem value={type.value} id={type.value} className="peer sr-only" />
                <Label
                  htmlFor={type.value}
                  className="flex items-center justify-center rounded-xl border-2 border-input bg-input-background px-4 py-3 cursor-pointer hover:bg-accent hover:scale-[1.02] peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 peer-data-[state=checked]:scale-[1.02] transition-all duration-200"
                >
                  {type.label}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>

        {/* 출발지 */}
        <div>
          <Label className="mb-3 block">출발지 정보</Label>
          <div className="space-y-3">
            <SSoKInput
              name="fromAddress"
              value={formData.fromAddress}
              onChange={handleInputChange}
              placeholder="도로명 주소 또는 지번 주소"
              required
            />
            <div className="grid grid-cols-2 gap-3">
              <SSoKInput
                name="fromAddressDetail"
                value={formData.fromAddressDetail}
                onChange={handleInputChange}
                placeholder="상세 주소"
              />
              <SSoKInput
                name="floor"
                type="number"
                value={formData.fromBuildingInfo.floor === 0 ? '' : formData.fromBuildingInfo.floor}
                onChange={(e) => handleBuildingInfoChange('fromBuildingInfo', e)}
                placeholder="층수 (숫자만)"
              />
            </div>
          </div>
        </div>

        {/* 도착지 */}
        <div>
          <Label className="mb-3 block">도착지 정보</Label>
          <div className="space-y-3">
            <SSoKInput
              name="toAddress"
              value={formData.toAddress}
              onChange={handleInputChange}
              placeholder="도로명 주소 또는 지번 주소"
              required
            />
            <div className="grid grid-cols-2 gap-3">
              <SSoKInput
                name="toAddressDetail"
                value={formData.toAddressDetail}
                onChange={handleInputChange}
                placeholder="상세 주소"
              />
              <SSoKInput
                name="floor"
                type="number"
                value={formData.toBuildingInfo.floor === 0 ? '' : formData.toBuildingInfo.floor}
                onChange={(e) => handleBuildingInfoChange('toBuildingInfo', e)}
                placeholder="층수 (숫자만)"
              />
            </div>
          </div>
        </div>

        {/* 이사 희망 날짜 */}
        <div>
          <SSoKInput
            label="이사 희망 날짜"
            name="moveDate"
            type="date"
            value={formData.moveDate}
            onChange={handleInputChange}
            min={new Date().toISOString().split('T')[0]}
            required
          />
        </div>
      </div>
    </SSoKCard>
  );
}
