import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  X,
  CheckCircle,
  AlertCircle,
  Image as ImageIcon,
} from 'lucide-react';

interface MoveCompletionModalProps {
  quote: any;
  onClose: () => void;
  onComplete: () => void;
}

/**
 * 이사 완료 모달 컴포넌트
 * 파트너가 이사 완료 처리를 할 때 사용
 * - 완료 사진 업로드
 * - 완료 메시지 입력
 */
export default function MoveCompletionModal({
  quote,
  onClose,
  onComplete
}: MoveCompletionModalProps) {
  const [completionMessage, setCompletionMessage] = useState('');
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    // TODO: 실제 이미지 업로드 구현
    // 현재는 미리보기만 표시
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImages(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveImage = (index: number) => {
    setUploadedImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!completionMessage.trim()) {
      alert('완료 메시지를 입력해주세요.');
      return;
    }
    setIsSubmitting(true);
    try {
      // [백엔드 연동] 이사 완료 API 호출
      const { completeMoveEstimate } = await import('@/app/api/vendorService');

      // estimateId 사용 (견적 요청 ID)
      const estimateId = (quote as any).estimateRequestId || quote.id;
      console.log('[이사 완료] estimateId:', estimateId, 'quote:', quote);

      await completeMoveEstimate(estimateId, {
        completionMessage,
        photoUrls: uploadedImages,
      });

      alert('이사 완료 처리되었습니다!');
      onComplete();
      onClose();
    } catch (error: any) {
      console.error('이사 완료 처리 실패:', error);
      alert(error.message || '이사 완료 처리에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 z-[70] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-[#E2E8F0] p-6 flex items-center justify-between z-10">
          <div>
            <h2
              className="text-[#1E293B] text-2xl mb-1"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              이사 완료 처리
            </h2>
            <p className="text-[#64748B] text-sm">
              고객님께 전달할 완료 사진과 메시지를 작성해주세요
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#F8FAFC] rounded-xl transition-all"
            disabled={isSubmitting}
          >
            <X className="w-6 h-6 text-[#64748B]" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* 이미지 업로드 */}
          <div>
            <label className="block text-[#1E293B] text-sm mb-3" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              완료 사진 업로드
            </label>
            <div className="border-2 border-dashed border-[#E2E8F0] rounded-xl p-6 text-center hover:border-[#6366F1] transition-all">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="hidden"
                id="image-upload"
                disabled={isSubmitting}
              />
              <label htmlFor="image-upload" className="cursor-pointer">
                <ImageIcon className="w-12 h-12 text-[#64748B] mx-auto mb-3" />
                <p className="text-[#1E293B] mb-1" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                  클릭하여 이미지 선택
                </p>
                <p className="text-[#64748B] text-xs">
                  PNG, JPG 파일 (최대 10MB)
                </p>
              </label>
            </div>

            {/* 업로드된 이미지 미리보기 */}
            {uploadedImages.length > 0 && (
              <div className="mt-4 grid grid-cols-3 gap-3">
                {uploadedImages.map((img, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={img}
                      alt={`완료 사진 ${index + 1}`}
                      className="w-full h-24 object-cover rounded-lg border border-[#E2E8F0]"
                    />
                    <button
                      onClick={() => handleRemoveImage(index)}
                      className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      disabled={isSubmitting}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 완료 메시지 */}
          <div>
            <label className="block text-[#1E293B] text-sm mb-3" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
              완료 메시지
            </label>
            <textarea
              value={completionMessage}
              onChange={(e) => setCompletionMessage(e.target.value)}
              placeholder="고객님께 전달할 메시지를 작성해주세요.&#10;예: 이사가 무사히 완료되었습니다. 감사합니다!"
              className="w-full h-32 px-4 py-3 border-2 border-[#E2E8F0] rounded-xl focus:border-[#6366F1] focus:outline-none resize-none"
              disabled={isSubmitting}
            />
          </div>

          {/* 안내 메시지 */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-blue-900 text-sm mb-1" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                  완료 처리 안내
                </p>
                <p className="text-blue-700 text-xs">
                  • 완료 처리 후에는 고객이 잔금을 결제할 수 있습니다<br />
                  • 업로드한 사진은 고객에게 전달됩니다<br />
                  • 완료 메시지는 수정할 수 없으니 신중하게 작성해주세요
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white border-t border-[#E2E8F0] p-6 z-10">
          <div className="flex gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 px-6 py-3 bg-[#F8FAFC] text-[#64748B] rounded-xl border-2 border-[#E2E8F0] hover:bg-white transition-all disabled:opacity-50"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              취소
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="flex-1 px-6 py-3 bg-[#10B981] text-white rounded-xl shadow-lg hover:bg-[#059669] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              <CheckCircle className="w-5 h-5" />
              {isSubmitting ? '처리 중...' : '이사 완료 처리'}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
