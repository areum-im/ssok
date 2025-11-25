import { api } from '@/app/api/authConfig';
import { ReverseAuctionResponse, DirectQuoteResponse } from '@/types';

// [백엔드 연동] TODO: 실제 API 엔드포인트로 교체 필요
const REVERSE_AUCTIONS_API_PATH = '/estimates/my/reverse-auctions';
const DIRECT_QUOTES_API_PATH = '/estimates/my/direct-quotes';

/**
 * 역경매 견적 목록을 가져옵니다.
 * @returns ReverseAuctionResponse[]
 */
export const fetchReverseAuctions = async (): Promise<ReverseAuctionResponse[]> => {
  try {
    // [백엔드 연동] TODO: 실제 API 호출로 교체
    const response = await api.get<ReverseAuctionResponse[]>(REVERSE_AUCTIONS_API_PATH);
    return response.data;
  } catch (error) {
    console.error('역경매 견적 목록을 불러오는 데 실패했습니다:', error);
    throw error;
  }
};

/**
 * 직접 선택 견적 목록을 가져옵니다.
 * @returns DirectQuoteResponse[]
 */
export const fetchDirectQuotes = async (): Promise<DirectQuoteResponse[]> => {
  try {
    // [백엔드 연동] TODO: 실제 API 호출로 교체
    const response = await api.get<DirectQuoteResponse[]>(DIRECT_QUOTES_API_PATH);
    return response.data;
  } catch (error) {
    console.error('직접 선택 견적 목록을 불러오는 데 실패했습니다:', error);
    throw error;
  }
};

// [백엔드 연동] TODO: 견적 관련 추가 API (선택, 확정, 문의 등) 필요
