// 1. styled-components에서 'styled'와 'css'를 가져옵니다.
import styled, { css } from 'styled-components';

// 2. 'styled.button`...`' 문법으로 <button> 태그에 스타일을 입힌
//    'StyledButton'이라는 리액트 컴포넌트를 만듭니다.
const StyledButton = styled.button`
  /* 공통 스타일: 모든 버튼에 기본으로 적용됩니다. */
  font-weight: bold;
  padding: 12px 24px;
  border-radius: 25px;
  cursor: pointer;
  /* 호버 애니메이션을 부드럽게 */
  transition: all 0.2s ease-in-out;
  
  /* 3. props를 확인해서 스타일을 동적으로 변경합니다. 
       컴포넌트에 <Button $variant="secondary">처럼 '$variant' prop을 주면
       다른 스타일(secondaryStyles)을 적용할 수 있습니다.
       '$' 접두사를 붙여 DOM으로 전달되지 않도록 합니다.
  */
  ${props => (props.$variant === 'secondary' ? secondaryStyles : primaryStyles)}
`;

// 4. 'primary' (기본) 버튼 스타일을 정의합니다. (그라데이션 버튼)
const primaryStyles = css`
  /* 그라데이션 배경 */
  background: linear-gradient(90deg, #d360f0, #6841E3);
  /* 글씨는 흰색 */
  color: #FFFFFF;
  /* 테두리 없음 */
  border: none;

  /* '&'는 'StyledButton' 자기 자신을 의미합니다. */
  &:hover {
    /* 호버 시 그라데이션 색상을 살짝 어둡게 */
    background: linear-gradient(90deg, #926CE0, #5F39CA);
    /* 살짝 떠오르는 효과 */
    box-shadow: 0px 2px 8px rgba(0, 0, 0, 0.2);
    transform: translateY(-1px);
  }
`;

// 5. 'secondary' 버튼 스타일을 정의합니다. (테두리 버튼)
const secondaryStyles = css`
  /* 투명 배경 */
  background: #ffffff;
  /* 포인트 색상 테두리 */
  border: 1px solid #7000e3;
  /* 포인트 색상 텍스트 */
  color: #7000e3;

  &:hover {
    /* 호버 시 아주 연한 보라색 배경 */
    background-color: #F5F5F5
    /* 호버 색상 텍스트 */
    color: #5f00c7;
    /* 호버 색상 테두리 */
    border-color: #5f00c7;
    /* 살짝 떠오르는 효과 */
    box-shadow: 0px 2px 8px rgba(0, 0, 0, 0.2);
    transform: translateY(-1px);
  }
`;

// 6. 우리가 실제로 사용할 Button 컴포넌트를 내보냅니다.
//    (이렇게 한 번 감싸주면 props 관리가 더 편해집니다)
const Button = (props) => {
  // $variant를 사용하여 DOM으로 전달되지 않도록 합니다.
  const { variant, ...rest } = props;
  return <StyledButton $variant={variant} {...rest} />;
};

export default Button;