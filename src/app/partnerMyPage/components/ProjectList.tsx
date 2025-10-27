'use client';

import React, { useState } from 'react';
import Image from 'next/image';

interface Project {
  id: string;
  clientName: string;
  address: string;
  startDate: string;
  endDate?: string;
  status: 'in-progress' | 'completed';
  imageUrl: string;
  budget: number;
}

interface ProjectListProps {
  ongoingProjects: Project[];
  completedProjects: Project[];
}

export default function ProjectList({ ongoingProjects, completedProjects }: ProjectListProps) {
  const [activeTab, setActiveTab] = useState<'ongoing' | 'completed'>('ongoing');

  // 금액 포맷팅
  const formatBudget = (amount: number) => {
    return new Intl.NumberFormat('ko-KR', {
      style: 'currency',
      currency: 'KRW'
    }).format(amount);
  };

  // 진행 기간 계산
  const calculateDuration = (startDate: string, endDate?: string) => {
    const start = new Date(startDate);
    const end = endDate ? new Date(endDate) : new Date();
    const days = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return days;
  };

  const currentProjects = activeTab === 'ongoing' ? ongoingProjects : completedProjects;

  return (
    <section className="mb-12">
      <div className="mb-6">
        <h3 className="text-2xl font-bold text-white mb-4">프로젝트 관리</h3>
        
        {/* 탭 */}
        <div className="flex gap-2 border-b border-white/10">
          <button
            onClick={() => setActiveTab('ongoing')}
            className={`px-6 py-3 font-medium transition-all relative ${
              activeTab === 'ongoing'
                ? 'text-ssok-silver'
                : 'text-white/60 hover:text-white/80'
            }`}
          >
            진행중인 프로젝트
            <span className="ml-2 px-2 py-0.5 rounded-full bg-ssok-silver/20 text-ssok-silver text-xs">
              {ongoingProjects.length}
            </span>
            {activeTab === 'ongoing' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-ssok-silver"></div>
            )}
          </button>
          <button
            onClick={() => setActiveTab('completed')}
            className={`px-6 py-3 font-medium transition-all relative ${
              activeTab === 'completed'
                ? 'text-ssok-silver'
                : 'text-white/60 hover:text-white/80'
            }`}
          >
            완료한 프로젝트
            <span className="ml-2 px-2 py-0.5 rounded-full bg-white/10 text-white/60 text-xs">
              {completedProjects.length}
            </span>
            {activeTab === 'completed' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-ssok-silver"></div>
            )}
          </button>
        </div>
      </div>

      {/* 프로젝트 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {currentProjects.length === 0 ? (
          <div className="col-span-full rounded-lg bg-black/20 backdrop-blur-sm border border-white/10 p-12 text-center">
            <p className="text-white/40">
              {activeTab === 'ongoing' ? '진행중인 프로젝트가 없습니다.' : '완료한 프로젝트가 없습니다.'}
            </p>
          </div>
        ) : (
          currentProjects.map((project) => (
            <div
              key={project.id}
              className="rounded-lg bg-black/20 backdrop-blur-sm border border-white/10 overflow-hidden hover:border-ssok-silver/50 transition-all duration-300 group"
            >
              {/* 프로젝트 이미지 */}
              <div className="relative h-48 overflow-hidden">
                <Image
                  src={project.imageUrl}
                  alt={project.address}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
                
                {/* 상태 배지 */}
                <div className="absolute top-4 right-4">
                  {project.status === 'in-progress' ? (
                    <span className="px-3 py-1 rounded-full bg-blue-500/20 border border-blue-500/30 text-blue-400 text-xs font-medium backdrop-blur-sm">
                      진행중
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full bg-green-500/20 border border-green-500/30 text-green-400 text-xs font-medium backdrop-blur-sm">
                      완료
                    </span>
                  )}
                </div>

                {/* 프로젝트 ID */}
                <div className="absolute bottom-4 left-4">
                  <p className="text-white/80 text-sm font-mono">{project.id}</p>
                </div>
              </div>

              {/* 프로젝트 정보 */}
              <div className="p-6">
                <h4 className="text-xl font-bold text-white mb-2">{project.clientName}</h4>
                <p className="text-white/60 text-sm mb-4 flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {project.address}
                </p>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white/60">시작일</span>
                    <span className="text-white font-medium">{project.startDate}</span>
                  </div>
                  {project.endDate && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-white/60">완료일</span>
                      <span className="text-white font-medium">{project.endDate}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white/60">진행 기간</span>
                    <span className="text-white font-medium">
                      {calculateDuration(project.startDate, project.endDate)}일
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm pt-2 border-t border-white/10">
                    <span className="text-white/60">예산</span>
                    <span className="text-ssok-silver font-bold">{formatBudget(project.budget)}</span>
                  </div>
                </div>

                {/* 액션 버튼 */}
                <div className="flex gap-2">
                  <button className="flex-1 px-4 py-2 rounded bg-ssok-silver text-black text-sm font-bold hover:opacity-90 transition-opacity">
                    상세보기
                  </button>
                  {project.status === 'completed' && (
                    <button className="px-4 py-2 rounded border border-white/20 text-white/70 text-sm font-medium hover:bg-white/5 transition-colors">
                      후기 요청
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* 통계 요약 */}
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-lg bg-black/20 backdrop-blur-sm border border-white/10 p-4 text-center">
          <p className="text-white/60 text-sm mb-1">진행중</p>
          <p className="text-2xl font-bold text-blue-400">{ongoingProjects.length}</p>
        </div>
        <div className="rounded-lg bg-black/20 backdrop-blur-sm border border-white/10 p-4 text-center">
          <p className="text-white/60 text-sm mb-1">완료</p>
          <p className="text-2xl font-bold text-green-400">{completedProjects.length}</p>
        </div>
        <div className="rounded-lg bg-black/20 backdrop-blur-sm border border-white/10 p-4 text-center">
          <p className="text-white/60 text-sm mb-1">전체 프로젝트</p>
          <p className="text-2xl font-bold text-white">{ongoingProjects.length + completedProjects.length}</p>
        </div>
        <div className="rounded-lg bg-black/20 backdrop-blur-sm border border-white/10 p-4 text-center">
          <p className="text-white/60 text-sm mb-1">총 거래액</p>
          <p className="text-xl font-bold text-ssok-silver">
            {formatBudget([...ongoingProjects, ...completedProjects].reduce((sum, p) => sum + p.budget, 0))}
          </p>
        </div>
      </div>
    </section>
  );
}
