// 1. 지역(local) 컴포넌트인 LoginForm을 가져옵니다.
import LoginForm from './components/LoginForm';

// 2. 로그인 페이지의 역할
// 이 페이지는 이제 단순히 LoginForm 컴포넌트를 화면에 렌더링하는 역할만 담당합니다.
// 복잡한 로직이나 상태 관리는 모두 LoginForm 컴포넌트가 처리합니다.
export default function LoginPage() {
  return <LoginForm />;
}
