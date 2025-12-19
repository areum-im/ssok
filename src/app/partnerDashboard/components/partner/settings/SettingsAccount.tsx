'use client';

import React, { useState } from 'react';
import {
  FileText,
  Download,
  Upload,
  AlertTriangle,
  UserX,
  HelpCircle
} from 'lucide-react';
import { motion } from 'framer-motion';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { SSoKBadge } from '@/components/design-system/SSoKBadge';

interface AccountSettings {
  autoResponse: boolean;
  autoResponseMessage: string;
  businessHoursStart: string;
  businessHoursEnd: string;
  weekendHoursStart: string;
  weekendHoursEnd: string;
  closedDays: string[];
}

interface Document {
  name: string;
  uploadDate: string;
  status: string;
}

interface PartnerData {
  businessNumber: string;
  ownerName: string;
  detailedEmail: string;
  detailedAddress: string;
  documents: Document[];
}

interface SettingsAccountProps {
  accountSettings: AccountSettings;
  setAccountSettings: React.Dispatch<React.SetStateAction<AccountSettings>>;
  partnerData: PartnerData;
  isUploadModalOpen: boolean;
  setIsUploadModalOpen: (value: boolean) => void;
  selectedDocumentType: string;
  setSelectedDocumentType: (value: string) => void;
  isDragging: boolean;
  setIsDragging: (value: boolean) => void;
  selectedFile: File | null;
  setSelectedFile: (file: File | null) => void;
  handleDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
  handleDragLeave: (e: React.DragEvent<HTMLDivElement>) => void;
  handleDrop: (e: React.DragEvent<HTMLDivElement>) => void;
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleUploadSubmit: () => void;
  documentTypes: { value: string; label: string }[];
}

