'use client';

import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Upload, Image as ImageIcon, AlertCircle, Check } from 'lucide-react';
import EditorModal from '@/app/editor/components/common/EditorModal';
import EditorButton from '@/app/editor/components/common/EditorButton';
import EditorText from '@/app/editor/components/common/EditorText';
import { EDITOR_COLORS } from '@/app/editor/constants/editorTheme';

interface PanoramaUploadModalProps {
  show: boolean;
  onClose: () => void;
  onNext: (file: File) => void;
}

export default function PanoramaUploadModal({ show, onClose, onNext }: PanoramaUploadModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 파일 유효성 검사
  const validateFile = (file: File): boolean => {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    const maxSize = 10 * 1024 * 1024; // 10MB

    if (!validTypes.includes(file.type)) {
      setError('JPG, JPEG, PNG 파일만 업로드 가능합니다.');
      return false;
    }

    if (file.size > maxSize) {
      setError('파일 크기는 10MB 이하여야 합니다.');
      return false;
    }

    setError(null);
    return true;
  };

  // 파일 선택 핸들러
  const handleFileSelect = useCallback((file: File) => {
    if (validateFile(file)) {
      setSelectedFile(file);

      // 미리보기 생성
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewUrl(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  // 드래그 앤 드롭 핸들러
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  }, [handleFileSelect]);

  // 파일 input 변경 핸들러
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  // 다음 버튼 클릭
  const handleNext = () => {
    if (selectedFile) {
      onNext(selectedFile);
    }
  };

  // 모달 닫을 때 리셋
  const handleClose = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setError(null);
    onClose();
  };

  if (!show) return null;

  return (
    <EditorModal
      show={show}
      onClose={handleClose}
      size="md"
      headerGradient={true}
      headerIcon={
        <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
          <ImageIcon className="w-6 h-6" />
        </div>
      }
      title="AI 파노라마로 도면 생성"
      subtitle="360도 파노라마 사진을 업로드해주세요"
      footer={
        <div className="flex items-center justify-end gap-3">
          <EditorButton variant="ghost" onClick={handleClose}>
            취소
          </EditorButton>
          <EditorButton
            variant="primary"
            onClick={handleNext}
            disabled={!selectedFile}
          >
            다음
          </EditorButton>
        </div>
      }
    >
      <div className="space-y-6">
        {/* 드래그 앤 드롭 영역 */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`
            relative border-2 border-dashed rounded-xl p-8 transition-all
            ${isDragging
              ? 'border-[#6366F1] bg-[#6366F1]/5'
              : 'border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#6366F1]/50'
            }
            ${selectedFile ? 'border-green-500 bg-green-50' : ''}
          `}
        >
          {previewUrl ? (
            // 미리보기
            <div className="space-y-4">
              <div className="relative rounded-lg overflow-hidden">
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="w-full h-48 object-cover"
                />
                <div className="absolute top-2 right-2 bg-green-500 text-white px-3 py-1 rounded-full text-sm flex items-center gap-1">
                  <Check className="w-4 h-4" />
                  업로드 완료
                </div>
              </div>
              <div className="flex items-center justify-between text-sm">
                <EditorText variant="caption" color="secondary">
                  {selectedFile?.name}
                </EditorText>
                <EditorButton
                  variant="ghost"
                  size="small"
                  onClick={() => {
                    setSelectedFile(null);
                    setPreviewUrl(null);
                  }}
                  className="text-red-500 hover:text-red-600"
                >
                  제거
                </EditorButton>
              </div>
            </div>
          ) : (
            // 업로드 영역
            <div className="text-center">
              <div className={`inline-flex p-4 bg-[${EDITOR_COLORS.brand.primary}]/10 rounded-full mb-4`}>
                <Upload className={`w-8 h-8 text-[${EDITOR_COLORS.brand.primary}]`} />
              </div>

              <EditorText variant="h3" color="primary" className="mb-2">
                파일을 드래그하거나 클릭하여 선택
              </EditorText>

              <EditorText variant="caption" color="secondary" className="mb-4">
                JPG, JPEG, PNG (최대 10MB)
              </EditorText>

              <label className="inline-block">
                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png"
                  onChange={handleInputChange}
                  className="hidden"
                />
                <span className={`inline-flex items-center gap-2 px-6 py-3 bg-[${EDITOR_COLORS.brand.primary}] text-white rounded-lg hover:bg-[${EDITOR_COLORS.brand.primaryHover}] transition-colors cursor-pointer font-medium`}>
                  <Upload className="w-4 h-4" />
                  파일 선택하기
                </span>
              </label>
            </div>
          )}
        </div>

        {/* 에러 메시지 */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg"
          >
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-red-800 font-medium">업로드 실패</p>
              <p className="text-xs text-red-600 mt-1">{error}</p>
            </div>
          </motion.div>
        )}

        {/* 안내 사항 */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-800 font-medium mb-2">💡 파노라마 사진 촬영 팁</p>
          <ul className="text-xs text-blue-700 space-y-1">
            <li>• 360도 카메라 앱으로 방 전체를 촬영하세요</li>
            <li>• 조명이 충분한 환경에서 촬영하면 더 정확합니다</li>
            <li>• 방 중앙에서 촬영하면 최적의 결과를 얻을 수 있습니다</li>
          </ul>
        </div>
      </div>
    </EditorModal>
  );
}
