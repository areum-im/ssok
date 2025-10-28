import React, { useState, useEffect } from "react";
import {
  Search,
  ArrowUpDown,
  Package,
  MapPin,
  XCircle,
  List,
  Truck,
  Building2,
  Home,
  RotateCw,
} from "lucide-react";
import { CATEGORIES, REGIONS, SORT_OPTIONS } from "@/types";

interface FilterControlsProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  categoryFilter: string;
  setCategoryFilter: (category: string) => void;
  regionFilter: string;
  setRegionFilter: (region: string) => void;
  sortKey: string;
  setSortKey: (key: string) => void;
}

export const FilterAndSortControls: React.FC<FilterControlsProps> = ({
  searchQuery,
  setSearchQuery,
  categoryFilter,
  setCategoryFilter,
  regionFilter,
  setRegionFilter,
  sortKey,
  setSortKey,
}) => {
  // 검색 입력 필드의 임시 상태 (버튼 클릭 전까지 공식 상태에 반영 안함)
  const [tempSearchQuery, setTempSearchQuery] = useState(searchQuery);

  // page.tsx의 searchQuery가 변경되면 input도 업데이트
  useEffect(() => {
    setTempSearchQuery(searchQuery);
  }, [searchQuery]);

  // 검색 버튼 클릭 또는 Enter
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(tempSearchQuery); // 공식 상태 업데이트 (page.tsx에서 필터링 적용)
  };

  const handleClearSearch = () => {
    setTempSearchQuery("");
    if (searchQuery !== "") {
      setSearchQuery(""); // 공식 상태도 클리어
    }
  };

  // 필터/정렬 변경 핸들러: 변경 시 즉시 page.tsx 상태를 업데이트하여 필터링/정렬 실행
  const handleFilterChange = (
    setter: (value: string) => void,
    value: string
  ) => {
    setter(value);
  };

  const handleResetFilters = () => {
    setTempSearchQuery("");
    setSearchQuery("");
    setCategoryFilter("전체");
    setRegionFilter("전체");
    setSortKey("rating");
  };

  return (
    <div className="bg-gray-800/70 p-6 rounded-3xl shadow-2xl border border-gray-700/50 space-y-6">
      <h2 className="text-2xl font-extrabold text-white border-b border-gray-700/50 pb-3">
        파트너 검색 조건
      </h2>

      {/* 검색 입력창 및 버튼 */}
      <form onSubmit={handleSubmit} className="flex gap-3">
        <div className="relative flex-grow">
          <input
            type="text"
            placeholder="파트너 이름, 서비스, 또는 설명 검색"
            value={tempSearchQuery}
            onChange={(e) => setTempSearchQuery(e.target.value)}
            className="w-full pl-12 pr-12 py-3 bg-gray-900 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:ring-orange-500 focus:border-orange-500 transition-all text-lg"
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          {tempSearchQuery && (
            <XCircle
              className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 cursor-pointer hover:text-white transition"
              onClick={handleClearSearch}
            />
          )}
        </div>

        {/* 검색 버튼 */}
        <button
          type="submit"
          className="px-6 py-3 bg-orange-500 text-gray-900 font-bold rounded-xl hover:bg-orange-600 transition duration-200 whitespace-nowrap"
        >
          검색
        </button>
      </form>

      {/* 필터 그룹 */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* 이사 종류 필터 (버튼 그룹) */}
        <div className="lg:w-2/3">
          <label className="text-gray-300 text-sm font-semibold block mb-2">
            <Package className="inline w-4 h-4 mr-1 mb-0.5 text-orange-400" />{" "}
            이사 서비스 종류
          </label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const isActive = categoryFilter === cat.name;
              let IconComponent;
              switch (cat.name) {
                case "포장이사":
                  IconComponent = Package;
                  break;
                case "일반이사":
                  IconComponent = Home;
                  break;
                case "보관이사":
                  IconComponent = Truck;
                  break;
                case "사무실이사":
                  IconComponent = Building2;
                  break;
                default:
                  IconComponent = List;
              }
              return (
                <button
                  key={cat.name}
                  onClick={() =>
                    handleFilterChange(setCategoryFilter, cat.name)
                  }
                  className={`flex items-center px-4 py-2 text-sm rounded-full transition-all duration-200 border
                                ${
                                  isActive
                                    ? "bg-orange-500 text-gray-900 border-orange-500 font-bold shadow-lg shadow-orange-500/30"
                                    : "bg-gray-700/50 text-gray-300 border-gray-700 hover:bg-gray-600/50 hover:text-white"
                                }`}
                >
                  <IconComponent className="w-4 h-4 mr-1" />
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* 지역 및 정렬 드롭다운 */}
        <div className="lg:w-1/3 flex flex-col sm:flex-row gap-4">
          {/* 지역 필터 */}
          <div className="flex-1">
            <label className="text-gray-300 text-sm font-semibold block mb-2">
              <MapPin className="inline w-4 h-4 mr-1 mb-0.5 text-orange-400" />{" "}
              서비스 지역
            </label>
            <select
              value={regionFilter}
              onChange={(e) =>
                handleFilterChange(setRegionFilter, e.target.value)
              }
              className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-xl text-white appearance-none focus:ring-orange-500 focus:border-orange-500 transition"
            >
              {REGIONS.map((reg) => (
                <option key={reg} value={reg}>
                  {reg}
                </option>
              ))}
            </select>
          </div>

          {/* 정렬 기준 */}
          <div className="flex-1">
            <label className="text-gray-300 text-sm font-semibold block mb-2">
              <ArrowUpDown className="inline w-4 h-4 mr-1 mb-0.5 text-orange-400" />{" "}
              정렬 기준
            </label>
            <select
              value={sortKey}
              onChange={(e) => handleFilterChange(setSortKey, e.target.value)}
              className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-xl text-white appearance-none focus:ring-orange-500 focus:border-orange-500 transition"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 초기화 버튼 */}
      <button
        onClick={handleResetFilters}
        className="text-gray-400 hover:text-orange-500 flex items-center text-sm font-medium pt-3 border-t border-gray-700/50"
      >
        <RotateCw className="w-4 h-4 mr-1" /> 필터 초기화
      </button>
    </div>
  );
};
