'use client';

import React from 'react';
import {
  MapPin,
  Package,
  Truck,
  Edit2,
  CheckCircle2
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
            <SSoKButton variant="ghost">
              <Edit2 className="w-4 h-4" />
            </SSoKButton>
          </div>
          <div className="space-y-4">
            {regionGroups.map((group, groupIndex) => (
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
            ))}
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
            <SSoKButton variant="ghost">
              <Edit2 className="w-4 h-4" />
            </SSoKButton>
          </div>
          <div className="flex flex-wrap gap-2">
            {services.map((service, index) => (
              <div
                key={index}
                className="px-4 py-2 bg-[#6366F1]/10 text-[#6366F1] rounded-xl"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                {service}
              </div>
            ))}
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
            <SSoKButton variant="ghost">
              <Edit2 className="w-4 h-4" />
            </SSoKButton>
          </div>
          <div className="space-y-3">
            {vehicles.map((vehicle, index) => (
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
            ))}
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
          <SSoKButton variant="ghost">
            <Edit2 className="w-4 h-4 mr-1.5" />
            수정
          </SSoKButton>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {additionalServices.map((service, index) => (
            <div
              key={index}
              className="flex items-center gap-2 p-3 bg-[#F8FAFC] rounded-xl"
            >
              <CheckCircle2 className="w-4 h-4 text-[#6366F1] flex-shrink-0" />
              <span className="text-[#1E293B] text-sm">{service}</span>
            </div>
          ))}
        </div>
      </SSoKCard>
    </div>
  );
}
