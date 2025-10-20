
'use client';

import { useEffect } from 'react';

/**
 * 스크롤에 따른 애니메이션을 처리하는 클라이언트 전용 컴포넌트
 * - IntersectionObserver를 사용하여 특정 요소가 화면에 나타났을 때 애니메이션 클래스를 추가합니다.
 * - 이 컴포넌트는 한 번만 렌더링되고, 그 후에는 클라이언트 측에서 모든 로직을 처리합니다.
 */
const ClientSideAnimator = () => {
  useEffect(() => {
    // IntersectionObserver 콜백 함수
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          // 요소가 뷰포트와 교차하고(화면에 보이고) 있는지 확인
          if (entry.isIntersecting) {
            // 'data-animation' 속성에서 애니메이션 이름 가져오기
            const animation = (entry.target as HTMLElement).dataset.animation;
            // 애니메이션을 활성화하는 클래스 추가
            entry.target.classList.add('animated', `animate-${animation}`);
            // 한 번 애니메이션이 실행된 요소는 더 이상 관찰하지 않음
            observer.unobserve(entry.target);
          }
        });
      },
      {
        // 요소가 10% 보였을 때 콜백을 실행
        threshold: 0.1,
      }
    );

    // '.animate-on-scroll' 클래스를 가진 모든 요소를 찾아서 관찰 시작
    const elementsToAnimate = document.querySelectorAll('.animate-on-scroll');
    elementsToAnimate.forEach((el) => {
      observer.observe(el);
    });

    // 컴포넌트가 언마운트될 때 observer를 정리(clean-up)
    return () => {
      elementsToAnimate.forEach((el) => {
        observer.unobserve(el);
      });
    };
  }, []); // 빈 배열을 전달하여 컴포넌트가 마운트될 때 한 번만 실행되도록 함

  // 이 컴포넌트는 UI를 렌더링하지 않으므로 null을 반환
  return null;
};

export default ClientSideAnimator;
