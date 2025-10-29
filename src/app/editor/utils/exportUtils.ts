// src/app/editor/utils/exportUtils.ts

import jsPDF from 'jspdf';

/**
 * Base64 이미지 데이터를 받아 PNG 파일로 다운로드하는 함수
 * @param imageData 캡처된 이미지의 Data URL
 */
export const saveAsPNG = (imageData: string, filename = 'ssok-floor-plan.png') => {
  const link = document.createElement('a');
  link.href = imageData;
  link.download = filename; // [수정]
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  alert(`평면도가 ${filename} 파일로 저장되었습니다.`);
};

/**
 * Base64 이미지 데이터를 받아 PDF 파일로 다운로드하는 함수
 * @param imageData 캡처된 이미지의 Data URL
 */
export const saveAsPDF = (imageData: string) => {
  try {
    const img = new Image();
    img.onload = () => {
      // [수정] 이미지 크기에 맞는 커스텀 용지 사용
      const pdf = new jsPDF({
        orientation: img.width > img.height ? 'landscape' : 'portrait',
        unit: 'px',
        format: [img.width, img.height],
      });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      pdf.addImage(imageData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('ssok-floor-plan.pdf');
      alert('평면도가 PDF 파일로 저장되었습니다.');
    };
    img.src = imageData;
  } catch (error) {
    console.error('PDF 생성 중 오류 발생:', error);
    alert('PDF 생성 중 오류가 발생했습니다.');
  }
};

/**
 * Base64 이미지를 압축하는 함수 (HW가 추가)
 * MongoDB 크기 제한을 고려하여 썸네일 이미지를 압축합니다.
 * @param dataUrl Base64 Data URL
 * @param maxWidth 최대 너비 (기본 400px)
 * @param quality JPEG 품질 (0~1, 기본 0.7)
 * @returns 압축된 Base64 Data URL (Promise)
 */
export const compressThumbnail = (
  dataUrl: string,
  maxWidth = 400,
  quality = 0.7
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        reject(new Error('Canvas context를 가져올 수 없습니다.'));
        return;
      }

      // 비율 유지하며 리사이즈
      let width = img.width;
      let height = img.height;

      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }

      canvas.width = width;
      canvas.height = height;

      // 이미지 그리기
      ctx.drawImage(img, 0, 0, width, height);

      // 압축된 이미지 반환 (JPEG, quality 0.7)
      const compressed = canvas.toDataURL('image/jpeg', quality);
      resolve(compressed);
    };
    img.onerror = () => reject(new Error('이미지 로드 실패'));
    img.src = dataUrl;
  });
};