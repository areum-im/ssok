/// 파트너 페이지 관련 상수
/// 웹: src/app/partners/constants/partnerConstants.ts

// 지역 목록
const List<String> regions = [
  '전체',
  '서울',
  '경기',
  '인천',
  '부산',
  '대구',
  '광주',
  '대전',
  '울산',
  '세종',
  '강원',
  '충북',
  '충남',
  '전북',
  '전남',
  '경북',
  '경남',
  '제주'
];

// 서비스 종류 목록 (주거 형태)
const List<String> serviceTypes = [
  '전체',
  '원룸',
  '투룸',
  '쓰리룸',
  '아파트',
  '오피스텔',
  '빌라'
];

// 서비스 종류 데이터
class ServiceData {
  final String emoji;
  final String description;

  const ServiceData({required this.emoji, required this.description});
}

const Map<String, ServiceData> serviceData = {
  '전체': ServiceData(emoji: '🏘️', description: '모든 주거 형태'),
  '원룸': ServiceData(emoji: '🏠', description: '원룸'),
  '투룸': ServiceData(emoji: '🏡', description: '투룸'),
  '쓰리룸': ServiceData(emoji: '🏘️', description: '쓰리룸'),
  '아파트': ServiceData(emoji: '🏢', description: '아파트'),
  '오피스텔': ServiceData(emoji: '🏬', description: '오피스텔'),
  '빌라': ServiceData(emoji: '🏚️', description: '빌라'),
};

// 지역 데이터
class RegionData {
  final String emoji;
  final List<String> subRegions;

  const RegionData({required this.emoji, required this.subRegions});
}

const Map<String, RegionData> regionData = {
  '서울': RegionData(
    emoji: '🏙️',
    subRegions: [
      '강남구',
      '서초구',
      '송파구',
      '강동구',
      '강서구',
      '양천구',
      '구로구',
      '영등포구',
      '마포구',
      '용산구',
      '성동구',
      '광진구',
      '동대문구',
      '중랑구',
      '성북구',
      '강북구',
      '도봉구',
      '노원구',
      '은평구',
      '서대문구',
      '종로구',
      '중구',
      '동작구',
      '관악구',
      '금천구'
    ],
  ),
  '경기': RegionData(
    emoji: '🏘️',
    subRegions: [
      '수원시',
      '성남시',
      '용인시',
      '안양시',
      '부천시',
      '광명시',
      '평택시',
      '과천시',
      '고양시',
      '남양주시',
      '오산시',
      '시흥시',
      '군포시',
      '의왕시',
      '하남시',
      '이천시',
      '안성시',
      '김포시',
      '화성시',
      '광주시',
      '여주시',
      '양평군',
      '파주시',
      '의정부시',
      '동두천시',
      '구리시',
      '포천시',
      '연천군',
      '가평군',
      '양주시'
    ],
  ),
  '인천': RegionData(
    emoji: '🌊',
    subRegions: [
      '중구',
      '동구',
      '미추홀구',
      '연수구',
      '남동구',
      '부평구',
      '계양구',
      '서구',
      '강화군',
      '옹진군'
    ],
  ),
  '부산': RegionData(
    emoji: '🏖️',
    subRegions: [
      '중구',
      '서구',
      '동구',
      '영도구',
      '부산진구',
      '동래구',
      '남구',
      '북구',
      '해운대구',
      '사하구',
      '금정구',
      '강서구',
      '연제구',
      '수영구',
      '사상구',
      '기장군'
    ],
  ),
  '대구': RegionData(
    emoji: '🌆',
    subRegions: ['중구', '동구', '서구', '남구', '북구', '수성구', '달서구', '달성군'],
  ),
  '광주': RegionData(
    emoji: '🏙️',
    subRegions: ['동구', '서구', '남구', '북구', '광산구'],
  ),
  '대전': RegionData(
    emoji: '🏢',
    subRegions: ['동구', '중구', '서구', '유성구', '대덕구'],
  ),
  '울산': RegionData(
    emoji: '🏭',
    subRegions: ['중구', '남구', '동구', '북구', '울주군'],
  ),
  '세종': RegionData(
    emoji: '🏛️',
    subRegions: ['세종시'],
  ),
  '강원': RegionData(
    emoji: '⛰️',
    subRegions: [
      '춘천시',
      '원주시',
      '강릉시',
      '동해시',
      '태백시',
      '속초시',
      '삼척시',
      '홍천군',
      '횡성군',
      '영월군',
      '평창군',
      '정선군',
      '철원군',
      '화천군',
      '양구군',
      '인제군',
      '고성군',
      '양양군'
    ],
  ),
  '충북': RegionData(
    emoji: '🏔️',
    subRegions: [
      '청주시',
      '충주시',
      '제천시',
      '보은군',
      '옥천군',
      '영동군',
      '증평군',
      '진천군',
      '괴산군',
      '음성군',
      '단양군'
    ],
  ),
  '충남': RegionData(
    emoji: '🌾',
    subRegions: [
      '천안시',
      '공주시',
      '보령시',
      '아산시',
      '서산시',
      '논산시',
      '계룡시',
      '당진시',
      '금산군',
      '부여군',
      '서천군',
      '청양군',
      '홍성군',
      '예산군',
      '태안군'
    ],
  ),
  '전북': RegionData(
    emoji: '🌱',
    subRegions: [
      '전주시',
      '군산시',
      '익산시',
      '정읍시',
      '남원시',
      '김제시',
      '완주군',
      '진안군',
      '무주군',
      '장수군',
      '임실군',
      '순창군',
      '고창군',
      '부안군'
    ],
  ),
  '전남': RegionData(
    emoji: '🌿',
    subRegions: [
      '목포시',
      '여수시',
      '순천시',
      '나주시',
      '광양시',
      '담양군',
      '곡성군',
      '구례군',
      '고흥군',
      '보성군',
      '화순군',
      '장흥군',
      '강진군',
      '해남군',
      '영암군',
      '무안군',
      '함평군',
      '영광군',
      '장성군',
      '완도군',
      '진도군',
      '신안군'
    ],
  ),
  '경북': RegionData(
    emoji: '🏞️',
    subRegions: [
      '포항시',
      '경주시',
      '김천시',
      '안동시',
      '구미시',
      '영주시',
      '영천시',
      '상주시',
      '문경시',
      '경산시',
      '군위군',
      '의성군',
      '청송군',
      '영양군',
      '영덕군',
      '청도군',
      '고령군',
      '성주군',
      '칠곡군',
      '예천군',
      '봉화군',
      '울진군',
      '울릉군'
    ],
  ),
  '경남': RegionData(
    emoji: '🌄',
    subRegions: [
      '창원시',
      '진주시',
      '통영시',
      '사천시',
      '김해시',
      '밀양시',
      '거제시',
      '양산시',
      '의령군',
      '함안군',
      '창녕군',
      '고성군',
      '남해군',
      '하동군',
      '산청군',
      '함양군',
      '거창군',
      '합천군'
    ],
  ),
  '제주': RegionData(
    emoji: '🏝️',
    subRegions: ['제주시', '서귀포시'],
  ),
};
