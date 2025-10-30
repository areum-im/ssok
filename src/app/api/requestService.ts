import { api } from './authConfig';
import { EstimateRequest } from '../../types/request';

/**
 * 새로운 이사 견적 요청을 서버에 제출합니다.
 * @param requestData - 사용자가 입력한 견적 요청 폼 데이터
 * @returns 서버 응답 데이터
 */
export const submitEstimateRequest = async (requestData: EstimateRequest) => {
  try {
    console.log('견적 요청 API 호출 데이터:', requestData);
    const response = await api.post('/estimates', requestData);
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