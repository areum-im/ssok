// src/app/request/page.tsx
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import PersonalInfoForm from './components/PersonalInfoForm';

export default function RequestPage() {
  return (
    <main className="flex-grow container mx-auto px-6 py-16 flex justify-center items-center">
      <PersonalInfoForm />
    </main>
  );
}