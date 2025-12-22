import React, { useState, useEffect } from 'react';
import { api } from '@/app/api/authConfig'; // 인증된 API 인스턴스
import {
  TrendingUp,
  TrendingDown,
  FileText,
  CheckCircle,
  Clock,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  MapPin
} from 'lucide-react';

// 통계 데이터 타입 정의
interface DashboardStat {
  label: string;
  value: string;
  unit: string;
  change: string;
  trend: 'up' | 'down';
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  color: string;
}

// 견적 요청 타입 정의
interface RecentRequest {
  id: number;
  location: string;
  date: string;
  status: string;
  statusColor: string;
  moveType: string;
  size: string;
  deadline: string;
}

// 대시보드 API 응답 타입
interface DashboardData {
  companyName?: string;
  stats?: DashboardStat[];
  recentRequests?: RecentRequest[];
}

export default function PartnerDashboard() {
  // API 로딩 상태 관리
  const [isLoading, setIsLoading] = useState(true);

  // API에서 받아온 데이터를 저장할 state
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);

  // 숫자를 쉼표 구분자와 함께 포맷팅하는 함수
  const formatCurrency = (value: string | number): string => {
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(numValue)) return value.toString();
    return numValue.toLocaleString('ko-KR');
  };

  // 통계 데이터
  const stats = [
    {
      label: '평균 응답 시간',
      value: '2.5',
      unit: '시간',
      change: '-0.5',
      trend: 'down' as const,
      icon: Clock,
      color: '#8B5CF6'
    },
  ];

  // API에서 대시보드 데이터 가져오기
  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      // 파트너 대시보드 데이터 조회 (JWT 토큰 자동 포함)
      const response = await api.get('/vendors/dashboard');
      // api.get은 baseURL이 /api/v1이므로 /vendors/dashboard만 입력
      // 응답 데이터는 response.data에 들어있음
      setDashboardData(response.data); // 받은 데이터를 state에 저장

    } catch (error) {
      console.error('대시보드 데이터 로드 실패:', error);
      // 에러 발생 시 mock data 사용 (이미 선언되어 있음)
    } finally {
      setIsLoading(false); // 로딩 완료
    }
  };

  // 컴포넌트가 화면에 나타날 때 자동으로 데이터 가져오기
  useEffect(() => {
    fetchDashboardData();
  }, []); // 빈 배열 = 처음 한 번만 실행

  // 최근 견적 요청
  const recentRequests = [
    {
      id: 1,
      location: '서울시 강남구 역삼동',
      date: '2025.01.15',
      status: '신규',
      statusColor: '#6366F1',
      moveType: '가정집 이사',
      size: '34평',
      deadline: '오늘'
    },
    {
      id: 2,
      location: '서울시 서초구 반포동',
      date: '2025.01.14',
      status: '검토중',
      statusColor: '#F59E0B',
      moveType: '원룸 이사',
      size: '20평',
      deadline: '1일 남음'
    },
    {
      id: 3,
      location: '서울시 송파구 잠실동',
      date: '2025.01.14',
      status: '견적 제출',
      statusColor: '#10B981',
      moveType: '오피스텔 이사',
      size: '25평',
      deadline: '2일 남음'
    },
  ];

  // 월별 성과 차트 데이터 (간단한 바 차트)
  const monthlyData = [
    { month: '9월', value: 60 },
    { month: '10월', value: 75 },
    { month: '11월', value: 85 },
    { month: '12월', value: 70 },
    { month: '1월', value: 90 },
  ];

  const maxValue = Math.max(...monthlyData.map(d => d.value));

  return (
    <div className="min-h-screen bg-[#F8FAFC] pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        {/* Header */}
        <div className="mb-5">
          <h1
            className="text-[#1E293B] text-2xl md:text-3xl mb-2"
            style={{ fontFamily: 'GmarketSans, sans-serif' }}
          >
            안녕하세요, {dashboardData?.companyName || '업체'} 님 !
          </h1>
          <p className="text-[#64748B] text-sm md:text-base">
            오늘도 좋은 하루 되세요.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
          {isLoading ? (
            // 로딩 중일 때 스켈레톤 표시
            <div className="col-span-4 text-center py-8 text-[#64748B]">
              데이터를 불러오는 중...
            </div>
          ) : (
            // 데이터 로드 완료 후 표시
            (() => {
              // API 데이터 3개 + Mock 데이터 1개 합치기
              const apiStats = dashboardData?.stats || [];
              const allStats = [...apiStats, ...stats];

              return allStats.map((stat: DashboardStat, index: number) => (
                <div
                  key={stat.label}
                  className="bg-white rounded-xl p-5 shadow-lg border border-[#E2E8F0] hover:border-[#6366F1]/30 transition-all"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div
                      className="p-2.5 rounded-xl"
                      style={{ backgroundColor: `${stat.color}20` }}
                    >
                      <stat.icon className="w-5 h-5" style={{ color: stat.color }} />
                    </div>
                    <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs ${stat.trend === 'up'
                      ? 'bg-emerald-50 text-emerald-600'
                      : 'bg-red-50 text-red-600'
                      }`}>
                      {stat.trend === 'up' ? (
                        <TrendingUp className="w-3 h-3" />
                      ) : (
                        <TrendingDown className="w-3 h-3" />
                      )}
                      <span style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                        {stat.change}
                      </span>
                    </div>
                  </div>
                  <div>
                    <p className="text-[#64748B] text-xs mb-1">
                      {stat.label}
                    </p>
                    <p
                      className="text-[#1E293B] text-xl md:text-2xl"
                      style={{ fontFamily: 'GmarketSans, sans-serif', color: stat.color }}
                    >
                      {stat.label === '월 매출' ? `${formatCurrency(stat.value)}원` : stat.value}
                      {stat.label !== '월 매출' && <span className="text-base ml-1">{stat.unit}</span>}
                    </p>
                  </div>
                </div>
              ));
            })()
          )}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Requests */}
          <div
            className="lg:col-span-2 bg-white rounded-xl p-8 shadow-lg border border-[#E2E8F0]"
          >
            <div className="flex items-center justify-between mb-6">
              <h2
                className="text-[#1E293B] text-2xl"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                최근 견적 요청
              </h2>
              <button
                className="text-[#6366F1] hover:text-[#5558E3] transition-colors"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                전체 보기
              </button>
            </div>

            <div className="space-y-4">
              {(dashboardData?.recentRequests || recentRequests).map((request: RecentRequest, index: number) => (
                <div
                  key={request.id}
                  className="p-6 bg-[#F8FAFC] rounded-xl cursor-pointer hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <MapPin className="w-4 h-4 text-[#64748B]" />
                        <span
                          className="text-[#1E293B]"
                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                          {request.location}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-[#64748B]">
                        <span>{request.moveType}</span>
                        <span>•</span>
                        <span>{request.size}</span>
                      </div>
                    </div>
                    <span
                      className="px-3 py-1 rounded-full text-sm text-white"
                      style={{
                        backgroundColor: request.statusColor,
                        fontFamily: 'GmarketSans, sans-serif'
                      }}
                    >
                      {request.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-[#64748B]">
                      <Calendar className="w-4 h-4" />
                      <span>{request.date}</span>
                    </div>
                    <span
                      className="text-[#6366F1]"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      응답 기한: {request.deadline}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Monthly Performance Chart */}
          <div
            className="bg-white rounded-xl p-8 shadow-lg border border-[#E2E8F0]"
          >
            <h2
              className="text-[#1E293B] text-2xl mb-6"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              월별 성과
            </h2>

            <div className="space-y-6">
              {monthlyData.map((data, index) => (
                <div key={index}>
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className="text-[#64748B]"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      {data.month}
                    </span>
                    <span
                      className="text-[#1E293B]"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      {data.value}%
                    </span>
                  </div>
                  <div className="w-full h-3 bg-[#F8FAFC] rounded-full overflow-hidden">
                    <div
                      style={{ width: `${(data.value / maxValue) * 100}%` }}
                      className="h-full bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] rounded-full"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Stats */}
            <div className="mt-8 pt-8 border-t border-[#E2E8F0] space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">전체 견적서</span>
                <span
                  className="text-[#1E293B]"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  47건
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">수락률</span>
                <span
                  className="text-[#10B981]"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  72%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">평균 견적 금액</span>
                <span
                  className="text-[#1E293B]"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  ₩850,000
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div
          className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <button
            className="bg-[#6366F1] text-white rounded-xl p-6 shadow-lg flex items-center justify-between group"
          >
            <span
              className="text-lg"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              신규 요청 확인하기
            </span>
            <ArrowUpRight className="w-6 h-6 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
          </button>

          <button
            className="bg-[#10B981] text-white rounded-xl p-6 shadow-lg flex items-center justify-between group"
          >
            <span
              className="text-lg"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              내 견적서 관리
            </span>
            <ArrowUpRight className="w-6 h-6 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
          </button>

          <button
            className="bg-[#8B5CF6] text-white rounded-xl p-6 shadow-lg flex items-center justify-between group"
          >
            <span
              className="text-lg"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              정산 내역 보기
            </span>
            <ArrowUpRight className="w-6 h-6 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
}