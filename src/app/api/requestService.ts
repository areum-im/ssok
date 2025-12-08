import { api } from './authConfig';
import { EstimateRequest, QuoteResponse } from '../../types/request';

/**
 * 새로운 이사 견적 요청을 서버에 제출합니다.
 * @param requestData - 사용자가 입력한 견적 요청 폼 데이터
 * @returns 서버 응답 데이터
 */
export const submitEstimateRequest = async (requestData: EstimateRequest) => {
  try {
    console.log('견적 요청 API 호출 데이터:', requestData);
    const dataToSend = { ...requestData };
    if (dataToSend.requestMethod === 'AUCTION') {
      dataToSend.designatedVendorIds = undefined;
    }
    const response = await api.post('/estimates', dataToSend);
    console.log('견적 요청 API 응답:', response.data);
    return response.data;
  } catch (error) {
    console.error('견적 요청 제출 중 에러 발생:', error);
    throw error;
  }
};

/**
 * [GET /api/v1/estimates/my] 현재 로그인된 사용자의 모든 견적 요청 목록을 조회합니다.
 * @returns EstimateRequestResponse 배열
 */
export const getMyEstimateRequests = async () => {
  try {
    const response = await api.get('/estimates/my');
    return response.data;
  } catch (error) {
    console.error('내 견적 요청 목록 조회 중 에러 발생:', error);
    throw error;
  }
};

/**
 * 견적 요청의 처리 방식을 업데이트합니다. (업체 지정 또는 역경매)
 * @param requestId - 업데이트할 견적 요청의 ID
 * @param method - 설정할 견적 요청 방식 ('direct' 또는 'auction')
 * @param vendorIds - 'direct' 방식일 경우, 선택된 업체들의 ID 목록 (선택 사항)
 * @returns 서버 응답 데이터 (성공 여부 등)
 */
export const updateEstimateRequestMethod = async (
  requestId: string,
  method: 'direct' | 'auction',
  vendorIds?: string[]
) => {
  try {
    console.log(`[API CALL] 견적 요청 ${requestId}의 방식 업데이트: ${method}`);
    // [백엔드 연동] TODO: 백엔드 API 명세에 맞춰 실제 API 호출 로직을 구현해야 합니다.
    // 예시: PATCH /api/v1/estimates/{requestId}/method
    // 요청 바디: { method: method, vendorIds: vendorIds }
    const response = await api.patch(`/estimates/${requestId}/method`, { method, vendorIds });
    console.log('견적 요청 방식 업데이트 API 응답:', response.data);
    return response.data;
  } catch (error) {
    console.error('견적 요청 방식 업데이트 중 에러 발생:', error);
    throw error;
  }
};

/**
 * [PATCH /api/v1/estimates/{estimateId}/select/{quoteId}] 특정 견적 요청에 대한 특정 견적을 선택합니다.
 * @param estimateId - 견적 요청 ID
 * @param quoteId - 선택할 견적 ID
 * @returns 성공 여부 또는 업데이트된 견적 요청 정보
 */
export const selectEstimateQuote = async (estimateId: string, quoteId: string) => {
  try {
    console.log(`[API CALL] 견적 선택 - estimateId: ${estimateId}, quoteId: ${quoteId}`);
    console.log(`[API CALL] 요청 URL: PATCH /estimates/${estimateId}/select/${quoteId}`);
    const response = await api.patch(`/estimates/${estimateId}/select/${quoteId}`);
    console.log('[API SUCCESS] 견적 선택 완료:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('[API ERROR] 견적 선택 실패');
    console.error('  - estimateId:', estimateId);
    console.error('  - quoteId:', quoteId);
    console.error('  - Error status:', error?.response?.status);
    console.error('  - Error data:', error?.response?.data);
    console.error('  - Full error:', error);
    throw error;
  }
};

/**
 * 특정 견적 요청에 대한 견적 목록을 조회합니다.
 * @param requestId - 견적 요청 ID
 * @returns 견적 목록 (QuoteResponse 배열)
 */
export const getQuotesForRequest = async (requestId: string): Promise<QuoteResponse[]> => {
  try {
    console.log('[API CALL] 견적 목록 조회:', requestId);
    const response = await api.get<QuoteResponse[]>(`/estimates/${requestId}/quotes`);
    console.log('견적 목록 조회 API 응답:', response.data);
    return response.data;
  } catch (error) {
    console.error('견적 목록 조회 중 에러 발생:', error);
    throw error;
  }
};