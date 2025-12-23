'use client';

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X,
    Upload,
    Image as ImageIcon,
    MapPin,
    Calendar,
    FileText,
    Tag,
    Trash2,
    Plus
} from 'lucide-react';

interface PortfolioFormData {
    title: string;
    description: string;
    location: string;
    date: string;
    moveType: string;
    images: File[];
}

interface PortfolioFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: PortfolioFormData) => void;
    initialData?: Partial<PortfolioFormData>;
    mode?: 'create' | 'edit';
}

const MOVE_TYPES = [
    '아파트 이사',
    '원룸 이사',
    '오피스텔 이사',
    '빌라 이사',
    '주택 이사',
    '사무실 이사',
    '기타'
];

export default function PortfolioFormModal({
    isOpen,
    onClose,
    onSubmit,
    initialData,
    mode = 'create'
}: PortfolioFormModalProps) {
    const [formData, setFormData] = useState<PortfolioFormData>({
        title: initialData?.title || '',
        description: initialData?.description || '',
        location: initialData?.location || '',
        date: initialData?.date || new Date().toISOString().split('T')[0],
        moveType: initialData?.moveType || MOVE_TYPES[0],
        images: initialData?.images || []
    });

    const [imagePreviews, setImagePreviews] = useState<string[]>([]);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // 파일 선택 핸들러
    const handleFileSelect = (files: FileList | null) => {
        if (!files) return;

        const newFiles = Array.from(files).filter(file =>
            file.type.startsWith('image/')
        );

        // 최대 10개 제한
        const totalFiles = [...formData.images, ...newFiles].slice(0, 10);

        setFormData(prev => ({
            ...prev,
            images: totalFiles
        }));

        // 미리보기 생성
        const newPreviews = newFiles.map(file => URL.createObjectURL(file));
        setImagePreviews(prev => [...prev, ...newPreviews].slice(0, 10));
    };

    // 드래그 앤 드롭 핸들러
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
        handleFileSelect(e.dataTransfer.files);
    };

    // 이미지 삭제
    const handleRemoveImage = (index: number) => {
        setFormData(prev => ({
            ...prev,
            images: prev.images.filter((_, i) => i !== index)
        }));
        setImagePreviews(prev => prev.filter((_, i) => i !== index));
    };

    // 폼 제출
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.title.trim()) {
            alert('제목을 입력해주세요.');
            return;
        }

        if (!formData.description.trim()) {
            alert('설명을 입력해주세요.');
            return;
        }

        if (formData.images.length === 0) {
            alert('최소 1개 이상의 이미지를 업로드해주세요.');
            return;
        }

        onSubmit(formData);
        handleClose();
    };

    // 모달 닫기
    const handleClose = () => {
        setFormData({
            title: '',
            description: '',
            location: '',
            date: new Date().toISOString().split('T')[0],
            moveType: MOVE_TYPES[0],
            images: []
        });
        setImagePreviews([]);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                onClick={handleClose}
            >
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    transition={{ duration: 0.2 }}
                    onClick={(e) => e.stopPropagation()}
                    className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col"
                >
                    {/* Header */}
                    <div className="sticky top-0 bg-white border-b border-[#E2E8F0] px-6 py-4 flex items-center justify-between z-10">
                        <h2
                            className="text-[#1E293B] text-2xl"
                            style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                            {mode === 'create' ? '포트폴리오 추가' : '포트폴리오 수정'}
                        </h2>
                        <button
                            onClick={handleClose}
                            className="p-2 hover:bg-[#F8FAFC] rounded-xl transition-all"
                        >
                            <X className="w-6 h-6 text-[#64748B]" />
                        </button>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
                        {/* 제목 */}
                        <div>
                            <label className="flex items-center gap-2 text-[#1E293B] text-sm font-medium mb-2">
                                <FileText className="w-4 h-4 text-[#6366F1]" />
                                프로젝트 제목 <span className="text-[#EF4444]">*</span>
                            </label>
                            <input
                                type="text"
                                value={formData.title}
                                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                                placeholder="예: 강남 아파트 이사 프로젝트"
                                className="w-full px-4 py-3 border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6366F1] focus:border-transparent transition-all"
                            />
                        </div>

                        {/* 설명 */}
                        <div>
                            <label className="flex items-center gap-2 text-[#1E293B] text-sm font-medium mb-2">
                                <FileText className="w-4 h-4 text-[#6366F1]" />
                                프로젝트 설명 <span className="text-[#EF4444]">*</span>
                            </label>
                            <textarea
                                value={formData.description}
                                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                                placeholder="이사 프로젝트에 대한 상세한 설명을 입력해주세요."
                                rows={4}
                                className="w-full px-4 py-3 border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6366F1] focus:border-transparent transition-all resize-none"
                            />
                        </div>

                        {/* 이사 유형 */}
                        <div>
                            <label className="flex items-center gap-2 text-[#1E293B] text-sm font-medium mb-2">
                                <Tag className="w-4 h-4 text-[#6366F1]" />
                                이사 유형
                            </label>
                            <select
                                value={formData.moveType}
                                onChange={(e) => setFormData(prev => ({ ...prev, moveType: e.target.value }))}
                                className="w-full px-4 py-3 border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6366F1] focus:border-transparent transition-all"
                            >
                                {MOVE_TYPES.map(type => (
                                    <option key={type} value={type}>{type}</option>
                                ))}
                            </select>
                        </div>

                        {/* 이동 경로 */}
                        <div>
                            <label className="flex items-center gap-2 text-[#1E293B] text-sm font-medium mb-2">
                                <MapPin className="w-4 h-4 text-[#6366F1]" />
                                이동 경로
                            </label>
                            <input
                                type="text"
                                value={formData.location}
                                onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                                placeholder="예: 서울시 강남구 역삼동 → 송파구 잠실동"
                                className="w-full px-4 py-3 border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6366F1] focus:border-transparent transition-all"
                            />
                        </div>

                        {/* 완료 날짜 */}
                        <div>
                            <label className="flex items-center gap-2 text-[#1E293B] text-sm font-medium mb-2">
                                <Calendar className="w-4 h-4 text-[#6366F1]" />
                                완료 날짜
                            </label>
                            <input
                                type="date"
                                value={formData.date}
                                onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                                className="w-full px-4 py-3 border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6366F1] focus:border-transparent transition-all"
                            />
                        </div>

                        {/* 이미지 업로드 */}
                        <div>
                            <label className="flex items-center gap-2 text-[#1E293B] text-sm font-medium mb-2">
                                <ImageIcon className="w-4 h-4 text-[#6366F1]" />
                                이미지 업로드 <span className="text-[#EF4444]">*</span>
                                <span className="text-[#64748B] text-xs font-normal ml-auto">
                                    ({formData.images.length}/10)
                                </span>
                            </label>

                            {/* 드래그 앤 드롭 영역 */}
                            <div
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                onClick={() => fileInputRef.current?.click()}
                                className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${isDragging
                                        ? 'border-[#6366F1] bg-[#6366F1]/5'
                                        : 'border-[#E2E8F0] hover:border-[#6366F1] hover:bg-[#F8FAFC]'
                                    }`}
                            >
                                <Upload className="w-12 h-12 text-[#6366F1] mx-auto mb-3" />
                                <p className="text-[#1E293B] font-medium mb-1">
                                    클릭하거나 파일을 드래그하여 업로드
                                </p>
                                <p className="text-[#64748B] text-sm">
                                    JPG, PNG, GIF 형식 (최대 10개)
                                </p>
                            </div>

                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={(e) => handleFileSelect(e.target.files)}
                                className="hidden"
                            />

                            {/* 이미지 미리보기 */}
                            {imagePreviews.length > 0 && (
                                <div className="grid grid-cols-3 gap-3 mt-4">
                                    {imagePreviews.map((preview, index) => (
                                        <div key={index} className="relative group">
                                            <img
                                                src={preview}
                                                alt={`Preview ${index + 1}`}
                                                className="w-full aspect-square object-cover rounded-lg"
                                            />
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleRemoveImage(index);
                                                }}
                                                className="absolute top-2 right-2 p-1.5 bg-[#EF4444] text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                            {index === 0 && (
                                                <div className="absolute bottom-2 left-2 px-2 py-1 bg-[#6366F1] text-white text-xs rounded-md">
                                                    대표 이미지
                                                </div>
                                            )}
                                        </div>
                                    ))}

                                    {/* 추가 업로드 버튼 */}
                                    {formData.images.length < 10 && (
                                        <button
                                            type="button"
                                            onClick={() => fileInputRef.current?.click()}
                                            className="aspect-square border-2 border-dashed border-[#E2E8F0] rounded-lg flex flex-col items-center justify-center gap-2 hover:border-[#6366F1] hover:bg-[#F8FAFC] transition-all"
                                        >
                                            <Plus className="w-6 h-6 text-[#6366F1]" />
                                            <span className="text-[#64748B] text-xs">추가</span>
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    </form>

                    {/* Footer */}
                    <div className="sticky bottom-0 bg-white border-t border-[#E2E8F0] px-6 py-4 flex items-center justify-end gap-3">
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            type="button"
                            onClick={handleClose}
                            className="px-6 py-2.5 border border-[#E2E8F0] text-[#64748B] rounded-xl hover:bg-[#F8FAFC] transition-all"
                            style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                            취소
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            type="submit"
                            onClick={handleSubmit}
                            className="px-6 py-2.5 bg-[#6366F1] text-white rounded-xl hover:bg-[#5558E3] transition-all shadow-lg"
                            style={{ fontFamily: 'GmarketSans, sans-serif' }}
                        >
                            {mode === 'create' ? '추가하기' : '수정하기'}
                        </motion.button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
