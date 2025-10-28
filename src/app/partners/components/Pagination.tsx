import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  itemsPerPage: number;
  totalItems: number;
  currentPage: number;
  paginate: (pageNumber: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  itemsPerPage,
  totalItems,
  currentPage,
  paginate,
}) => {
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  // 아이템이 한 페이지를 초과하지 않으면 페이지네이션을 표시하지 않음
  if (totalPages <= 1) return null;

  // 최대 5개의 페이지 버튼만 표시 (현재 페이지를 중심으로)
  const getPageNumbers = () => {
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, currentPage + 2);

    if (endPage - startPage < 4) {
      if (startPage > 1) startPage = Math.max(1, endPage - 4);
      if (endPage < totalPages) endPage = Math.min(totalPages, startPage + 4);
    }

    const pages = [];
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <nav className="flex justify-center mt-10">
      <ul className="flex items-center -space-x-px">
        {/* 이전 버튼 */}
        <li>
          <button
            onClick={() => paginate(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-3 py-2 leading-tight text-gray-400 bg-gray-800/70 border border-gray-700 rounded-l-lg hover:bg-gray-700/70 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </li>

        {/* 첫 페이지 버튼 (페이지 번호가 1이 아닐 때) */}
        {pageNumbers[0] > 1 && (
          <>
            <li>
              <button
                onClick={() => paginate(1)}
                className="px-3 py-2 leading-tight text-gray-400 bg-gray-800/70 border border-gray-700 hover:bg-gray-700/70"
              >
                1
              </button>
            </li>
            {pageNumbers[0] > 2 && (
              <li>
                <span className="px-3 py-2 text-gray-500 bg-gray-800/70 border border-gray-700">
                  ...
                </span>
              </li>
            )}
          </>
        )}

        {/* 페이지 번호 */}
        {pageNumbers.map((number) => (
          <li key={number}>
            <button
              onClick={() => paginate(number)}
              className={`px-4 py-2 text-sm leading-tight border border-gray-700 transition-all duration-200
                ${
                  number === currentPage
                    ? "text-gray-900 bg-orange-500 font-bold hover:bg-orange-600 shadow-lg shadow-orange-500/30"
                    : "text-gray-300 bg-gray-800/70 hover:bg-gray-700/70 hover:text-white"
                }`}
            >
              {number}
            </button>
          </li>
        ))}

        {/* 마지막 페이지 버튼 (페이지 번호가 totalPages가 아닐 때) */}
        {pageNumbers[pageNumbers.length - 1] < totalPages && (
          <>
            {pageNumbers[pageNumbers.length - 1] < totalPages - 1 && (
              <li>
                <span className="px-3 py-2 text-gray-500 bg-gray-800/70 border border-gray-700">
                  ...
                </span>
              </li>
            )}
            <li>
              <button
                onClick={() => paginate(totalPages)}
                className="px-3 py-2 leading-tight text-gray-400 bg-gray-800/70 border border-gray-700 hover:bg-gray-700/70"
              >
                {totalPages}
              </button>
            </li>
          </>
        )}

        {/* 다음 버튼 */}
        <li>
          <button
            onClick={() => paginate(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-3 py-2 leading-tight text-gray-400 bg-gray-800/70 border border-gray-700 rounded-r-lg hover:bg-gray-700/70 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </li>
      </ul>
    </nav>
  );
};
