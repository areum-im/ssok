import { api } from '@/app/api/authConfig';
import { ReverseAuctionResponse, DirectQuoteResponse } from '@/types';

const REVERSE_AUCTIONS_API_PATH = '/estimates/my/reverse-auctions';
const DIRECT_QUOTES_API_PATH = '/estimates/my/direct-quotes';
const SELECT_QUOTE_API_PATH = (estimateId: string, quoteId: string) => `/api/v1/estimates/${estimateId}/quotes/${quoteId}/select`;

/**
 * 역경매 견적 목록을 가져옵니다.
 * @returns ReverseAuctionResponse[]
 */
export const fetchReverseAuctions = async (): Promise<ReverseAuctionResponse[]> => {
  try {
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
    const response = await api.get<DirectQuoteResponse[]>(DIRECT_QUOTES_API_PATH);
    return response.data;
  } catch (error) {
    console.error('직접 선택 견적 목록을 불러오는 데 실패했습니다:', error);
    throw error;
  }
};

/**
 * 특정 견적을 선택합니다.
 * @param estimateId 견적이 속한 견적 요청 ID (역경매 ID)
 * @param quoteId 선택할 견적 ID
 */
export const selectEstimateQuote = async (estimateId: string, quoteId: string): Promise<void> => {
  try {
    await api.post(SELECT_QUOTE_API_PATH(estimateId, quoteId));
  } catch (error) {
    console.error(`견적 선택 실패 (estimateId: ${estimateId}, quoteId: ${quoteId}):`, error);
    throw error;
  }
};

// [백엔드 연동] TODO: 견적 관련 추가 API (선택, 확정, 문의 등) 필요