export function SettingsAccount({
  accountSettings,
  setAccountSettings,
  partnerData,
  isUploadModalOpen,
  setIsUploadModalOpen,
  selectedDocumentType,
  setSelectedDocumentType,
  isDragging,
  selectedFile,
  setSelectedFile,
  handleDragOver,
  handleDragLeave,
  handleDrop,
  handleFileChange,
  handleUploadSubmit,
  documentTypes
}: SettingsAccountProps) {
  return (
    <>
      <div className="space-y-4">
        <SSoKCard>
          <div className="flex items-center justify-between mb-3">
            <h2
              className="text-[#1E293B] text-xl"
              style={{ fontFamily: 'GmarketSans, sans-serif' }}
            >
              자동 응답 메시지
            </h2>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={accountSettings.autoResponse}
                onChange={(e) => setAccountSettings(prev => ({ ...prev, autoResponse: e.target.checked }))}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-[#E2E8F0] peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#6366F1]/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#6366F1]"></div>
            </label>
          </div>
          <textarea
            value={accountSettings.autoResponseMessage}
            onChange={(e) => setAccountSettings(prev => ({ ...prev, autoResponseMessage: e.target.value }))}
            disabled={!accountSettings.autoResponse}
            rows={3}
            placeholder="견적 요청 후 빠른 시일 내에 답변드리겠습니다"
            className="w-full px-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/50 focus:border-[#6366F1] transition-all disabled:opacity-50 disabled:cursor-not-allowed resize-none"
          />
        </SSoKCard>

        {/* 사업자 정보 & 인증서류 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 사업자 정보 (비공개) */}
          <SSoKCard>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2
                  className="text-[#1E293B] text-xl mb-1"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  사업자 정보
                </h2>
                <p className="text-[#64748B] text-sm">
                  관리 목적으로만 사용되며, 개인 사용자에게 공개되지 않습니다
                </p>
              </div>
              <SSoKBadge variant="default">비공개</SSoKBadge>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-[#64748B] text-sm mb-1.5">
                  사업자등록번호
                </label>
                <input
                  type="text"
                  value={partnerData.businessNumber}
                  readOnly
                  className="w-full px-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#1E293B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[#64748B] text-sm mb-1.5">
                  대표자명
                </label>
                <input
                  type="text"
                  value={partnerData.ownerName}
                  readOnly
                  className="w-full px-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#1E293B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[#64748B] text-sm mb-1.5">
                  상세 이메일 주소
                </label>
                <input
                  type="email"
                  defaultValue={partnerData.detailedEmail}
                  className="w-full px-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/50 focus:border-[#6366F1] transition-all"
                />
              </div>
              <div>
                <label className="block text-[#64748B] text-sm mb-1.5">
                  사업장 상세 주소
                </label>
                <input
                  type="text"
                  defaultValue={partnerData.detailedAddress}
                  className="w-full px-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/50 focus:border-[#6366F1] transition-all"
                />
              </div>
            </div>
          </SSoKCard>

          {/* 증빙 서류 관리 (비공개) */}
          <SSoKCard>
            <div className="flex items-start justify-between mb-5">
              <div className="flex-1 pr-4">
                <h2
                  className="text-[#1E293B] text-xl mb-1.5"
                  style={{ fontFamily: 'GmarketSans, sans-serif' }}
                >
                  증빙 서류 관리
                </h2>
                <p className="text-[#64748B] text-sm leading-relaxed">
                  관리자 확인용 서류 원본을 관리합니다 (고객에게 비공개)
                </p>
              </div>
              <SSoKButton
                variant="primary"
                onClick={() => setIsUploadModalOpen(true)}
                className="flex-shrink-0"
              >
                <Upload className="w-4 h-4 mr-1.5" />
                업로드
              </SSoKButton>
            </div>
            <div className="space-y-2">
              {partnerData.documents.map((doc, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2.5 p-4 bg-[#F8FAFC] rounded-xl"
                >
                  <div className="p-1.5 bg-white rounded-lg">
                    <FileText className="w-4 h-4 text-[#6366F1]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p
                      className="text-[#1E293B] mb-0.5"
                      style={{ fontFamily: 'GmarketSans, sans-serif' }}
                    >
                      {doc.name}
                    </p>
                    <p className="text-[#64748B] text-sm">
                      업로드: {doc.uploadDate}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <SSoKBadge variant="success">{doc.status}</SSoKBadge>
                    <button className="p-1.5 hover:bg-white rounded-lg transition-colors">
                      <Download className="w-4 h-4 text-[#64748B]" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </SSoKCard>
        </div>

        {/* 회원 탈퇴 */}
        <SSoKCard>
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-red-50 rounded-xl">
              <AlertTriangle className="w-5 h-5 text-red-500" />
            </div>
            <div className="flex-1">
              <h2
                className="text-[#1E293B] text-xl mb-1"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                회원 탈퇴
              </h2>
              <p className="text-[#64748B] text-sm mb-3 leading-relaxed">
                회원 탈퇴 시 모든 데이터가 삭제되며 복구할 수 없습니다.
                진행 중인 견적이 있는 경우 탈퇴가 제한될 수 있습니다.
              </p>
              <SSoKButton variant="ghost" className="text-red-500 hover:bg-red-50">
                <UserX className="w-4 h-4 mr-2" />
                회원 탈퇴 신청
              </SSoKButton>
            </div>
          </div>
        </SSoKCard>
      </div>

      {/* 서류 업로드 모달 */}
      {isUploadModalOpen && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setIsUploadModalOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
            className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-[#E2E8F0]">
              <h2
                className="text-[#1E293B] text-2xl"
                style={{ fontFamily: 'GmarketSans, sans-serif' }}
              >
                인증서류 업로드
              </h2>
              <p className="text-[#64748B] text-sm mt-1">
                새로운 인증서류를 업로드하거나 기존 서류를 갱신하세요
              </p>
            </div>

            <div className="p-6 space-y-5">
              {/* 서류 종류 선택 */}
              <div>
                <label className="block text-[#1E293B] mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                  서류 종류 선택 *
                </label>
                <select
                  value={selectedDocumentType}
                  onChange={(e) => setSelectedDocumentType(e.target.value)}
                  className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/50 focus:border-[#6366F1] transition-all"
                >
                  <option value="">서류를 선택해주세요</option>
                  {documentTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* 파일 업로드 영역 */}
              <div>
                <label className="block text-[#1E293B] mb-2" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                  파일 선택 *
                </label>
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${isDragging
                    ? 'border-[#6366F1] bg-[#6366F1]/5'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#6366F1]/50'
                    }`}
                >
                  <div className="flex flex-col items-center gap-3">
                    <div className="p-4 bg-white rounded-xl shadow-sm">
                      <Upload className="w-8 h-8 text-[#6366F1]" />
                    </div>
                    {selectedFile ? (
                      <div className="space-y-2">
                        <p
                          className="text-[#1E293B]"
                          style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                          {selectedFile.name}
                        </p>
                        <p className="text-[#64748B] text-sm">
                          {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                        <button
                          onClick={() => setSelectedFile(null)}
                          className="text-[#6366F1] text-sm hover:underline"
                        >
                          파일 변경
                        </button>
                      </div>
                    ) : (
                      <>
                        <div>
                          <p
                            className="text-[#1E293B] mb-1"
                            style={{ fontFamily: 'GmarketSans, sans-serif' }}
                          >
                            파일을 드래그하거나 클릭하여 선택하세요
                          </p>
                          <p className="text-[#64748B] text-sm">
                            PDF, JPG, PNG 파일 / 최대 10MB
                          </p>
                        </div>
                        <label className="inline-block">
                          <input
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={handleFileChange}
                            className="hidden"
                          />
                          <span className="px-6 py-2.5 bg-white border-2 border-[#6366F1] text-[#6366F1] rounded-xl cursor-pointer hover:bg-[#6366F1] hover:text-white transition-all inline-block" style={{ fontFamily: 'GmarketSans, sans-serif' }}>
                            파일 선택
                          </span>
                        </label>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* 안내 메시지 */}
              <div className="p-4 bg-[#6366F1]/5 border border-[#6366F1]/20 rounded-xl">
                <div className="flex gap-3">
                  <HelpCircle className="w-5 h-5 text-[#6366F1] flex-shrink-0 mt-0.5" />
                  <div className="space-y-1 text-sm text-[#64748B]">
                    <p>• 모든 서류는 심사 후 승인됩니다 (1~2 영업일 소요)</p>
                    <p>• 서류는 명확하게 촬영하거나 스캔해주세요</p>
                    <p>• 승인 완료 전까지 이전 서류가 유지됩니다</p>
                  </div>
                </div>
              </div>
            </div>

            {/* 모달 하단 버튼 */}
            <div className="p-6 border-t border-[#E2E8F0] flex gap-3">
              <SSoKButton
                variant="ghost"
                className="flex-1"
                onClick={() => setIsUploadModalOpen(false)}
              >
                취소
              </SSoKButton>
              <SSoKButton
                variant="primary"
                className="flex-1"
                onClick={handleUploadSubmit}
                disabled={!selectedFile || !selectedDocumentType}
              >
                <Upload className="w-4 h-4 mr-2" />
                업로드
              </SSoKButton>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}
