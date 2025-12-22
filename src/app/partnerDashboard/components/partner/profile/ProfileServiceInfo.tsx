'use client';

import React, { useState } from 'react';
import {
  MapPin,
  Package,
  Truck,
  Edit2,
  CheckCircle2,
  X,
  Check
} from 'lucide-react';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKButton } from '@/components/design-system/SSoKButton';

interface RegionGroup {
  area: string;
  count: number;
  districts: string[];
}

interface Vehicle {
  type: string;
  count: number;
}

interface ProfileServiceInfoProps {
  regionGroups: RegionGroup[];
  services: string[];
  additionalServices: string[];
  vehicles: Vehicle[];
}

export function ProfileServiceInfo({
  regionGroups,
  services,
  additionalServices,
  vehicles
}: ProfileServiceInfoProps) {
  // 편집 모드 상태
  const [isEditingRegion, setIsEditingRegion] = useState(false);
  const [isEditingServices, setIsEditingServices] = useState(false);
  const [isEditingVehicles, setIsEditingVehicles] = useState(false);
  const [isEditingAdditional, setIsEditingAdditional] = useState(false);

  // 편집 중인 데이터
  const [editedRegions, setEditedRegions] = useState(regionGroups);
  const [editedServices, setEditedServices] = useState(services);
  const [editedVehicles, setEditedVehicles] = useState(vehicles);
  const [editedAdditional, setEditedAdditional] = useState(additionalServices);

  return (
    <div className="space-y-6">
      {/* 서비스 지역, 제공 서비스, 보유 차량 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 서비스 지역 */}
        <SSoKCard>
          <div className="flex items-center justify-between mb-4">
            <h2
              className="text-[#1E293B] text-xl flex items-center gap-2"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              <MapPin className="w-5 h-5 text-[#6366F1]" />
              서비스 지역
            </h2>
            {!isEditingRegion ? (
              <SSoKButton variant="ghost" onClick={() => setIsEditingRegion(true)}>
                수정
              </SSoKButton>
            ) : (
              <div className="flex gap-2">
                <SSoKButton variant="ghost" onClick={() => {
                  setIsEditingRegion(false);
                  setEditedRegions(regionGroups);
                }}>
                  <X className="w-4 h-4" />
                </SSoKButton>
                <SSoKButton variant="primary" onClick={() => {
                  setIsEditingRegion(false);
                  console.log('서비스 지역 저장:', editedRegions);
                }}>
                  <Check className="w-4 h-4" />
                </SSoKButton>
              </div>
            )}
          </div>
          <div className="space-y-4">
            {isEditingRegion ? (
              <div className="text-sm text-[#64748B]">
                편집 기능은 추후 구현 예정입니다.
              </div>
            ) : (
              editedRegions.map((group, groupIndex) => (
                <div key={groupIndex}>
                  <div
                    className="text-[#1E293B] mb-2.5"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    {group.area} <span className="text-[#64748B]">{group.count}개 지역</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {group.districts.map((district, districtIndex) => (
                      <div
                        key={districtIndex}
                        className="px-3.5 py-2 bg-[#E2E8F0] text-[#64748B] rounded-xl text-sm"
                      >
                        {district}
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </SSoKCard>

        {/* 제공 서비스 */}
        <SSoKCard>
          <div className="flex items-center justify-between mb-4">
            <h2
              className="text-[#1E293B] text-xl flex items-center gap-2"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              <Package className="w-5 h-5 text-[#6366F1]" />
              제공 서비스
            </h2>
            {!isEditingServices ? (
              <SSoKButton variant="ghost" onClick={() => setIsEditingServices(true)}>
                수정
              </SSoKButton>
            ) : (
              <div className="flex gap-2">
                <SSoKButton variant="ghost" onClick={() => {
                  setIsEditingServices(false);
                  setEditedServices(services);
                }}>
                  <X className="w-4 h-4" />
                </SSoKButton>
                <SSoKButton variant="primary" onClick={() => {
                  setIsEditingServices(false);
                  console.log('제공 서비스 저장:', editedServices);
                }}>
                  <Check className="w-4 h-4" />
                </SSoKButton>
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {isEditingServices ? (
              <div className="text-sm text-[#64748B]">
                편집 기능은 추후 구현 예정입니다.
              </div>
            ) : (
              editedServices.map((service, index) => (
                <div
                  key={index}
                  className="px-4 py-2 bg-[#6366F1]/10 text-[#6366F1] rounded-xl"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  {service}
                </div>
              ))
            )}
          </div>
        </SSoKCard>

        {/* 보유 차량 */}
        <SSoKCard>
          <div className="flex items-center justify-between mb-4">
            <h2
              className="text-[#1E293B] text-xl flex items-center gap-2"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              <Truck className="w-5 h-5 text-[#6366F1]" />
              보유 차량
            </h2>
            {!isEditingVehicles ? (
              <SSoKButton variant="ghost" onClick={() => setIsEditingVehicles(true)}>
                수정
              </SSoKButton>
            ) : (
              <div className="flex gap-2">
                <SSoKButton variant="ghost" onClick={() => {
                  setIsEditingVehicles(false);
                  setEditedVehicles(vehicles);
                }}>
                  <X className="w-4 h-4" />
                </SSoKButton>
                <SSoKButton variant="primary" onClick={() => {
                  setIsEditingVehicles(false);
                  console.log('보유 차량 저장:', editedVehicles);
                }}>
                  <Check className="w-4 h-4" />
                </SSoKButton>
              </div>
            )}
          </div>
          <div className="space-y-3">
            {isEditingVehicles ? (
              <div className="text-sm text-[#64748B]">
                편집 기능은 추후 구현 예정입니다.
              </div>
            ) : (
              editedVehicles.map((vehicle, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-[#F8FAFC] rounded-xl"
                >
                  <span
                    className="text-[#1E293B]"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    {vehicle.type}
                  </span>
                  <span className="text-[#6366F1] text-xl" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                    {vehicle.count}대
                  </span>
                </div>
              ))
            )}
          </div>
        </SSoKCard>
      </div>

      {/* 추가 서비스 */}
      <SSoKCard>
        <div className="flex items-center justify-between mb-4">
          <h2
            className="text-[#1E293B] text-xl flex items-center gap-2"
            style={{ fontFamily: 'GmarketSans, sans-serif' }}
          >
            <CheckCircle2 className="w-5 h-5 text-[#6366F1]" />
            추가 서비스
          </h2>
          {!isEditingAdditional ? (
            <SSoKButton variant="ghost" onClick={() => setIsEditingAdditional(true)}>
              수정
            </SSoKButton>
          ) : (
            <div className="flex gap-2">
              <SSoKButton variant="ghost" onClick={() => {
                setIsEditingAdditional(false);
                setEditedAdditional(additionalServices);
              }}>
                <X className="w-4 h-4" />
              </SSoKButton>
              <SSoKButton variant="primary" onClick={() => {
                setIsEditingAdditional(false);
                console.log('추가 서비스 저장:', editedAdditional);
              }}>
                <Check className="w-4 h-4" />
              </SSoKButton>
            </div>
          )}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {isEditingAdditional ? (
            <div className="text-sm text-[#64748B] col-span-full">
              편집 기능은 추후 구현 예정입니다.
            </div>
          ) : (
            editedAdditional.map((service, index) => (
              <div
                key={index}
                className="flex items-center gap-2 p-3 bg-[#F8FAFC] rounded-xl"
              >
                <CheckCircle2 className="w-4 h-4 text-[#6366F1] flex-shrink-0" />
                <span className="text-[#1E293B] text-sm">{service}</span>
              </div>
            ))
          )}
        </div>
      </SSoKCard>
    </div>
  );
}
