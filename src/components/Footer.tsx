// components/Footer.tsx

// Next.js의 Link 컴포넌트를 가져옵니다. 페이지 이동을 위해 <a> 대신 사용합니다.
import Link from 'next/link';
// CSS Modules 파일을 가져옵니다. styles 객체로 CSS 클래스를 관리합니다.
import styles from './Footer.module.css';
import Image from 'next/image';

// Footer 컴포넌트를 정의합니다.
const Footer = () => {
  return (
    // <footer> 태그에 CSS Modules의 'siteFooter' 스타일을 적용합니다.
    <footer className={styles.siteFooter}>

      {/* 푸터 내용물을 감싸는 컨테이너 */}
      <div className={styles.footerContainer}>

        {/* 왼쪽 컬럼: 로고, 링크, 회사 정보 */}
        <div className={styles.footerLeft}>
          
          {/* 로고: 텍스트 대신 <Image>를 사용해도 좋습니다. */}
         <div className="flex items-center gap-1">
          <Link href="/main" className="flex items-center gap-1">
            <Image src="/boxmodi.svg" alt="SSoK Logo" width={62} height={62} />
            <span className="text-xl font-bold text-white">SSoK</span>
          </Link>
        </div>

          {/* GNB(Global Navigation Bar)와 비슷한 네비게이션 링크 */}
          <nav className={styles.footerNav}>
            <ul>
              <li><Link href="/about">회사소개</Link></li>
              <li><Link href="/partners">파트너 모집</Link></li>
              <li><Link href="/careers">채용</Link></li>
              <li><Link href="/terms">이용약관</Link></li>
              <li>
                {/* 개인정보처리방침은 강조 스타일을 적용합니다. */}
                <Link href="/privacy" className={styles.privacyPolicy}>
                  개인정보처리방침
                </Link>
              </li>
            </ul>
          </nav>

          {/* 사업자 정보 */}
          <div className={styles.businessInfo}>
            <p>
              <span>대표: CodeSSoK</span>
              <span>주소: 부산광역시 서면</span>
            </p>
            <p>
              <span>사업자등록번호: 123-45-67890</span>
              <span>통신판매업신고: 제 2025-부산서면-503호</span>
            </p>
            <p>
              {/* target="_blank" rel="noopener noreferrer"는 
                보안을 위해 새 탭에서 열 때 권장되는 속성입니다.
              */}
              <a 
                href="#" 
                target="_blank" 
                rel="noopener noreferrer"
              >
                사업자정보 확인 &gt;
              </a>
            </p>
          </div>

          {/* 법적 고지 텍스트 */}
          <p className={styles.legalDisclaimer}>
            SSoK은 이사 중개 플랫폼입니다. 서비스 제공자로서의 역할에 대한 법적 고지 사항을 여기에 간략하게 작성합니다.
          </p>

          {/* 저작권 */}
          <p className={styles.copyright}>
            © CodeSSoK Inc. All Rights Reserved.
          </p>
        </div>

        {/* 오른쪽 컬럼: 소셜, 고객센터 */}
        <div className={styles.footerRight}>

          {/* 소셜 미디어 아이콘 링크 (외부 링크는 <a> 태그 사용) */}
          <div className={styles.socialLinks}>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
              [인스타]
            </a>
            <a href="https://blog.naver.com" target="_blank" rel="noopener noreferrer">
              [블로그]
            </a>
          </div>

          {/* 고객센터 정보 */}
          <div className={styles.customerService}>
            <Link href="/support" className={styles.csLink}>
              고객센터 바로가기 &gt;
            </Link>
            <p className={styles.csPhone}>1588-0000</p>
            <p className={styles.csHours}>
              운영시간: 평일 09:00 ~ 18:00 (점심 12:30 ~ 13:30)
            </p>
            <p className={styles.csInfo}>
              견적 문의는 앱 내의 1:1 채팅으로 주시면 가장 빠릅니다.
            </p>
          </div>

        </div>

      </div>
    </footer>
  );
};

// 다른 파일에서 이 컴포넌트를 import할 수 있도록 export합니다.
export default Footer;