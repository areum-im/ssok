/**
 * 고객 이름 중간 글자를 * 처리
 * @param name - 원본 이름 (예: "김철수", "김환")
 * @returns 마스킹된 이름 (예: "김*수", "김*")
 */

export function maskName(name: string): string {

    if (!name || name.length === 0) {
        return name; // 빈 문자열은 그대로 반환
    }

    if (name.length === 1) {
        return name; // 1글자는 그대로 반환 (예: "김")
    }

    if (name.length === 2) {
        return name[0] + '*'; // 2글자는 첫 글자만 (예: "김환" → "김*")
    }

    // 3글자 이상
    const first = name[0];
    const last = name[name.length - 1];
    const middle = '*'.repeat(name.length - 2);

    return first + middle + last; // 예: "김철수" → "김*수", "박민영" → "박*영"
}