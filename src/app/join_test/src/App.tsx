import React, { useState } from 'react';
import QuoteResults from './pages/QuoteResults';
import QuoteResultsDirectSelect from './pages/QuoteResultsDirectSelect';
import PartnerList from './pages/PartnerList';
import ReviewPage from './pages/ReviewPage';
import MyPage from './pages/MyPage';
import PartnerMyPage from './pages/PartnerMyPage';
import SignUp from './pages/SignUp';
import SignUpSplit from './pages/SignUpSplit';
import PersonalSignUp from './pages/PersonalSignUp';
import CompanySignUp from './pages/CompanySignUp';
import { SSoKButton } from './components/SSoKButton';
import { Users, Target, Building2 } from 'lucide-react';

export default function App() {
  const [mode, setMode] = useState<'reverse_auction' | 'direct_select' | 'partner_list' | 'review' | 'mypage' | 'partner_mypage' | 'signup' | 'signup_split' | 'personal_signup' | 'company_signup'>('signup_split');

  return (
    <div>
      {/* 조건부 렌더링 */}
      {mode === 'partner_list' && <PartnerList />}
      {mode === 'reverse_auction' && <QuoteResults />}
      {mode === 'direct_select' && <QuoteResultsDirectSelect />}
      {mode === 'review' && <ReviewPage />}
      {mode === 'mypage' && <MyPage />}
      {mode === 'partner_mypage' && <PartnerMyPage />}
      {mode === 'signup' && <SignUp />}
      {mode === 'signup_split' && (
        <SignUpSplit 
          onSelectPersonal={() => setMode('personal_signup')}
          onSelectCompany={() => setMode('company_signup')}
        />
      )}
      {mode === 'personal_signup' && <PersonalSignUp onBack={() => setMode('signup_split')} />}
      {mode === 'company_signup' && <CompanySignUp onBack={() => setMode('signup_split')} />}
    </div>
  );
}