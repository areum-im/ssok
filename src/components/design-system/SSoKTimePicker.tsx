'use client';
import React from 'react';
import Select, { StylesConfig } from 'react-select';
// 30분 단위 시간 옵션 생성
const generateTimeOptions = () => {
    const times = [];
    for (let hour = 0; hour < 24; hour++) {
        for (let minute = 0; minute < 60; minute += 30) {
            const timeStr = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
            times.push({
                value: timeStr,
                label: timeStr
            });
        }
    }
    return times;
};

type TimeOption = {
    value: string;
    label: string;
};

const TIME_OPTIONS = generateTimeOptions();


interface SSoKTimePickerProps {
    value: string;
    onChange: (time: string) => void;
    className?: string;
    disabled?: boolean;
}
export const SSoKTimePicker: React.FC<SSoKTimePickerProps> = ({
    value,
    onChange,
    className = '',
    disabled = false,
}) => {
    // 현재 값을 react-select 형식으로 변환
    const selectedOption = TIME_OPTIONS.find(option => option.value === value);
    // 커스텀 스타일
    const customStyles: StylesConfig<TimeOption> = {
        control: (provided) => ({
            ...provided,
            borderRadius: '0.75rem', // rounded-xl
            borderColor: '#E2E8F0',
            padding: '0.375rem 0.5rem', // py-2.5 px-4
            minHeight: 'auto',
            cursor: 'pointer',
            '&:hover': {
                borderColor: '#6366F1',
            },
        }),
        menu: (provided) => ({
            ...provided,
            borderRadius: '0.75rem',
            overflow: 'hidden',
            maxHeight: '200px', // 드롭다운 최대 높이
        }),
        menuList: (provided) => ({
            ...provided,
            maxHeight: '200px', // 스크롤 영역 높이
            padding: 0,
        }),
        option: (provided, state) => ({
            ...provided,
            backgroundColor: state.isSelected
                ? '#6366F1'
                : state.isFocused
                    ? '#F8FAFC'
                    : 'white',
            color: state.isSelected ? 'white' : '#1E293B',
            cursor: 'pointer',
            padding: '0.5rem 1rem',
            '&:active': {
                backgroundColor: '#6366F1',
            },
        }),
        singleValue: (provided) => ({
            ...provided,
            color: '#1E293B',
        }),
        placeholder: (provided) => ({
            ...provided,
            color: '#64748B',
        }),
    };
    return (
        <Select<TimeOption>
            value={selectedOption}
            onChange={(option) => option && onChange(option.value)}
            options={TIME_OPTIONS}
            styles={customStyles}
            isDisabled={disabled}
            isSearchable={false} // 검색 비활성화 (원하면 true)
            className={className}
            placeholder="시간 선택"
        />
    );
};