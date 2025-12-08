import { api } from '@/app/api/authConfig';
import { ReverseAuctionResponse, DirectQuoteResponse } from '@/types';

const REVERSE_AUCTIONS_API_PATH = '/estimates/my/reverse-auctions';
const DIRECT_QUOTES_API_PATH = '/estimates/my/direct-quotes';
const SELECT_QUOTE_API_PATH = (estimateId: string, quoteId: string) => `/estimates/${estimateId}/select/${quoteId}`;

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
    const url = SELECT_QUOTE_API_PATH(estimateId, quoteId);
    console.log(`[quoteService] 견적 선택 API 호출: ${url}`);
    await api.patch(url);
    console.log(`[quoteService] 견적 선택 성공`);
  } catch (error: any) {
    console.error(`[quoteService] 견적 선택 실패 (estimateId: ${estimateId}, quoteId: ${quoteId})`);
    console.error(`[quoteService] Error status:`, error?.response?.status);
    console.error(`[quoteService] Error data:`, error?.response?.data);
    throw error;
  }
};

// [백엔드 연동] TODO: 견적 관련 추가 API (선택, 확정, 문의 등) 필요
