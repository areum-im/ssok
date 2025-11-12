'use client';

import React from 'react';
import { Package } from 'lucide-react';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKInput } from '@/components/design-system/SSoKInput';
import { SSoKAlert } from '@/components/design-system/SSoKAlert';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';

interface BuildingInfo {
  floor: string;
  isElevatorAvailable: boolean;
  isParkingAvailable: boolean;
}

interface Step3DetailsProps {
  formData: any;
  onBuildingCheckboxChange: (field: 'fromBuildingInfo' | 'toBuildingInfo', name: keyof BuildingInfo, checked: boolean) => void;
  onCheckboxChange: (name: 'layoutId' | 'moveDate' | 'fromAddress' | 'toAddress' | 'additionalRequests' | 'volumeInfo' | 'fromBuildingInfo' | 'toBuildingInfo' | 'fromAddressDetail' | 'toAddressDetail' | 'moveType' | 'name' | 'phone' | 'emailLocal' | 'emailDomain' | 'customEmailDomain' | 'requestMethod' | 'designatedVendorIds' | 'hasLargeFurniture' | 'needsPacking' | 'boxCount', checked: boolean) => void;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onParkingChange: (checked: boolean) => void;
}

export default function Step3Details({
  formData,
  onBuildingCheckboxChange,
  onCheckboxChange,
  onInputChange,
  onParkingChange
}: Step3DetailsProps) {
  return (
    <SSoKCard>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Package className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="text-foreground">상세 정보</h2>
          <p className="text-muted">건물 및 짐에 대한 추가 정보를 입력해주세요</p>
        </div>
      </div>

      <div className="space-y-6">
        <SSoKAlert>
          <p>정확한 견적을 위해 해당하는 항목을 모두 선택해주세요.</p>
        </SSoKAlert>

        {/* 건물 정보 */}
        <div>
          <Label className="mb-3 block">건물 정보</Label>
          <div className="grid md:grid-cols-2 gap-3">
            <div className="flex items-center space-x-3 p-4 rounded-xl border-2 border-input bg-input-background hover:border-primary/50 transition-all">
              <Checkbox
                id="fromElevator"
                checked={!formData.fromBuildingInfo.isElevatorAvailable}
                onCheckedChange={(checked: boolean) => onBuildingCheckboxChange('fromBuildingInfo', 'isElevatorAvailable', !checked)}
              />
              <Label
                htmlFor="fromElevator"
                className="cursor-pointer flex-1"
              >
                출발지 엘리베이터 없음
              </Label>
            </div>

            <div className="flex items-center space-x-3 p-4 rounded-xl border-2 border-input bg-input-background hover:border-primary/50 transition-all">
              <Checkbox
                id="toElevator"
                checked={!formData.toBuildingInfo.isElevatorAvailable}
                onCheckedChange={(checked: boolean) => onBuildingCheckboxChange('toBuildingInfo', 'isElevatorAvailable', !checked)}
              />
              <Label
                htmlFor="toElevator"
                className="cursor-pointer flex-1"
              >
                도착지 엘리베이터 없음
              </Label>
            </div>

            <div className="flex items-center space-x-3 p-4 rounded-xl border-2 border-input bg-input-background hover:border-primary/50 transition-all">
              <Checkbox
                id="hasParking"
                checked={!formData.fromBuildingInfo.isParkingAvailable}
                onCheckedChange={onParkingChange}
              />
              <Label
                htmlFor="hasParking"
                className="cursor-pointer flex-1"
              >
                주차 공간 협소
              </Label>
            </div>
          </div>
        </div>

        {/* 짐 정보 */}
        <div>
          <Label className="mb-3 block">짐 정보</Label>
          <div className="space-y-3">
            <div className="grid md:grid-cols-2 gap-3">
              <div className="flex items-center space-x-3 p-4 rounded-xl border-2 border-input bg-input-background hover:border-primary/50 transition-all">
                <Checkbox
                  id="hasLargeFurniture"
                  checked={formData.hasLargeFurniture}
                  onCheckedChange={(checked: boolean) => onCheckboxChange('hasLargeFurniture', checked as boolean)}
                />
                <Label
                  htmlFor="hasLargeFurniture"
                  className="cursor-pointer flex-1"
                >
                  대형 가구 있음
                </Label>
              </div>

              <div className="flex items-center space-x-3 p-4 rounded-xl border-2 border-input bg-input-background hover:border-primary/50 transition-all">
                <Checkbox
                  id="needsPacking"
                  checked={formData.needsPacking}
                  onCheckedChange={(checked: boolean) => onCheckboxChange('needsPacking', checked as boolean)}
                />
                <Label
                  htmlFor="needsPacking"
                  className="cursor-pointer flex-1"
                >
                  포장 서비스 필요
                </Label>
              </div>
            </div>

            <SSoKInput
              label="예상 박스 개수"
              name="boxCount"
              type="number"
              value={formData.boxCount}
              onChange={onInputChange}
              placeholder="예상되는 박스 개수를 입력하세요 (예: 20)"
            />
          </div>
        </div>

        {/* 힌트 카드 */}
        <div className="bg-accent/50 rounded-xl p-4 border border-border/30">
          <p className="text-muted mb-2">💡 도움말</p>
          <ul className="space-y-1 text-muted">
            <li>• 대형 가구: 피아노, 대형 냉장고, 김치냉장고, 대형 소파 등</li>
            <li>• 포장 서비스: 식기류, 의류, 소형 물품 등의 포장을 업체에서 행</li>
            <li>• 박스 개수는 대략적인 수량으로 입력해주세요</li>
          </ul>
        </div>
      </div>
    </SSoKCard>
  );
}
