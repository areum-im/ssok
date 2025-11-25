import React, { useState } from 'react';
import QuoteResults from './pages/QuoteResults';
import QuoteResultsDirectSelect from './pages/QuoteResultsDirectSelect';
import PartnerList from './pages/PartnerList';
import ReviewPage from './pages/ReviewPage';
import MyPage from './pages/MyPage';
import PartnerMyPage from './pages/PartnerMyPage';
import { SSoKButton } from './components/SSoKButton';
import { Users, Target, Building2 } from 'lucide-react';

export default function App() {
  const [mode, setMode] = useState<'reverse_auction' | 'direct_select' | 'partner_list' | 'review' | 'mypage' | 'partner_mypage'>('partner_mypage');

  return (
    <div>
      {/* 조건부 렌더링 */}
      {mode === 'partner_list' && <PartnerList />}
      {mode === 'reverse_auction' && <QuoteResults />}
      {mode === 'direct_select' && <QuoteResultsDirectSelect />}
      {mode === 'review' && <ReviewPage />}
      {mode === 'mypage' && <MyPage />}
      {mode === 'partner_mypage' && <PartnerMyPage />}
    </div>
  );
}