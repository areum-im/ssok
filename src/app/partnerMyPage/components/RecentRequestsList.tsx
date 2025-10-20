// src/app/partnerMyPage/components/RecentRequestsList.tsx
'use client';

import React from 'react';
import Link from 'next/link';

interface Request {
  id: string;
  userName: string;
  address: string;
  imageUrl: string;
}

interface RecentRequestsListProps {
  requests: Request[];
}

export default function RecentRequestsList({ requests }: RecentRequestsListProps) {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-2xl font-bold tracking-tight text-white px-4">Recent Requests</h3>
      <div className="flex flex-col gap-2">
        {/* [백엔드 연동] TODO: 최근 요청 목록 데이터를 백엔드 API 응답에서 받아와 렌더링해야 합니다. */}
        {requests.map((request) => (
          <div key={request.id} className="flex flex-col md:flex-row items-stretch gap-4 rounded-lg bg-black/20 p-4 border border-white/10 hover:border-primary/50 transition-colors duration-300">
            <div className="flex-1 md:flex-[2_2_0px] flex flex-col justify-between gap-4 py-2">
              <div>
                <p className="text-lg font-bold text-white">Request from {request.userName}</p>
                <p className="text-sm text-white/60">{request.address}</p>
              </div>
              <button className="flex w-fit items-center justify-center rounded bg-primary px-4 py-2 text-sm font-bold text-black transition-opacity hover:opacity-80">
                <span>View Details</span>
              </button>
            </div>
            <div
              className="w-full flex-1 md:max-w-xs aspect-video md:aspect-auto rounded bg-cover bg-center bg-no-repeat"
              style={{ backgroundImage: `url("${request.imageUrl}")` }}
            ></div>
          </div>
        ))}
      </div>
    </div>
  );
}
