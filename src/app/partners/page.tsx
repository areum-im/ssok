"use client";

import React, { useState, useMemo, useCallback, useEffect } from "react";
import { List, Search } from "lucide-react";

// 타입 및 데이터 import 경로
// AppState import 제거
import { getPartnerList } from "@/app/api/requestService";
import { Partner } from "@/types";

// 분리된 컴포넌트 import
import { PartnerListHeader } from "./components/PartnerListHeader";
import { FilterAndSortControls } from "./components/FilterAndSortControls";
import { PartnerCard } from "./components/PartnerCard";
import { Pagination } from "./components/Pagination";
// PartnerDetailView import 제거

// 한 페이지에 보여줄 아이템 수 정의
const ITEMS_PER_PAGE = 8;

/**
 * 파트너 목록 페이지
 * 상태 관리, 필터링/정렬 로직, 페이지네이션을 담당합니다.
 */
export default function PartnersPage() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 필터 및 정렬 상태
  const [categoryFilter, setCategoryFilter] = useState("전체");
  const [regionFilter, setRegionFilter] = useState("전체");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortKey, setSortKey] = useState("rating");

  // 페이지네이션 상태
  const [currentPage, setCurrentPage] = useState(1);

  // --- 1. 필터링 및 정렬 로직 (useMemo) ---
  const filteredAndSortedPartners = useMemo(() => {
    console.log("🔍 필터링 시작 - 전체 파트너 수:", partners.length);
    console.log("🔍 필터 조건:", { categoryFilter, regionFilter, searchQuery });

    let result = partners.filter((partner) => {
      // 1. 카테고리 필터
      const matchesCategory =
        categoryFilter === "전체" || partner.category === categoryFilter;

      // 2. 지역 필터
      const matchesRegion =
        regionFilter === "전체" || partner.region === regionFilter;

      // 3. 검색어 필터
      const matchesSearch =
        !searchQuery ||
        partner.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        partner.description.toLowerCase().includes(searchQuery.toLowerCase());

      const matches = matchesCategory && matchesRegion && matchesSearch;

      if (!matches) {
        console.log("🔍 필터링 제외:", partner.name, {
          category: partner.category,
          region: partner.region,
          matchesCategory,
          matchesRegion,
          matchesSearch
        });
      }

      return matches;
    });

    console.log("🔍 필터링 후 파트너 수:", result.length);

    // 4. 정렬
    result.sort((a, b) => {
      if (sortKey === "rating") {
        return b.rating - a.rating; // 별점 높은 순
      }
      if (sortKey === "reviewCount") {
        return b.reviewCount - a.reviewCount; // 리뷰 많은 순
      }
      return 0;
    });

    return result;
  }, [partners, categoryFilter, regionFilter, searchQuery, sortKey]);

  // --- 2. 페이지네이션 계산 ---
  const indexOfLastItem = currentPage * ITEMS_PER_PAGE;
  const indexOfFirstItem = indexOfLastItem - ITEMS_PER_PAGE;
  // 현재 페이지에 표시할 파트너 리스트
  const currentPartners = filteredAndSortedPartners.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  // --- 3. 데이터 로딩 (useEffect) ---
  useEffect(() => {
    const loadPartners = async () => {
      try {
        setIsLoading(true);
        const data = await getPartnerList();
        console.log("🔍 API 응답 전체:", data);
        console.log("🔍 파트너 목록 (data.partners):", data.partners);
        // API 응답 구조에 따라 실제 파트너 목록은 data.partners에 있습니다.
        // data.partners가 존재하지 않을 경우를 대비해 빈 배열을 기본값으로 사용합니다.
        setPartners(data.partners || []);
        console.log("🔍 설정된 파트너 수:", data.partners?.length || 0);
        setError(null);
      } catch (err: any) {
        console.error("❌ Failed to load partners:", err);

        // 401 에러 (인증 실패)는 비회원 접근 가능하므로 무시
        if (err?.response?.status === 401) {
          console.warn("⚠️  401 error ignored - partners page is accessible without login. Setting partners to empty array.");
          setPartners([]); // 비회원 접근 시, 파트너 목록을 빈 배열로 초기화합니다.
          setError(null); // 에러 상태를 초기화하여 UI에 오류 메시지가 표시되지 않도록 합니다.
        } else {
          setError("파트너 목록을 불러오는 데 실패했습니다.");
        }
      } finally {
        setIsLoading(false);
      }
    };
    loadPartners();
  }, []);

  // --- 4. 필터/정렬/검색 조건 변경 시 페이지 초기화 ---
  useEffect(() => {
    setCurrentPage(1);
  }, [categoryFilter, regionFilter, sortKey, searchQuery]);

  // 페이지 변경 핸들러
  const paginate = useCallback((pageNumber: number) => {
    setCurrentPage(pageNumber);
    // 페이지 이동 시 화면 상단으로 스크롤 이동 (UX 개선)
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // --- 메인 렌더링 (단일 뷰) ---
  return (
    <div className="min-h-screen bg-[#f5ebe4] text-black">
      <section className="p-4 sm:p-8 max-w-7xl mx-auto">
        {/* 1-1. 헤더 */}
        <PartnerListHeader />

        {/* 1-2. 필터 및 정렬 컨트롤 */}
        <FilterAndSortControls
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          categoryFilter={categoryFilter}
          setCategoryFilter={setCategoryFilter}
          regionFilter={regionFilter}
          setRegionFilter={setRegionFilter}
          sortKey={sortKey}
          setSortKey={setSortKey}
        />

        {/* 1-3. 파트너 목록 결과 */}
        <div className="mt-10">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
            <List className="w-6 h-6 mr-2 text-orange-500" />
            검색 결과 ({filteredAndSortedPartners.length.toLocaleString()}개
            파트너)
          </h2>

          {/* 로딩 및 에러 상태 처리 */}
          {isLoading ? (
            <div className="text-center p-16">
              <p className="text-xl font-semibold text-gray-300">목록을 불러오는 중입니다...</p>
            </div>
          ) : error ? (
            <div className="text-center p-16 bg-red-900/20 rounded-2xl">
              <p className="text-xl font-semibold text-red-400">오류 발생</p>
              <p className="text-gray-400 mt-2">{error}</p>
            </div>
          ) : filteredAndSortedPartners.length > 0 ? (
            <>
              {/* 현재 페이지 파트너만 렌더링 */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {currentPartners.map((partner) => (
                  <PartnerCard key={partner.id} partner={partner} />
                ))}
              </div>

              {/* 페이지네이션 컴포넌트 */}
              <Pagination
                itemsPerPage={ITEMS_PER_PAGE}
                totalItems={filteredAndSortedPartners.length}
                currentPage={currentPage}
                paginate={paginate}
              />
            </>
          ) : (
            <div className="text-center p-16 bg-gray-800/70 rounded-2xl border border-gray-700/50">
              <Search className="w-12 h-12 mx-auto text-orange-500/50 mb-4" />
              <p className="text-xl font-semibold text-gray-300">
                조건에 맞는 파트너를 찾을 수 없습니다.
              </p>
              <p className="text-gray-400 mt-2">
                필터나 검색어를 변경하여 다시 시도해 주세요.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
