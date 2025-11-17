// src/app/review/components/RegionFilterModal.tsx
import React, { useState } from 'react';
import { X, Search, MapPin, Globe, Building2, Mountain, Waves } from 'lucide-react';

interface RegionFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (region: string | null) => void;
}

const regionData: Record<string, string[]> = {
    '전체': [],
    '서울': ['전체', '강남구', '강동구', '강북구', '강서구', '관악구', '광진구', '구로구', '금천구', '노원구', '도봉구', '동대문구', '동작구', '마포구', '서대문구', '서초구', '성동구', '성북구', '송파구', '양천구', '영등포구', '용산구', '은평구', '종로구', '중구', '중랑구'],
    '경기': ['전체', '수원시', '성남시', '고양시', '용인시', '부천시', '안산시', '안양시', '남양주시', '화성시', '평택시', '의정부시', '시흥시', '파주시', '광명시', '김포시', '군포시', '이천시', '양주시', '오산시', '구리시', '안성시', '포천시', '의왕시', '하남시', '여주시', '동두천시', '과천시', '가평군', '양평군', '연천군'],
    '인천': ['전체', '중구', '동구', '미추홀구', '연수구', '남동구', '부평구', '계양구', '서구', '강화군', '옹진군'],
    '부산': ['전체', '중구', '서구', '동구', '영도구', '부산진구', '동래구', '남구', '북구', '해운대구', '사하구', '금정구', '강서구', '연제구', '수영구', '사상구', '기장군'],
    '대구': ['전체', '중구', '동구', '서구', '남구', '북구', '수성구', '달서구', '달성군'],
    '광주': ['전체', '동구', '서구', '남구', '북구', '광산구'],
    '대전': ['전체', '동구', '중구', '서구', '유성구', '대덕구'],
    '울산': ['전체', '중구', '남구', '동구', '북구', '울주군'],
    '세종': ['전체'],
    '강원': ['전체', '춘천시', '원주시', '강릉시', '동해시', '태백시', '속초시', '삼척시', '홍천군', '횡성군', '영월군', '평창군', '정선군', '철원군', '화천군', '양구군', '인제군', '고성군', '양양군'],
    '충북': ['전체', '청주시', '충주시', '제천시', '보은군', '옥천군', '영동군', '증평군', '진천군', '괴산군', '음성군', '단양군'],
    '충남': ['전체', '천안시', '공주시', '보령시', '아산시', '서산시', '논산시', '계룡시', '당진시', '금산군', '부여군', '서천군', '청양군', '홍성군', '예산군', '태안군'],
    '전북': ['전체', '전주시', '군산시', '익산시', '정읍시', '남원시', '김제시', '완주군', '진안군', '무주군', '장수군', '임실군', '순창군', '고창군', '부안군'],
    '전남': ['전체', '목포시', '여수시', '순천시', '나주시', '광양시', '담양군', '곡성군', '구례군', '고흥군', '보성군', '화순군', '장흥군', '강진군', '해남군', '영암군', '무안군', '함평군', '영광군', '장성군', '완도군', '진도군', '신안군'],
    '경북': ['전체', '포항시', '경주시', '김천시', '안동시', '구미시', '영주시', '영천시', '상주시', '문경시', '경산시', '군위군', '의성군', '청송군', '영양군', '영덕군', '청도군', '고령군', '성주군', '칠곡군', '예천군', '봉화군', '울진군', '울릉군'],
    '경남': ['전체', '창원시', '진주시', '통영시', '사천시', '김해시', '밀양시', '거제시', '양산시', '의령군', '함안군', '창녕군', '고성군', '남해군', '하동군', '산청군', '함양군', '거창군', '합천군'],
    '제주': ['전체', '제주시', '서귀포시']
};

export function RegionFilterModal({ isOpen, onClose, onApply }: RegionFilterModalProps) {
  const [tempSelectedCity, setTempSelectedCity] = useState<string>('전체');
  const [tempSelectedDistrict, setTempSelectedDistrict] = useState<string | null>(null);
  const [regionSearchQuery, setRegionSearchQuery] = useState('');

  const handleApply = () => {
    if (tempSelectedCity === '전체') {
      onApply(null);
    } else {
      const region = tempSelectedDistrict && tempSelectedDistrict !== '전체'
        ? `${tempSelectedCity} ${tempSelectedDistrict}`
        : tempSelectedCity;
      onApply(region);
    }
    onClose();
  };

  const handleReset = () => {
    setTempSelectedCity('전체');
    setTempSelectedDistrict(null);
    onApply(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      <div 
        className="fixed inset-0 bg-foreground/40 z-40" 
        onClick={onClose}
      />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div 
          className="w-full max-w-md bg-card rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[500px] pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-5 py-4 border-b border-border/30 flex items-center justify-between">
            <h4 className="text-foreground">지역</h4>
            <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-accent flex items-center justify-center transition-colors">
              <X className="w-5 h-5 text-muted" />
            </button>
          </div>
          <div className="px-5 py-3 border-b border-border/30">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
              <input
                type="text"
                placeholder="지역 검색"
                value={regionSearchQuery}
                onChange={(e) => setRegionSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-accent border border-border/30 rounded-lg text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary transition-all"
              />
            </div>
          </div>
          <div className="flex-1 overflow-hidden flex">
            <div className="w-1/3 border-r border-border/30 overflow-y-auto">
              {Object.keys(regionData).map((city) => {
                let icon = <MapPin className="w-4 h-4" />;
                if (city === '전체') icon = <Globe className="w-4 h-4" />;
                else if (city === '서울') icon = <Building2 className="w-4 h-4" />;
                else if (city === '경기') icon = <Mountain className="w-4 h-4" />;
                else if (city === '인천') icon = <Waves className="w-4 h-4" />;
                
                return (
                  <button
                    key={city}
                    onClick={() => setTempSelectedCity(city)}
                    className={`w-full px-3 py-2.5 text-left transition-colors flex items-center gap-2 ${
                      tempSelectedCity === city ? 'bg-primary/10 text-primary' : 'text-foreground hover:bg-accent'
                    }`}
                  >
                    {icon}
                    <span className="text-xs">{city}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex-1 overflow-y-auto">
              {regionData[tempSelectedCity].length === 0 ? (
                <div className="p-4 text-center text-muted text-xs">
                  전체 지역이 선택됩니다
                </div>
              ) : (
                regionData[tempSelectedCity].map((district) => (
                  <button
                    key={district}
                    onClick={() => setTempSelectedDistrict(district)}
                    className={`w-full px-4 py-2.5 text-left text-xs transition-colors ${
                      tempSelectedDistrict === district ? 'bg-primary text-white' : 'text-foreground hover:bg-accent'
                    }`}
                  >
                    {district}
                  </button>
                ))
              )}
            </div>
          </div>
          <div className="px-5 py-4 border-t border-border/30 flex gap-2">
            <button
              onClick={handleReset}
              className="flex-1 px-4 py-2.5 rounded-xl border border-border/30 text-sm text-foreground hover:bg-accent transition-colors"
            >
              초기화
            </button>
            <button
              onClick={handleApply}
              className="flex-1 px-4 py-2.5 rounded-xl bg-primary text-white hover:bg-primary/90 transition-colors text-sm"
            >
              적용
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
