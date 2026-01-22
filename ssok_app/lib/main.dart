import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'core/theme/app_theme.dart';
import 'core/network/dio_client.dart';
import 'data/repositories/auth_service.dart';
import 'providers/auth_provider.dart';
import 'presentation/pages/login/login_page.dart';
import 'presentation/pages/login/login_selection_page.dart';
import 'presentation/pages/login/company_login_page.dart';
import 'presentation/pages/signup/signup_page.dart';
import 'presentation/pages/signup/company_signup_page.dart';
import 'presentation/pages/splash/splash_screen.dart';
import 'presentation/pages/home/home_page.dart';
import 'presentation/pages/user_mypage/user_mypage.dart';
import 'presentation/pages/partner_mypage/partner_mypage.dart';
import 'presentation/pages/request/request_page.dart';
import 'presentation/pages/partners/partners_page.dart';
import 'presentation/pages/partner_detail/partner_detail_page.dart';
import 'presentation/pages/user_mypage/quotes_detail_page.dart';
import 'presentation/pages/reviews/reviews_page.dart';

void main() {
  // Provider 설정과 함께 앱 실행
  runApp(
    MultiProvider(
      providers: [
        // DioClient Provider (전역 HTTP 클라이언트)
        Provider(create: (_) => DioClient()),
        // AuthProvider 설정 (웹의 AuthContext.Provider와 동일)
        ChangeNotifierProvider(
          create: (context) =>
              AuthProvider(AuthService(context.read<DioClient>())),
        ),
        // 나중에 다른 Provider 추가 가능
        // ChangeNotifierProvider(create: (_) => LayoutProvider(...)),
      ],
      child: const MyApp(),
    ),
  );
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: '쏙(SSOK)',
      debugShowCheckedModeBanner: false,

      // 웹과 동일한 테마 적용
      theme: AppTheme.lightTheme,
      darkTheme: AppTheme.darkTheme,
      themeMode: ThemeMode.light, // 기본은 라이트 모드
      // 라우팅 설정
      initialRoute: '/splash',
      routes: {
        '/splash': (context) => const SplashScreen(), // 스플래시 화면
        '/': (context) => const HomePage(), // 홈 (랜딩 페이지)
        '/login': (context) => const LoginSelectionPage(), // 선택 화면
        '/login/personal': (context) => const LoginPage(), // 개인 로그인
        '/login/company': (context) => const CompanyLoginPage(), // 업체 로그인
        '/signup': (context) => const SignUpPage(), // 기존 호환성 유지
        '/signup/personal': (context) => const SignUpPage(), // 개인 회원가입
        '/signup/company': (context) => const CompanySignUpPage(), // 업체 회원가입
        '/request': (context) => const RequestPage(), // 이사 견적 요청
        '/mypage': (context) => const UserMyPage(), // 유저 마이페이지

        '/partners': (context) => const PartnersPage(), // 업체 목록
        '/reviews': (context) => const ReviewsPage(), // 이용후기
      },
      onGenerateRoute: (settings) {
        // 동적 라우트 처리

        // 파트너 마이페이지 (탭 인덱스 전달 지원)
        if (settings.name == '/partner/mypage') {
          final int initialIndex = (settings.arguments is int)
              ? settings.arguments as int
              : 0;
          return MaterialPageRoute(
            builder: (context) => PartnerMyPage(initialIndex: initialIndex),
          );
        }

        if (settings.name == '/partner_detail') {
          final partnerId = settings.arguments as String;
          return MaterialPageRoute(
            builder: (context) => PartnerDetailPage(partnerId: partnerId),
          );
        }
        if (settings.name == '/quotes_detail') {
          final requestId = settings.arguments as String;
          return MaterialPageRoute(
            builder: (context) => QuotesDetailPage(requestId: requestId),
          );
        }
        return null;
      },
    );
  }
}

class MyHomePage extends StatefulWidget {
  const MyHomePage({super.key, required this.title});

  final String title;

  @override
  State<MyHomePage> createState() => _MyHomePageState();
}

class _MyHomePageState extends State<MyHomePage> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(widget.title)),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // 로그인 버튼
            SizedBox(
              width: double.infinity,
              child: ElevatedButton.icon(
                onPressed: () {
                  Navigator.pushNamed(context, '/login');
                },
                icon: const Icon(Icons.login),
                label: const Text('로그인 화면으로 이동'),
              ),
            ),
            const SizedBox(height: 32),

            // 타이틀
            Text(
              '디자인 시스템 테스트',
              style: Theme.of(context).textTheme.displayLarge,
            ),
            const SizedBox(height: 8),
            Text(
              '웹과 동일한 색상, 폰트, 스타일이 적용되었습니다',
              style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                color: Theme.of(
                  context,
                ).colorScheme.onSurface.withValues(alpha: 0.6),
              ),
            ),
            const SizedBox(height: 32),

            // 버튼 테스트
            Text('버튼 스타일', style: Theme.of(context).textTheme.headlineMedium),
            const SizedBox(height: 16),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () {},
                child: const Text('Primary 버튼'),
              ),
            ),
            const SizedBox(height: 12),
            SizedBox(
              width: double.infinity,
              child: OutlinedButton(
                onPressed: () {},
                child: const Text('Outlined 버튼'),
              ),
            ),
            const SizedBox(height: 12),
            TextButton(onPressed: () {}, child: const Text('Text 버튼')),
            const SizedBox(height: 32),

            // 입력 필드 테스트
            Text('입력 필드', style: Theme.of(context).textTheme.headlineMedium),
            const SizedBox(height: 16),
            const TextField(
              decoration: InputDecoration(
                labelText: '이메일',
                hintText: 'example@ssok.com',
              ),
            ),
            const SizedBox(height: 16),
            const TextField(
              decoration: InputDecoration(
                labelText: '비밀번호',
                hintText: '비밀번호를 입력하세요',
              ),
              obscureText: true,
            ),
            const SizedBox(height: 32),

            // 카드 테스트
            Text('카드 스타일', style: Theme.of(context).textTheme.headlineMedium),
            const SizedBox(height: 16),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      '배치도 이름',
                      style: Theme.of(context).textTheme.headlineSmall,
                    ),
                    const SizedBox(height: 8),
                    Text(
                      '2025년 12월 11일 생성',
                      style: Theme.of(context).textTheme.bodySmall?.copyWith(
                        color: Theme.of(
                          context,
                        ).colorScheme.onSurface.withValues(alpha: 0.6),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
