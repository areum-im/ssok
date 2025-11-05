'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { EstimateRequestResponse } from '@/types/request';
import { getMyEstimateRequests } from '@/app/api/requestService';

interface EstimateListDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentRequestId: string;
}

export default function EstimateListDrawer({ isOpen, onClose, currentRequestId }: EstimateListDrawerProps) {
  const [requests, setRequests] = useState<EstimateRequestResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      const fetchRequests = async () => {
        setIsLoading(true);
        try {
          const data = await getMyEstimateRequests();
          setRequests(data);
        } catch (err) {
          console.error('견적 요청 목록을 불러오는 데 실패했습니다.', err);
        } finally {
          setIsLoading(false);
        }
      };
      fetchRequests();
    }
  }, [isOpen]);

  return (
    <>
      {/* Overlay */}
      <div 
        className={`fixed inset-0 bg-black/60 z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />

      {/* Drawer */}
      <div 
        className={`fixed top-0 left-0 h-full w-full max-w-md bg-[#FAFAFA] z-50 shadow-2xl transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-[#212121]">내 견적 요청 목록</h2>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-200 transition-colors">
              <X size={24} className="text-[#5D5753]" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {isLoading ? (
              <p className="text-center text-[#5D5753]">목록을 불러오는 중...</p>
            ) : requests.length > 0 ? (
              requests.map(req => (
                <Link href={`/result/${req.id}`} key={req.id} onClick={onClose}>
                  <div 
                    className={`block p-4 rounded-xl border-2 transition-all ${req.id === currentRequestId ? 'bg-white border-[#6841E3]' : 'bg-gray-100 border-transparent hover:bg-white hover:border-[#D360F0]/50'}`}>
                    <p className="font-bold text-base text-[#212121]">{`${req.fromAddress} -> ${req.toAddress}`}</p>
                    <p className="text-sm text-[#5D5753] mt-1">요청일: {new Date(req.requestedAt).toLocaleDateString()}</p>
                  </div>
                </Link>
              ))
            ) : (
              <p className="text-center text-[#5D5753]">견적 요청이 없습니다.</p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
