// src/app/review/hooks/useReviewFilters.ts
import { useState, useMemo, useCallback } from 'react';
import { ReviewResponse } from '@/types';

type SortType = 'recommend' | 'rating' | 'recent';

export function useReviewFilters(reviews: ReviewResponse[]) {
  const [selectedSort, setSelectedSort] = useState<SortType>('recent');
  const [selectedKeyword, setSelectedKeyword] = useState<string | null>(null);
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [selectedServiceType, setSelectedServiceType] = useState<string | null>(null);
  const [selectedPartnerName, setSelectedPartnerName] = useState<string | null>(null);

  const filteredReviews = useMemo(() => reviews.filter((review) => {
    if (selectedKeyword && (!review.keywords || !review.keywords.includes(selectedKeyword))) {
      return false;
    }
    if (selectedRegion && review.region && !review.region.startsWith(selectedRegion)) {
      return false;
    }
    if (selectedServiceType && review.serviceType !== selectedServiceType) {
      return false;
    }
    if (selectedPartnerName && review.partnerName !== selectedPartnerName) {
      return false;
    }
    return true;
  }), [reviews, selectedKeyword, selectedRegion, selectedServiceType, selectedPartnerName]);

  const sortedReviews = useMemo(() => [...filteredReviews].sort((a, b) => {
    if (selectedSort === 'recommend') {
      return (b.helpfulCount || 0) - (a.helpfulCount || 0);
    } else if (selectedSort === 'rating') {
      return b.rating - a.rating;
    } else if (selectedSort === 'recent') {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    return 0;
  }), [filteredReviews, selectedSort]);

  const handleKeywordClick = useCallback((keyword: string | null) => {
    setSelectedKeyword(prev => prev === keyword ? null : keyword);
  }, []);

  const handlePartnerNameClick = useCallback((partnerName: string | null) => {
    setSelectedPartnerName(prev => prev === partnerName ? null : partnerName);
  }, []);

  const handleServiceTypeClick = useCallback((serviceType: string | null) => {
    setSelectedServiceType(prev => prev === serviceType ? null : serviceType);
  }, []);

  const handleRegionClick = useCallback((region: string | null) => {
    setSelectedRegion(prev => prev === region ? null : region);
  }, []);

  const clearFilters = useCallback(() => {
    setSelectedKeyword(null);
    setSelectedRegion(null);
    setSelectedServiceType(null);
    setSelectedPartnerName(null);
  }, []);

  const isAllFilterActive = !selectedKeyword && !selectedRegion && !selectedServiceType && !selectedPartnerName;

  return {
    sortedReviews,
    filters: {
      sort: selectedSort,
      keyword: selectedKeyword,
      region: selectedRegion,
      serviceType: selectedServiceType,
      partnerName: selectedPartnerName,
    },
    setFilters: {
      setSort: setSelectedSort,
      setKeyword: setSelectedKeyword,
      setRegion: setSelectedRegion,
      setServiceType: setSelectedServiceType,
    },
    handlers: {
      handleKeywordClick,
      handlePartnerNameClick,
      handleServiceTypeClick,
      handleRegionClick,
      clearFilters,
    },
    isAllFilterActive,
  };
}
