'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import FloorPlanStart from '../components/floorplan/FloorPlanStart';
import FloorPlanSearch from '../components/floorplan/FloorPlanSearch';
import FloorPlanUpload from '../components/floorplan/FloorPlanUpload';
import FloorPlanEditor from '../components/floorplan/FloorPlanEditor';

type FloorPlanStep = 'start' | 'search' | 'draw' | 'editor' | 'ai-scan';

export default function FloorPlan() {
  const [currentStep, setCurrentStep] = useState<FloorPlanStep>('start');
  const [selectedFloorPlan, setSelectedFloorPlan] = useState<any>(null);
  const [editorMode, setEditorMode] = useState<'draw' | 'search' | 'ai-scan'>('draw');

  const handleSelectOption = (option: 'search' | 'draw' | 'ai-scan') => {
    setCurrentStep(option);
  };

  const handleFloorPlanSelect = (floorPlan: any) => {
    setSelectedFloorPlan(floorPlan);
    setEditorMode('search'); // 도면 검색으로 진입
    setCurrentStep('editor');
  };

  const handleUploadComplete = (uploadedImage: string) => {
    setSelectedFloorPlan({ type: 'upload', image: uploadedImage });
    setEditorMode('ai-scan'); // AI 스캔으로 진입
    setCurrentStep('editor');
  };

  const handleBack = () => {
    setCurrentStep('start');
    setSelectedFloorPlan(null);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Header />
      
      <AnimatePresence mode="wait">
        {currentStep === 'start' && (
          <FloorPlanStart
            key="start"
            onSelectOption={handleSelectOption}
          />
        )}
        
        {currentStep === 'search' && (
          <FloorPlanSearch
            key="search"
            onSelectFloorPlan={handleFloorPlanSelect}
            onBack={handleBack}
          />
        )}
        
        {currentStep === 'ai-scan' && (
          <FloorPlanUpload
            key="ai-scan"
            onUploadComplete={handleUploadComplete}
            onBack={handleBack}
          />
        )}
        
        {currentStep === 'draw' && (
          <FloorPlanEditor
            key="draw"
            floorPlan={null}
            mode="draw"
            onBack={handleBack}
          />
        )}
        
        {currentStep === 'editor' && selectedFloorPlan && (
          <FloorPlanEditor
            key="editor"
            floorPlan={selectedFloorPlan}
            mode={editorMode}
            onBack={handleBack}
          />
        )}
      </AnimatePresence>
      
      {currentStep === 'start' && <Footer />}
    </div>
  );
}