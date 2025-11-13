import type { Metadata } from "next";
// import { Inter } from "next/font/google";
import { Space_Grotesk, Cinzel_Decorative} from "next/font/google";
import "./globals.css";
import RootLayoutComponent from "@/components/RootLayout";
import { AuthProvider } from "@/context/AuthContext"; // AuthProvider를 가져옵니다.

// 폰트 설정 (이하 동일)
const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

// const inter = Inter({
//   subsets: ["latin"],
//   variable: "--font-inter",
// });  

const cinzel = Cinzel_Decorative({
  variable: "--font-cinzel-decorative",
  subsets: ["latin"],
  weight: ["400", "700", "900"],
});

export const metadata: Metadata = {
  title: "SSoK",
  description: "3D space design and moving quotes",
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const fontClasses = `${spaceGrotesk.variable} ${cinzel.variable}`;

  return (
    <html lang="ko" suppressHydrationWarning>
      <body className={`${fontClasses} antialiased font-display`}>
        <AuthProvider> {/* AuthProvider가 최상위를 감싸도록 수정 */}
          <RootLayoutComponent>{children}</RootLayoutComponent>
        </AuthProvider>
      </body>
    </html>
  );
}
