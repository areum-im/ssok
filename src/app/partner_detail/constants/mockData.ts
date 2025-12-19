// Mock Data for Partner Detail (발표용 데이터)
export const MOCK_PARTNER_DATA = {
  tags: ['SSoK인증', 'HOT', '지역TOP', '보험가입', '우수업체'],
  services: [
    { name: '포장이사', icon: '📦', description: '짐 포장부터 정리까지 전문가가', price: '350,000원~' },
    { name: '일반이사', icon: '🚚', description: '기본 이사 서비스', price: '250,000원~' },
    { name: '원룸이사', icon: '🏠', description: '원룸, 오피스텔 이사', price: '180,000원~' },
  ],
  certifications: [
    { name: '화물운송사업자 등록', date: '2003.05' },
    { name: '손해배상책임보험 가입', date: '매년 갱신' },
    { name: 'ISO 9001 인증', date: '2020.03' },
    { name: '우수 운송업체 인증', date: '2021.08' },
    { name: '친환경 경영 인증', date: '2022.01' },
    { name: '고객만족 경영대상', date: '2023.06' },
  ],
  vehicles: [
    { type: '1톤 트럭', icon: '🚐', count: 5, description: '원룸/소형 이사' },
    { type: '2.5톤 트럭', icon: '🚚', count: 8, description: '일반 가정 이사' },
    { type: '5톤 트럭', icon: '🚛', count: 4, description: '대형 이사/사무실' },
  ],
  features: [
    { title: '무료 방문 견적', description: '정확한 견적을 위한 현장 방문', icon: '🏠' },
    { title: '100% 보상 보험', description: '파손/분실 시 전액 보상', icon: '🛡️' },
    { title: '당일 이사 가능', description: '긴급 이사도 OK', icon: '⚡' },
    { title: '청소 서비스', description: '이사 후 청소까지', icon: '✨' },
  ],
  faqs: [
    {
      question: '견적은 어떻게 받을 수 있나요?',
      answer: '웹사이트에서 간편하게 온라인 견적을 신청하실 수 있으며, 정확한 견적을 위해 무료 방문 견적 서비스도 제공하고 있습니다. 전화 상담도 가능합니다.',
    },
    {
      question: '이사 날짜 변경이 가능한가요?',
      answer: '이사 3일 전까지는 무료로 날짜 변경이 가능합니다. 그 이후에는 일정에 따라 변경 수수료가 발생할 수 있습니다.',
    },
    {
      question: '파손이나 분실이 발생하면 어떻게 하나요?',
      answer: '모든 이사에 대해 손해배상책임보험에 가입되어 있어 파손이나 분실 시 100% 보상해드립니다. 이사 완료 후 7일 이내에 신고해주시면 됩니다.',
    },
    {
      question: '포장재는 제공되나요?',
      answer: '포장이사의 경우 모든 포장재를 무료로 제공하며, 일반이사의 경우에도 기본 포장재는 제공됩니다. 추가 포장재가 필요하신 경우 별도 구매 가능합니다.',
    },
  ],
  stats: {
    totalProjects: 15247,
    reusageRate: 94,
    avgResponseTime: '2시간',
  },
};
