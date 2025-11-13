import React, { useState } from 'react';
import QuoteResults from './pages/QuoteResults';
import QuoteResultsDirectSelect from './pages/QuoteResultsDirectSelect';
import PartnerList from './pages/PartnerList';
import { SSoKButton } from './components/SSoKButton';
import { Users, Target, Building2 } from 'lucide-react';

export default function App() {
  const [mode, setMode] = useState<'reverse_auction' | 'direct_select' | 'partner_list'>('partner_list');

  return (
    <div>
      {/* 데모용 모드 전환 버튼 - 개발 중에만 표시 */}
      {/* <div className="fixed top-4 right-4 z-50 flex gap-2">
        <SSoKButton
          variant={mode === 'partner_list' ? 'primary' : 'ghost'}
          onClick={() => setMode('partner_list')}
          className="shadow-lg"
        >
          <Building2 className="w-4 h-4 mr-1.5" />
          파트너 목록
        </SSoKButton>
        <SSoKButton
          variant={mode === 'reverse_auction' ? 'primary' : 'ghost'}
          onClick={() => setMode('reverse_auction')}
          className="shadow-lg"
        >
          <Users className="w-4 h-4 mr-1.5" />
          역경매
        </SSoKButton>
        <SSoKButton
          variant={mode === 'direct_select' ? 'primary' : 'ghost'}
          onClick={() => setMode('direct_select')}
          className="shadow-lg"
        >
          <Target className="w-4 h-4 mr-1.5" />
          직접 선택
        </SSoKButton>
      </div> */}

      {/* 조건부 렌더링 */}
      {mode === 'partner_list' && <PartnerList />}
      {mode === 'reverse_auction' && <QuoteResults />}
      {mode === 'direct_select' && <QuoteResultsDirectSelect />}
    </div>
  );
}