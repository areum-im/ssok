'use client';

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, FileImage, X, ArrowLeft, Check } from 'lucide-react';

interface FloorPlanUploadProps {
  onUploadComplete: (imageUrl: string) => void;
  onBack: () => void;
}

export default function FloorPlanUpload({ onUploadComplete, onBack }: FloorPlanUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(true);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          setUploadedImage(event.target?.result as string);
        };
        reader.readAsDataURL(file);
      }
    }
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          setUploadedImage(event.target?.result as string);
        };
        reader.readAsDataURL(file);
      }
    }
  }, []);

  const handleConfirm = () => {
    if (uploadedImage) {
      onUploadComplete(uploadedImage);
    }
  };

  const handleRemove = () => {
    setUploadedImage(null);
  };

  return (
    <div className="min-h-screen pt-20 bg-[#F8FAFC]">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-6">
          <div className="flex items-center gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onBack}
              className="p-2 hover:bg-[#F8FAFC] rounded-xl transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-[#64748B]" />
            </motion.button>
            <h2 
              className="text-[#1E293B]"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              도면 이미지 업로드
            </h2>
          </div>
        </div>
      </div>

      {/* Upload Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-xl shadow-2xl max-w-3xl w-full overflow-hidden"
            >
              {/* Modal Header */}
              <div className="p-6 border-b border-[#E2E8F0] flex items-center justify-between">
                <h3 
                  className="text-[#1E293B]"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  도면 이미지 업로드
                </h3>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={onBack}
                  className="p-2 hover:bg-[#F8FAFC] rounded-xl transition-colors"
                >
                  <X className="w-5 h-5 text-[#64748B]" />
                </motion.button>
              </div>

              {/* Upload Area */}
              <div className="p-8">
                {!uploadedImage ? (
                  <div
                    onDragEnter={handleDragEnter}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-xl p-12 text-center transition-all ${
                      isDragging
                        ? 'border-[#6366F1] bg-[#6366F1]/5'
                        : 'border-[#E2E8F0] hover:border-[#6366F1]/50'
                    }`}
                  >
                    <motion.div
                      animate={isDragging ? { scale: 1.1 } : { scale: 1 }}
                      className="flex flex-col items-center gap-4"
                    >
                      <div className="w-20 h-20 rounded-xl bg-[#6366F1]/10 flex items-center justify-center">
                        <Upload className="w-10 h-10 text-[#6366F1]" />
                      </div>
                      
                      <div>
                        <h4 
                          className="text-[#1E293B] mb-2"
                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                          파일을 여기에 드래그하거나 클릭하여 선택하세요
                        </h4>
                        <p 
                          className="text-[#64748B]"
                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                          JPG, PNG, PDF 파일 지원 (최대 10MB)
                        </p>
                      </div>

                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        className="hidden"
                        id="file-upload"
                      />
                      <label htmlFor="file-upload">
                        <motion.div
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="px-6 py-3 bg-[#6366F1] text-white rounded-xl cursor-pointer shadow-lg hover:bg-[#5558E3] transition-all"
                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                          파일 선택
                        </motion.div>
                      </label>
                    </motion.div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Preview */}
                    <div className="relative rounded-xl overflow-hidden bg-[#F8FAFC] border-2 border-[#E2E8F0]">
                      <img
                        src={uploadedImage}
                        alt="업로드된 도면"
                        className="w-full h-auto max-h-96 object-contain"
                      />
                      
                      {/* Remove Button */}
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={handleRemove}
                        className="absolute top-4 right-4 p-2 bg-white rounded-xl shadow-lg hover:bg-red-50 transition-colors"
                      >
                        <X className="w-5 h-5 text-red-500" />
                      </motion.button>
                    </div>

                    {/* Success Message */}
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-xl"
                    >
                      <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                        <Check className="w-5 h-5 text-white" />
                      </div>
                      <p 
                        className="text-green-700"
                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      >
                        도면 이미지가 업로드되었습니다
                      </p>
                    </motion.div>

                    {/* Action Buttons */}
                    <div className="flex gap-3">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        className="hidden"
                        id="file-reupload"
                      />
                      <label htmlFor="file-reupload" className="flex-1">
                        <motion.div
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="w-full px-6 py-3 border-2 border-[#E2E8F0] text-[#64748B] rounded-xl cursor-pointer hover:border-[#6366F1] hover:text-[#6366F1] transition-all text-center"
                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                          다른 파일 선택
                        </motion.div>
                      </label>
                      
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleConfirm}
                        className="flex-1 px-6 py-3 bg-[#6366F1] text-white rounded-xl shadow-lg hover:bg-[#5558E3] transition-all"
                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      >
                        이 도면으로 시작하기
                      </motion.button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
