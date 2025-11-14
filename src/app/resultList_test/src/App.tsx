import React, { useState } from 'react';
import QuoteResults from './pages/QuoteResults';
import QuoteResultsDirectSelect from './pages/QuoteResultsDirectSelect';
import { SSoKButton } from './components/SSoKButton';
import { Users, Target } from 'lucide-react';

export default function App() {
  const [mode, setMode] = useState<'reverse_auction' | 'direct_select'>('reverse_auction');

  return (
    <div>
      {/* 데모용 모드 전환 버튼 */}
      <div className="fixed top-4 right-4 z-50 flex gap-2">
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
      </div>

      {/* 조건부 렌더링 */}
      {mode === 'reverse_auction' ? <QuoteResults /> : <QuoteResultsDirectSelect />}
    </div>
  );
}