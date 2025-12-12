// "use client";

// import React, { useState } from "react";
// import Link from "next/link";
// import { useAuth } from "@/context/AuthContext";
// import { useRouter } from "next/navigation";
// import { login as loginApi } from "@/app/api/authService";
// import { UserLoginRequest } from "@/types";

// export default function LoginForm() {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [role, setRole] = useState<"USER" | "VENDOR">("USER");
//   const { login } = useAuth();
//   const router = useRouter();

//   const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
//     event.preventDefault();

//     try {
//       const loginData = {
//         email,
//         password,
//       };

//       const response = await loginApi(loginData); // 이제 response는 UserResponse 객체입니다.

//       // 서버에서 반환된 role과 UI에서 선택한 role이 일치하는지 확인
//       if (response.role !== role) {
//         alert(`이 계정은 ${response.role === "USER" ? "개인" : "업체"} 회원입니다. 올바른 회원 구분을 선택해주세요.`);
//         return;
//       }

//       login(response); // 전체 사용자 객체를 AuthContext로 전달
//       alert("로그인 성공!");
//       router.push("/main");
//     } catch (error: any) {
//       const errorMessage =
//         error.message ||
//         "로그인에 실패했습니다. 이메일과 비밀번호를 확인해주세요.";
//       alert(errorMessage);
//       console.error("로그인 실패:", error);
//     }
//   };

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-[#F5EBE4] text-white px-4">
//       <div className="w-full max-w-md bg-[#FAFAFA] p-8 rounded-2xl shadow-2xl border border-[#7000e3]">
//         <h2 className="text-center text-3xl font-bold mb-8 text-[#212121]">
//           로그인
//         </h2>

//         <form className="space-y-6" onSubmit={handleSubmit}>
//           {/* Role 선택 */}
//           <div>
//             <label className="block text-sm font-medium text-gray-300 mb-2">
//               회원 구분
//             </label>
//             <div className="flex bg-[#2a2a2a] rounded-lg p-1">
//               <button
//                 type="button"
//                 onClick={() => setRole("USER")}
//                 className={`w-1/2 py-2 text-sm font-semibold rounded-md transition ${role === "USER"
//                   ? "bg-amber-600 text-black hover:bg-amber-700"
//                   : "bg-gray-700 text-white hover:bg-gray-500"
//                   }`}
//               >
//                 개인
//               </button>
//               <button
//                 type="button"
//                 onClick={() => setRole("VENDOR")}
//                 className={`w-1/2 py-2 text-sm font-semibold rounded-md transition ${role === "VENDOR"
//                   ? "bg-amber-600 text-black hover:bg-amber-700"
//                   : "bg-gray-700 text-white hover:bg-gray-500"
//                   }`}
//               >
//                 업체
//               </button>
//             </div>
//           </div>

//           {/* 이메일 입력 */}
//           <div>
//             <label
//               htmlFor="email"
//               className="block text-sm font-medium text-gray-300 mb-2"
//             >
//               이메일
//             </label>
//             <input
//               id="email"
//               type="email"
//               autoComplete="email"
//               required
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               placeholder="you@example.com"
//               className="block w-full px-4 py-3 bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg text-gray-100 placeholder-gray-500 focus:ring-2 focus:ring-amber-600"
//             />
//           </div>

//           {/* 비밀번호 입력 */}
//           <div>
//             <label
//               htmlFor="password"
//               className="block text-sm font-medium text-gray-300 mb-2"
//             >
//               비밀번호
//             </label>
//             <input
//               id="password"
//               type="password"
//               autoComplete="current-password"
//               required
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               placeholder="••••••••"
//               className="block w-full px-4 py-3 bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg text-gray-100 placeholder-gray-500 focus:ring-2 focus:ring-amber-600"
//             />
//           </div>

//           {/* 로그인 버튼 */}
//           <button
//             type="submit"
//             className="w-full py-3 bg-amber-600 text-black font-bold rounded-lg hover:bg-amber-700 transition transform hover:scale-[1.02]"
//           >
//             로그인
//           </button>
//         </form>

//         <div className="relative my-6">
//           <div className="absolute inset-0 flex items-center">
//             <span className="w-full border-t border-gray-300" />
//           </div>
//           <div className="relative flex justify-center text-sm">
//             <span className="px-2 bg-[#FAFAFA] text-gray-500">
//               간편 로그인
//             </span>
//           </div>
//         </div>

//         <div className="flex flex-col gap-3">
//           <button
//             type="button"
//             onClick={() => {
//               window.location.href = "http://localhost:8080/oauth2/authorization/kakao";
//             }}
//             className="w-full py-3 bg-[#FEE500] text-black font-bold rounded-lg hover:bg-[#FDD835] transition flex items-center justify-center gap-2"
//           >
//             {/* Kakao Icon placeholder or SVG */}
//             카카오로 시작하기
//           </button>
//           <button
//             type="button"
//             onClick={(e) => {
//               e.preventDefault();
//               e.stopPropagation();
//               console.log("🔵 구글 버튼 클릭됨!");
//               window.location.href = "http://localhost:8080/oauth2/authorization/google";
//             }}
//             className="w-full py-3 bg-white border border-gray-300 text-black font-bold rounded-lg hover:bg-gray-50 transition flex items-center justify-center gap-2"
//           >
//             구글로 시작하기
//           </button>
//           <button
//             type="button"
//             onClick={() => {
//               window.location.href = "http://localhost:8080/oauth2/authorization/naver";
//             }}
//             className="w-full py-3 bg-[#03C75A] text-white font-bold rounded-lg hover:bg-[#02b350] transition flex items-center justify-center gap-2"
//           >
//             네이버로 시작하기
//           </button>
//         </div>

//         {/* 아이디/비밀번호 찾기 */}
//         <div className="mt-6 flex justify-center items-center gap-3 text-sm">
//           <Link
//             href="/find-email"
//             className="text-amber-600 hover:underline"
//           >
//             아이디 찾기
//           </Link>
//           <span className="text-gray-600">|</span>
//           <Link
//             href="/forgot-password"
//             className="text-amber-600 hover:underline"
//           >
//             비밀번호 찾기
//           </Link>
//         </div>

//         <p className="mt-4 text-center text-sm text-gray-400">
//           아직 계정이 없으신가요?{" "}
//           <Link href="/join" className="text-amber-600 hover:underline">
//             회원가입
//           </Link>
//         </p>
//       </div>
//     </div>
//   );
// }