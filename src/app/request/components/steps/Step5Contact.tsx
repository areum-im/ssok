'use client';

import React from 'react';
import { FileText, User } from 'lucide-react';
import { SSoKCard } from '@/components/design-system/SSoKCard';
import { SSoKInput } from '@/components/design-system/SSoKInput';
import { SSoKTextarea } from '@/components/design-system/SSoKTextarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface Step5ContactProps {
  formData: any;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onPhoneChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onEmailDomainChange: (value: string) => void;
}

export default function Step5Contact({
  formData,
  onInputChange,
  onPhoneChange,
  onEmailDomainChange
}: Step5ContactProps) {
  return (
    <div className="space-y-6">
      <SSoKCard>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <FileText className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-foreground">기타 요청사항</h2>
            <p className="text-muted">추가로 전달할 내용을 작성해주세요</p>
          </div>
        </div>

        <SSoKTextarea
          name="additionalRequests"
          value={formData.additionalRequests}
          onChange={onInputChange}
          placeholder="예시:&#10;- 에어컨 분리/설치 필요&#10;- 입주 청소 필요&#10;- 사다리차 사용 시간: 오전 9시~12시&#10;- 주차 공간 협소&#10;- 반려동물 동반 이사&#10;- 정리 서비스 필요&#10;- 냉장고/세탁기 설치 필요&#10;- 기타 특이사항"
          rows={6}
        />
      </SSoKCard>

      <SSoKCard>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <User className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-foreground">연락처 정보</h2>
            <p className="text-muted">견적을 받을 연락처를 입력해주세요</p>
          </div>
        </div>

        <div className="space-y-5">
          <SSoKInput
            label="이름"
            name="name"
            value={formData.name}
            onChange={onInputChange}
            placeholder="홍길동"
            required
          />

          <SSoKInput
            label="전화번호"
            name="phone"
            type="tel"
            value={formData.phone}
            onChange={onPhoneChange}
            placeholder="010-0000-0000"
            required
          />

          {/* 이메일 - 아이디 @ 도메인 */}
          <div>
            <Label className="mb-3 block">이메일</Label>
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <SSoKInput
                  name="emailLocal"
                  value={formData.emailLocal}
                  onChange={onInputChange}
                  placeholder="example"
                  required
                />
              </div>
              <span className="text-muted pt-4">@</span>
              <div className="flex-1">
                {formData.emailDomain === 'custom' ? (
                  <SSoKInput
                    name="customEmailDomain"
                    value={formData.customEmailDomain}
                    onChange={onInputChange}
                    placeholder="도메인 입력"
                    required
                  />
                ) : (
                  <Select
                    value={formData.emailDomain}
                    onValueChange={onEmailDomainChange}
                  >
                    <SelectTrigger className="w-full h-14 rounded-xl border-2 border-input bg-input-background px-4 hover:border-primary/50 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all">
                      <SelectValue placeholder="선택하세요" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-2 border-input bg-card">
                      <SelectItem value="custom" className="rounded-lg hover:bg-accent cursor-pointer">
                        직접입력
                      </SelectItem>
                      <SelectItem value="naver.com" className="rounded-lg hover:bg-accent cursor-pointer">
                        naver.com
                      </SelectItem>
                      <SelectItem value="nate.com" className="rounded-lg hover:bg-accent cursor-pointer">
                        nate.com
                      </SelectItem>
                      <SelectItem value="gmail.com" className="rounded-lg hover:bg-accent cursor-pointer">
                        gmail.com
                      </SelectItem>
                      <SelectItem value="daum.net" className="rounded-lg hover:bg-accent cursor-pointer">
                        daum.net
                      </SelectItem>
                      <SelectItem value="hanmail.net" className="rounded-lg hover:bg-accent cursor-pointer">
                        hanmail.net
                      </SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>
            </div>
          </div>
        </div>
      </SSoKCard>
    </div>
  );
}
