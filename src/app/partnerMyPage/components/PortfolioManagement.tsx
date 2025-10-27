'use client';

import React, { useState } from 'react';
import Image from 'next/image';

interface Portfolio {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  category: string;
  completedDate: string;
}

interface PortfolioManagementProps {
  portfolios: Portfolio[];
}

export default function PortfolioManagement({ portfolios }: PortfolioManagementProps) {
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // 카테고리 목록
  const categories = ['all', '가정 이사', '소형 이사', '사무실 이사', '포장 이사', '기타'];

  // 카테고리별 필터링
  const filteredPortfolios = selectedCategory === 'all'
    ? portfolios
    : portfolios.filter(p => p.category === selectedCategory);

  // 새 포트폴리오 추가 폼
  const AddPortfolioForm = () => {
    const [formData, setFormData] = useState({
      title: '',
      description: '',
      category: '가정 이사',
      imageUrl: '',
      completedDate: new Date().toISOString().split('T')[0]
    });

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      // [백엔드 연동] TODO: POST /api/partners/me/portfolios
      console.log('New portfolio:', formData);
      setIsAddingNew(false);
    };

    return (
      <div className="rounded-lg bg-black/40 backdrop-blur-sm border border-ssok-silver/30 p-6">
        <h4 className="text-xl font-bold text-white mb-4">새 포트폴리오 추가</h4>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-white/70 mb-2">
              프로젝트 제목 *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              className="w-full rounded-lg border border-white/10 bg-black/20 px-4 py-3 text-white placeholder-white/40 focus:border-ssok-silver focus:outline-none focus:ring-1 focus:ring-ssok-silver"
              placeholder="예: 강남 아파트 이사"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white/70 mb-2">
              설명 *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
              rows={3}
              className="w-full rounded-lg border border-white/10 bg-black/20 px-4 py-3 text-white placeholder-white/40 focus:border-ssok-silver focus:outline-none focus:ring-1 focus:ring-ssok-silver resize-none"
              placeholder="프로젝트에 대한 간단한 설명을 입력하세요"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white/70 mb-2">
                카테고리 *
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full rounded-lg border border-white/10 bg-black/20 px-4 py-3 text-white focus:border-ssok-silver focus:outline-none focus:ring-1 focus:ring-ssok-silver"
              >
                {categories.filter(c => c !== 'all').map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-white/70 mb-2">
                완료일 *
              </label>
              <input
                type="date"
                value={formData.completedDate}
                onChange={(e) => setFormData({ ...formData, completedDate: e.target.value })}
                required
                className="w-full rounded-lg border border-white/10 bg-black/20 px-4 py-3 text-white focus:border-ssok-silver focus:outline-none focus:ring-1 focus:ring-ssok-silver"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-white/70 mb-2">
              이미지 URL *
            </label>
            <input
              type="url"
              value={formData.imageUrl}
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              required
              className="w-full rounded-lg border border-white/10 bg-black/20 px-4 py-3 text-white placeholder-white/40 focus:border-ssok-silver focus:outline-none focus:ring-1 focus:ring-ssok-silver"
              placeholder="https://example.com/image.jpg"
            />
            <p className="text-xs text-white/40 mt-1">
              또는 파일 업로드 기능을 이용하세요 (추후 구현 예정)
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => setIsAddingNew(false)}
              className="flex-1 px-4 py-3 rounded-lg border border-white/20 text-white font-medium hover:bg-white/5 transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-3 rounded-lg bg-ssok-silver text-black font-bold hover:opacity-90 transition-opacity"
            >
              추가하기
            </button>
          </div>
        </form>
      </div>
    );
  };

  return (
    <section className="mb-12">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-2xl font-bold text-white mb-2">포트폴리오</h3>
            <p className="text-white/60 text-sm">완료한 프로젝트를 포트폴리오로 공개하세요</p>
          </div>
          <button
            onClick={() => setIsAddingNew(!isAddingNew)}
            className="flex items-center gap-2 px-4 py-3 rounded-lg bg-ssok-silver text-black font-bold hover:opacity-90 transition-opacity"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            새 포트폴리오
          </button>
        </div>

        {/* 카테고리 필터 */}
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                selectedCategory === category
                  ? 'bg-ssok-silver text-black'
                  : 'bg-white/5 text-white/60 hover:bg-white/10'
              }`}
            >
              {category === 'all' ? '전체' : category}
            </button>
          ))}
        </div>
      </div>

      {/* 새 포트폴리오 추가 폼 */}
      {isAddingNew && (
        <div className="mb-6">
          <AddPortfolioForm />
        </div>
      )}

      {/* 포트폴리오 그리드 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPortfolios.length === 0 ? (
          <div className="col-span-full rounded-lg bg-black/20 backdrop-blur-sm border border-white/10 p-12 text-center">
            <svg className="w-16 h-16 mx-auto mb-4 text-white/20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-white/40">
              {selectedCategory === 'all' 
                ? '등록된 포트폴리오가 없습니다.' 
                : `${selectedCategory} 카테고리에 등록된 포트폴리오가 없습니다.`}
            </p>
          </div>
        ) : (
          filteredPortfolios.map((portfolio) => (
            <div
              key={portfolio.id}
              className="group rounded-lg bg-black/20 backdrop-blur-sm border border-white/10 overflow-hidden hover:border-ssok-silver/50 transition-all duration-300"
            >
              {/* 포트폴리오 이미지 */}
              <div className="relative h-48 overflow-hidden">
                <Image
                  src={portfolio.imageUrl}
                  alt={portfolio.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                
                {/* 액션 버튼 */}
                <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => setEditingId(portfolio.id)}
                    className="p-2 rounded-lg bg-black/60 text-white hover:bg-black/80 transition-colors backdrop-blur-sm"
                    aria-label="수정"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button
                    className="p-2 rounded-lg bg-red-500/60 text-white hover:bg-red-500/80 transition-colors backdrop-blur-sm"
                    aria-label="삭제"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>

                {/* 카테고리 배지 */}
                <div className="absolute bottom-2 left-2">
                  <span className="px-3 py-1 rounded-full bg-ssok-silver/90 text-black text-xs font-medium backdrop-blur-sm">
                    {portfolio.category}
                  </span>
                </div>
              </div>

              {/* 포트폴리오 정보 */}
              <div className="p-4">
                <h4 className="text-lg font-bold text-white mb-2 line-clamp-1">
                  {portfolio.title}
                </h4>
                <p className="text-white/60 text-sm mb-3 line-clamp-2">
                  {portfolio.description}
                </p>
                <div className="flex items-center justify-between text-xs text-white/40">
                  <span>완료일</span>
                  <span>{portfolio.completedDate}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* 통계 */}
      <div className="mt-6 rounded-lg bg-black/20 backdrop-blur-sm border border-white/10 p-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-white/60">총 포트폴리오</span>
          <span className="text-white font-bold text-lg">{portfolios.length}개</span>
        </div>
      </div>
    </section>
  );
}
