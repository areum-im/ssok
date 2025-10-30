// src/app/result/components/QuoteSubmissionForm.tsx
'use client';

import React, { useState } from 'react';

interface QuoteSubmissionFormProps {
  onSubmitQuote: (amount: number, notes: string) => void;
}

export default function QuoteSubmissionForm({ onSubmitQuote }: QuoteSubmissionFormProps) {
  const [quoteAmount, setQuoteAmount] = useState('');
  const [quoteNotes, setQuoteNotes] = useState('');

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmitQuote(parseFloat(quoteAmount) || 0, quoteNotes);
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // 허용된 숫자 형식(소수점 포함) 또는 빈 문자열만 허용하는 정규식
    if (value === '' || /^[0-9]*\.?[0-9]*$/.test(value)) {
        setQuoteAmount(value);
    }
  };


  return (
    <section className="bg-panel-light dark:bg-panel-dark p-6 rounded-lg border border-border-light dark:border-border-dark">
      <h3 className="text-lg font-semibold leading-6 text-foreground-light dark:text-foreground-dark mb-4">Your Quote</h3>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium leading-6 text-foreground-light dark:text-foreground-dark" htmlFor="quote-amount">Quote Amount</label>
          <div className="relative mt-2 rounded">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <span className="text-muted-light dark:text-muted-dark sm:text-sm">$</span>
            </div>
            <input
              className="block w-full rounded border-0 bg-background-light dark:bg-background-dark py-2.5 pl-7 pr-12 text-foreground-light dark:text-foreground-dark ring-1 ring-inset ring-border-light dark:ring-border-dark placeholder:text-muted-light dark:placeholder:text-muted-dark focus:ring-2 focus:ring-inset focus:ring-primary sm:text-sm sm:leading-6"
              id="quote-amount"
              name="quote-amount"
              placeholder="0.00"
              type="text" // type="text"를 유지하여 사용자가 소수점을 쉽게 입력하게 함
              value={quoteAmount}
              onChange={handleAmountChange}
            />
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
              <span className="text-muted-light dark:text-muted-dark sm:text-sm" id="currency-usd">USD</span>
            </div>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium leading-6 text-foreground-light dark:text-foreground-dark" htmlFor="quote-notes">Notes (Optional)</label>
          <div className="mt-2">
            <textarea
              className="block w-full rounded border-0 bg-background-light dark:bg-background-dark py-1.5 text-foreground-light dark:text-foreground-dark shadow-sm ring-1 ring-inset ring-border-light dark:ring-border-dark placeholder:text-muted-light dark:placeholder:text-muted-dark focus:ring-2 focus:ring-inset focus:ring-primary sm:text-sm sm:leading-6"
              id="quote-notes"
              name="quote-notes"
              placeholder="Add any additional details or conditions for your quote."
              rows={3}
              value={quoteNotes}
              onChange={(e) => setQuoteNotes(e.target.value)}
            ></textarea>
          </div>
        </div>
        <div className="flex justify-end pt-4">
          {/* [백엔드 연동] TODO: 견적 금액과 노트를 백엔드 API에 전송해야 합니다. */}
          {/* 1. 입력된 quoteAmount와 quoteNotes를 백엔드 API (예: POST /api/projects/{projectId}/quote)에 전송합니다. */}
          {/* 2. 성공적으로 전송되면 사용자에게 알림을 표시하고, 견적 목록 페이지 등으로 이동합니다. */}
          {/* 3. 인증이 필요한 API라면, JWT 토큰을 HTTP 헤더에 포함하여 전송해야 합니다. */}
          <button className="inline-flex items-center justify-center rounded bg-primary px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background-light dark:focus:ring-offset-background-dark transition-colors" type="submit">
            Submit Quote
          </button>
        </div>
      </form>
    </section>
  );
}
