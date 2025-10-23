// /src/app/login/page.tsx

// 1. 지역(local) 컴포넌트인 LoginForm을 가져옵니다.
import LoginForm from "./components/LoginForm";

// 2. 로그인 페이지의 역할
// 이 페이지는 이제 단순히 LoginForm 컴포넌트를 화면에 렌더링하는 역할만 담당합니다.
export default function LoginPage() {
  return <LoginForm />;
}
