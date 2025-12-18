'use client';

import React, { useState } from 'react';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKButton } from '@/components/design-system/SSoKButton';
import { Plus, Trash2, Edit2, X, Upload } from 'lucide-react';
import { PortfolioResponse, PortfolioSaveRequest } from '@/types';
import { createPortfolio, updatePortfolio, deletePortfolio } from '@/app/api/vendorService';

interface PartnerPortfolioProps {
    portfolios: PortfolioResponse[];
    onPortfoliosUpdated: () => void;
}

export default function PartnerPortfolio({ portfolios, onPortfoliosUpdated }: PartnerPortfolioProps) {
    const [isCreating, setIsCreating] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formData, setFormData] = useState<PortfolioSaveRequest>({
        title: '',
        description: '',
        imageUrls: [],
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Base64 이미지 변환 함수
    const convertToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                resolve(reader.result as string);
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    };

    // 이미지 파일 선택 핸들러
    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files) return;

        try {
            const base64Images: string[] = [];

            for (let i = 0; i < files.length; i++) {
                const file = files[i];

                // 파일 크기 제한 (5MB)
                if (file.size > 5 * 1024 * 1024) {
                    alert(`${file.name}은(는) 5MB를 초과합니다.`);
                    continue;
                }

                // 이미지 파일 확인
                if (!file.type.startsWith('image/')) {
                    alert(`${file.name}은(는) 이미지 파일이 아닙니다.`);
                    continue;
                }

                const base64 = await convertToBase64(file);
                base64Images.push(base64);
            }

            setFormData(prev => ({
                ...prev,
                imageUrls: [...prev.imageUrls, ...base64Images],
            }));
        } catch (error) {
            console.error('이미지 변환 실패:', error);
            alert('이미지 업로드에 실패했습니다.');
        }
    };

    // 이미지 삭제
    const handleRemoveImage = (index: number) => {
        setFormData(prev => ({
            ...prev,
            imageUrls: prev.imageUrls.filter((_, i) => i !== index),
        }));
    };

    // 새 포트폴리오 추가
    const handleCreate = () => {
        setIsCreating(true);
        setEditingId(null);
        setFormData({
            title: '',
            description: '',
            imageUrls: [],
        });
    };

    // 포트폴리오 편집
    const handleEdit = (portfolio: PortfolioResponse) => {
        setEditingId(portfolio.id);
        setIsCreating(false);
        setFormData({
            title: portfolio.title,
            description: portfolio.description,
            imageUrls: portfolio.imageUrls,
        });
    };

    // 포트폴리오 저장
    const handleSave = async () => {
        if (!formData.title.trim()) {
            alert('제목을 입력해주세요.');
            return;
        }
        if (!formData.description.trim()) {
            alert('설명을 입력해주세요.');
            return;
        }
        if (formData.imageUrls.length === 0) {
            alert('최소 1개 이상의 이미지를 업로드해주세요.');
            return;
        }

        try {
            setIsSubmitting(true);

            if (editingId) {
                // 수정
                await updatePortfolio(editingId, formData);
                alert('포트폴리오가 수정되었습니다!');
            } else {
                // 생성
                await createPortfolio(formData);
                alert('포트폴리오가 추가되었습니다!');
            }

            // 폼 초기화
            setIsCreating(false);
            setEditingId(null);
            setFormData({
                title: '',
                description: '',
                imageUrls: [],
            });

            // 목록 새로고침
            onPortfoliosUpdated();
        } catch (error) {
            console.error('포트폴리오 저장 실패:', error);
            alert('포트폴리오 저장에 실패했습니다.');
        } finally {
            setIsSubmitting(false);
        }
    };

    // 포트폴리오 삭제
    const handleDelete = async (portfolioId: string) => {
        if (!confirm('정말 삭제하시겠습니까?')) return;

        try {
            await deletePortfolio(portfolioId);
            alert('포트폴리오가 삭제되었습니다.');
            onPortfoliosUpdated();
        } catch (error) {
            console.error('포트폴리오 삭제 실패:', error);
            alert('포트폴리오 삭제에 실패했습니다.');
        }
    };

    // 취소
    const handleCancel = () => {
        setIsCreating(false);
        setEditingId(null);
        setFormData({
            title: '',
            description: '',
            imageUrls: [],
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl">포트폴리오 관리</h2>
                {!isCreating && !editingId && (
                    <SSoKButton variant="primary" onClick={handleCreate} className="flex items-center gap-2">
                        <Plus className="w-4 h-4" />
                        새 포트폴리오 추가
                    </SSoKButton>
                )}
            </div>

            {/* 포트폴리오 생성/수정 폼 */}
            {(isCreating || editingId) && (
                <SSoKCard className="p-6">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm mb-2">제목</label>
                            <input
                                type="text"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                placeholder="예: 30평 아파트 이사 프로젝트"
                                className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                            />
                        </div>

                        <div>
                            <label className="block text-sm mb-2">설명</label>
                            <textarea
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="프로젝트에 대한 상세 설명을 입력하세요"
                                rows={4}
                                className="w-full px-4 py-3 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none"
                            />
                        </div>

                        <div>
                            <label className="block text-sm mb-2">이미지 ({formData.imageUrls.length}개)</label>
                            <div className="space-y-3">
                                {/* 이미지 미리보기 그리드 */}
                                {formData.imageUrls.length > 0 && (
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                        {formData.imageUrls.map((url, index) => (
                                            <div key={index} className="relative group">
                                                <img
                                                    src={url}
                                                    alt={`포트폴리오 이미지 ${index + 1}`}
                                                    className="w-full h-32 object-cover rounded-xl border border-border"
                                                />
                                                <button
                                                    onClick={() => handleRemoveImage(index)}
                                                    className="absolute top-2 right-2 bg-error text-white p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* 이미지 업로드 버튼 */}
                                <label className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl border-2 border-dashed border-border bg-accent/10 hover:bg-accent/20 cursor-pointer transition-colors">
                                    <Upload className="w-5 h-5 text-muted-foreground" />
                                    <span className="text-sm text-muted-foreground">
                                        이미지 추가 (최대 5MB)
                                    </span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        multiple
                                        onChange={handleImageUpload}
                                        className="hidden"
                                    />
                                </label>
                            </div>
                        </div>

                        <div className="flex gap-3 pt-4">
                            <SSoKButton
                                variant="primary"
                                onClick={handleSave}
                                disabled={isSubmitting}
                                className="flex-1"
                            >
                                {isSubmitting ? '저장 중...' : editingId ? '수정하기' : '추가하기'}
                            </SSoKButton>
                            <SSoKButton variant="outline" onClick={handleCancel} disabled={isSubmitting}>
                                취소
                            </SSoKButton>
                        </div>
                    </div>
                </SSoKCard>
            )}

            {/* 포트폴리오 목록 */}
            {portfolios.length === 0 && !isCreating && !editingId ? (
                <SSoKCard className="p-12 text-center">
                    <p className="text-muted-foreground mb-4">아직 등록된 포트폴리오가 없습니다.</p>
                    <SSoKButton variant="primary" onClick={handleCreate} className="flex items-center gap-2 mx-auto">
                        <Plus className="w-4 h-4" />
                        첫 포트폴리오 추가하기
                    </SSoKButton>
                </SSoKCard>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {portfolios.map((portfolio) => (
                        <SSoKCard key={portfolio.id} className="overflow-hidden">
                            {/* 이미지 */}
                            {portfolio.imageUrls.length > 0 && (
                                <div className="relative h-48">
                                    <img
                                        src={portfolio.imageUrls[0]}
                                        alt={portfolio.title}
                                        className="w-full h-full object-cover"
                                    />
                                    {portfolio.imageUrls.length > 1 && (
                                        <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                                            +{portfolio.imageUrls.length - 1}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* 내용 */}
                            <div className="p-4 space-y-3">
                                <h3 className="text-lg font-bold text-foreground line-clamp-1">{portfolio.title}</h3>
                                <p className="text-sm text-muted-foreground line-clamp-2">{portfolio.description}</p>

                                {/* 버튼 */}
                                <div className="flex gap-2 pt-2">
                                    <SSoKButton
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handleEdit(portfolio)}
                                        className="flex-1 flex items-center justify-center gap-1"
                                    >
                                        <Edit2 className="w-3.5 h-3.5" />
                                        수정
                                    </SSoKButton>
                                    <SSoKButton
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handleDelete(portfolio.id)}
                                        className="flex-1 flex items-center justify-center gap-1 text-error hover:bg-error/10"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                        삭제
                                    </SSoKButton>
                                </div>
                            </div>
                        </SSoKCard>
                    ))}
                </div>
            )}
        </div>
    );
}