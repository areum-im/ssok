// 지역(local) 컴포넌트인 JoinForm을 가져옵니다.
import JoinForm from "./components/JoinForm";

// 회원가입 페이지는 이제 JoinForm 컴포넌트를 화면에 렌더링하는 역할만 담당합니다.
export default function JoinPage() {
  return <JoinForm />;
}
