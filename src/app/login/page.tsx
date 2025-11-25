'use client';

import React, { useState } from 'react';
import LoginSplit from './components/LoginSplit';
import PersonalLogin from './components/PersonalLogin';
import CompanyLogin from './components/CompanyLogin';

type LoginStep = 'select' | 'personal' | 'company';

export default function LoginPage() {
  const [currentStep, setCurrentStep] = useState<LoginStep>('select');

  return (
    <>
      {currentStep === 'select' && (
        <LoginSplit
          onSelectPersonal={() => setCurrentStep('personal')}
          onSelectCompany={() => setCurrentStep('company')}
        />
      )}
      {currentStep === 'personal' && (
        <PersonalLogin onBack={() => setCurrentStep('select')} />
      )}
      {currentStep === 'company' && (
        <CompanyLogin onBack={() => setCurrentStep('select')} />
      )}
    </>
  );
}
