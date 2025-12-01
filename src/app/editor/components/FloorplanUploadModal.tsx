'use client';

import React, { useState, useRef } from 'react';
import { Upload, Image, X, CheckCircle } from 'lucide-react';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKButton } from '@/components/design-system/SSoKButton';

interface FloorplanUploadModalProps {
  onUploadComplete: () => void;
}

export default function FloorplanUploadModal({ onUploadComplete }: FloorplanUploadModalProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileSelect = (file: File) => {
    // 이미지 파일 검증
    if (!file.type.startsWith('image/')) {
      alert('이미지 파일만 업로드 가능합니다.');
      return;
    }

    setUploadedFile(file);

    // 미리보기 URL 생성
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewUrl(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleRemoveFile = () => {
    setUploadedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleConfirm = () => {
    if (!uploadedFile) {
      alert('파일을 선택해주세요.');
      return;
    }

    // TODO: 실제 파일 업로드 API 호출
    console.log('파일 업로드:', uploadedFile);
    onUploadComplete();
  };

  return (
    <div className="absolute inset-0 flex items-center justify-center z-50 p-4">
      <div className="absolute inset-0 bg-black/30" />

      <SSoKCard className="relative w-full max-w-2xl p-8">
        <h2 className="text-2xl mb-2">도면 이미지 업로드</h2>
        <p className="text-sm text-muted mb-6">
          가지고 계신 도면 이미지를 업로드해주세요
        </p>

        {/* 업로드 영역 */}
        {!uploadedFile ? (
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all ${
              isDragging
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/50 hover:bg-accent/30'
            }`}
          >
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
              <Upload className="w-10 h-10 text-primary" />
            </div>
            <h3 className="text-lg mb-2">
              {isDragging ? '여기에 파일을 놓으세요' : '파일을 드래그 앤 드롭하거나 클릭하세요'}
            </h3>
            <p className="text-sm text-muted">
              JPG, PNG, PDF 형식 지원 (최대 10MB)
            </p>
          </div>
        ) : (
          /* 미리보기 및 파일 정보 */
          <div className="space-y-4">
            <div className="relative rounded-xl border border-border overflow-hidden bg-accent/20">
              {previewUrl && (
                <img
                  src={previewUrl}
                  alt="도면 미리보기"
                  className="w-full h-64 object-contain"
                />
              )}
              <button
                onClick={handleRemoveFile}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-error text-white flex items-center justify-center hover:bg-error/80 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-3 p-4 rounded-xl bg-success/10 border border-success/30">
              <CheckCircle className="w-5 h-5 text-success flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm">{uploadedFile.name}</p>
                <p className="text-xs text-muted mt-1">
                  {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </div>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileInputChange}
          className="hidden"
        />

        {/* 버튼 */}
        <div className="flex gap-3 mt-6">
          <SSoKButton
            variant="ghost"
            className="flex-1"
            onClick={() => window.history.back()}
          >
            취소
          </SSoKButton>
          <SSoKButton
            variant="primary"
            className="flex-1"
            onClick={handleConfirm}
            disabled={!uploadedFile}
          >
            이 도면으로 시작하기
          </SSoKButton>
        </div>
      </SSoKCard>
    </div>
  );
}
