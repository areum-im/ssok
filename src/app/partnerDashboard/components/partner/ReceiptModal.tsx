import React, { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, Printer, Check } from 'lucide-react';

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  moveData: {
    id: number;
    customer: string;
    floorPlanName: string;
    location: string;
    completedDate: string;
    amount: string;
  };
}

export default function ReceiptModal({ isOpen, onClose, moveData }: ReceiptModalProps) {
  const receiptRef = useRef<HTMLDivElement>(null);

  // moveData가 null인 경우 렌더링하지 않음
  if (!moveData) {
    return null;
  }

  // 현재 날짜
  const issueDate = new Date().toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).replace(/\. /g, '.').replace(/\.$/, '');

  // 영수증 번호 생성 (예시)
  const receiptNumber = `REC-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(moveData.id).padStart(4, '0')}`;

  // 금액 계산
  const baseAmount = parseInt(moveData.amount.replace(/,/g, ''));
  const additionalServices = Math.floor(baseAmount * 0.1); // 10% 추가 서비스
  const subtotal = baseAmount + additionalServices;
  const vat = Math.floor(subtotal * 0.1); // 10% 부가세
  const totalAmount = subtotal + vat;

  const formatAmount = (amount: number) => {
    return amount.toLocaleString('ko-KR');
  };

  // 출발지, 도착지 분리
  const [from, to] = moveData.location.split(' → ');

  const handlePrint = () => {
    if (receiptRef.current) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>영수증 - ${receiptNumber}</title>
              <style>
                @import url('https://cdn.jsdelivr.net/gh/fonts-archive/GmarketSans/GmarketSans.css');
                
                body {
                  font-family: 'GmarketSans', sans-serif;
                  padding: 40px;
                  color: #1E293B;
                }
                
                .receipt-container {
                  max-width: 800px;
                  margin: 0 auto;
                  background: white;
                  padding: 40px;
                  border: 2px solid #E2E8F0;
                  border-radius: 16px;
                }
                
                h1, h2, h3 {
                  font-family: 'GmarketSans', sans-serif;
                }
                
                .text-primary { color: #1E293B; }
                .text-secondary { color: #64748B; }
                .text-accent { color: #6366F1; }
                
                @media print {
                  body { padding: 0; }
                  .receipt-container { border: none; }
                }
              </style>
            </head>
            <body>
              ${receiptRef.current.innerHTML}
            </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.print();
      }
    }
  };

  const handleDownload = () => {
    // 실제로는 PDF 생성 라이브러리를 사용하지만, 여기서는 간단히 인쇄 다이얼로그 호출
    handlePrint();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-50"
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="relative w-full max-w-3xl bg-white rounded-xl shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-[#E2E8F0]">
                  <h2 
                    className="text-[#1E293B] text-xl"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    영수증
                  </h2>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={onClose}
                    className="p-2 hover:bg-[#F8FAFC] rounded-xl transition-all"
                  >
                    <X className="w-5 h-5 text-[#64748B]" />
                  </motion.button>
                </div>

                {/* Receipt Content */}
                <div className="p-6 max-h-[calc(100vh-300px)] overflow-y-auto">
                  <div ref={receiptRef} className="space-y-6">
                    {/* Receipt Header */}
                    <div className="text-center pb-6 border-b-2 border-[#6366F1]">
                      <h1 
                        className="text-[#6366F1] text-3xl mb-2"
                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      >
                        믿음이사
                      </h1>
                      <p className="text-[#64748B] text-sm">
                        고객님의 행복한 이사를 책임집니다
                      </p>
                    </div>

                    {/* Receipt Info */}
                    <div className="grid grid-cols-2 gap-4 pb-6 border-b border-[#E2E8F0]">
                      <div>
                        <p className="text-[#64748B] text-xs mb-1">영수증 번호</p>
                        <p 
                          className="text-[#1E293B] text-sm"
                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                          {receiptNumber}
                        </p>
                      </div>
                      <div>
                        <p className="text-[#64748B] text-xs mb-1">발행일</p>
                        <p 
                          className="text-[#1E293B] text-sm"
                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                          {issueDate}
                        </p>
                      </div>
                    </div>

                    {/* Company Info */}
                    <div className="pb-6 border-b border-[#E2E8F0]">
                      <h3 
                        className="text-[#1E293B] text-sm mb-3"
                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      >
                        업체 정보
                      </h3>
                      <div className="space-y-2 bg-[#F8FAFC] p-4 rounded-xl">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <p className="text-[#64748B] text-xs mb-0.5">업체명</p>
                            <p className="text-[#1E293B] text-sm">믿음이사</p>
                          </div>
                          <div>
                            <p className="text-[#64748B] text-xs mb-0.5">사업자등록번호</p>
                            <p className="text-[#1E293B] text-sm">123-45-67890</p>
                          </div>
                          <div>
                            <p className="text-[#64748B] text-xs mb-0.5">연락처</p>
                            <p className="text-[#1E293B] text-sm">02-1234-5678</p>
                          </div>
                          <div>
                            <p className="text-[#64748B] text-xs mb-0.5">대표자</p>
                            <p className="text-[#1E293B] text-sm">김대표</p>
                          </div>
                        </div>
                        <div>
                          <p className="text-[#64748B] text-xs mb-0.5">주소</p>
                          <p className="text-[#1E293B] text-sm">서울시 강남구 테헤란로 123, 4층</p>
                        </div>
                      </div>
                    </div>

                    {/* Customer Info */}
                    <div className="pb-6 border-b border-[#E2E8F0]">
                      <h3 
                        className="text-[#1E293B] text-sm mb-3"
                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      >
                        고객 정보
                      </h3>
                      <div className="space-y-2 bg-[#F8FAFC] p-4 rounded-xl">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <p className="text-[#64748B] text-xs mb-0.5">고객명</p>
                            <p className="text-[#1E293B] text-sm">{moveData.customer} 고객님</p>
                          </div>
                          <div>
                            <p className="text-[#64748B] text-xs mb-0.5">도면명</p>
                            <p className="text-[#1E293B] text-sm">{moveData.floorPlanName}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Moving Details */}
                    <div className="pb-6 border-b border-[#E2E8F0]">
                      <h3 
                        className="text-[#1E293B] text-sm mb-3"
                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      >
                        이사 내역
                      </h3>
                      <div className="space-y-2 bg-[#F8FAFC] p-4 rounded-xl">
                        <div>
                          <p className="text-[#64748B] text-xs mb-0.5">출발지</p>
                          <p className="text-[#1E293B] text-sm">{from}</p>
                        </div>
                        <div>
                          <p className="text-[#64748B] text-xs mb-0.5">도착지</p>
                          <p className="text-[#1E293B] text-sm">{to}</p>
                        </div>
                        <div>
                          <p className="text-[#64748B] text-xs mb-0.5">이사 완료일</p>
                          <p className="text-[#1E293B] text-sm">{moveData.completedDate}</p>
                        </div>
                      </div>
                    </div>

                    {/* Payment Details */}
                    <div className="pb-6 border-b border-[#E2E8F0]">
                      <h3 
                        className="text-[#1E293B] text-sm mb-3"
                        style={{ fontFamily: 'GmarketSans, sans-serif' }}
                      >
                        결제 내역
                      </h3>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between py-2">
                          <span className="text-[#64748B] text-sm">기본 이사 비용</span>
                          <span 
                            className="text-[#1E293B] text-sm"
                            style={{ fontFamily: 'GmarketSans, sans-serif' }}
                          >
                            ₩{formatAmount(baseAmount)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between py-2">
                          <span className="text-[#64748B] text-sm">추가 서비스 (포장, 청소)</span>
                          <span 
                            className="text-[#1E293B] text-sm"
                            style={{ fontFamily: 'GmarketSans, sans-serif' }}
                          >
                            ₩{formatAmount(additionalServices)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between py-2 border-t border-[#E2E8F0]">
                          <span className="text-[#64748B] text-sm">소계</span>
                          <span 
                            className="text-[#1E293B] text-sm"
                            style={{ fontFamily: 'GmarketSans, sans-serif' }}
                          >
                            ₩{formatAmount(subtotal)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between py-2">
                          <span className="text-[#64748B] text-sm">부가세 (10%)</span>
                          <span 
                            className="text-[#1E293B] text-sm"
                            style={{ fontFamily: 'GmarketSans, sans-serif' }}
                          >
                            ₩{formatAmount(vat)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Total Amount */}
                    <div className="bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] p-6 rounded-xl">
                      <div className="flex flex-col items-center justify-center text-center">
                        <p className="text-white/80 text-sm mb-1">총 결제 금액</p>
                        <p 
                          className="text-white text-3xl"
                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                          ₩{formatAmount(totalAmount)}
                        </p>
                      </div>
                    </div>

                    {/* Footer Note */}
                    <div className="text-center pt-4">
                      <p className="text-[#64748B] text-xs leading-relaxed">
                        본 영수증은 전자 문서로 발행되었으며, 세금 계산서 발행을 원하시는 경우<br />
                        업체로 연락 주시기 바랍니다.
                      </p>
                      <p className="text-[#64748B] text-xs mt-2">
                        믿음이사를 이용해 주셔서 감사합니다.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="flex gap-3 p-6 border-t border-[#E2E8F0]">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handlePrint}
                    className="flex-1 px-6 py-3 bg-white text-[#6366F1] border-2 border-[#6366F1] rounded-xl hover:bg-[#6366F1]/5 transition-all flex items-center justify-center gap-2"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    <Printer className="w-4 h-4" />
                    <span>인쇄</span>
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleDownload}
                    className="flex-1 px-6 py-3 bg-[#6366F1] text-white rounded-xl hover:bg-[#5558E3] transition-all flex items-center justify-center gap-2 shadow-lg"
                    style={{ fontFamily: 'GmarketSans, sans-serif' }}
                  >
                    <Download className="w-4 h-4" />
                    <span>다운로드</span>
                  </motion.button>
                </div>
              </motion.div>
            </div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}