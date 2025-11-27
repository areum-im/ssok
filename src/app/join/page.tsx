'use client';

import React, { useState } from 'react';
import SignUpSplit from './components/SignUpSplit';
import PersonalSignUp from './components/PersonalSignUp';
import CompanySignUp from './components/CompanySignUp';

type SignUpStep = 'select' | 'personal' | 'company';

export default function JoinPage() {
  const [currentStep, setCurrentStep] = useState<SignUpStep>('select');

  const handleSelectPersonal = () => {
    setCurrentStep('personal');
  };

  const handleSelectCompany = () => {
    setCurrentStep('company');
  };

  const handleBack = () => {
    setCurrentStep('select');
  };

  return (
    <>
      {currentStep === 'select' && (
        <SignUpSplit
          onSelectPersonal={handleSelectPersonal}
          onSelectCompany={handleSelectCompany}
        />
      )}
      {currentStep === 'personal' && <PersonalSignUp onBack={handleBack} />}
      {currentStep === 'company' && <CompanySignUp onBack={handleBack} />}
    </>
  );
}
