// src/app/review/hooks/useTopKeywords.ts
import { useState, useEffect } from 'react';
import { getTopKeywords, KeywordStat } from '@/app/api/reviewService';

export function useTopKeywords(limit: number = 6) {
  const [topKeywords, setTopKeywords] = useState<KeywordStat[]>([]);

  useEffect(() => {
    const loadKeywords = async () => {
      try {
        const data = await getTopKeywords(limit);
        setTopKeywords(data);
      } catch (err) {
        console.error('키워드 통계 로딩 실패:', err);
        // 키워드는 실패해도 페이지는 동작하도록 에러 무시
      }
    };

    loadKeywords();
  }, [limit]);

  return { topKeywords };
}
