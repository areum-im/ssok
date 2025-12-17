import 'package:flutter/material.dart';
import 'sections/hero_section.dart';
import 'sections/intro_text_section.dart';
import 'sections/feature_showcase_section.dart';
import 'sections/zigzag_section.dart';
import 'sections/twin_cards_section.dart';
import 'sections/sticky_guide_section.dart';
import 'sections/partner_section.dart';
import '../../widgets/ssok_app_bar.dart';
import '../../widgets/ssok_footer.dart';
import '../../widgets/ssok_drawer.dart';

/// 홈 화면 (랜딩 페이지)
///
/// 웹: src/app/page.tsx와 동일한 구조
/// 7개 섹션으로 구성된 랜딩 페이지
class HomePage extends StatelessWidget {
  const HomePage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: const SSoKAppBar(showBackButton: false),
      endDrawer: const SSoKDrawer(),
      body: SingleChildScrollView(
        child: Column(
          children: const [
            HeroSection(),
            IntroTextSection(),
            FeatureShowcaseSection(),
            ZigzagSection(),
            TwinCardsSection(),
            StickyGuideSection(),
            PartnerSection(),
            SSoKFooter(),
          ],
        ),
      ),
    );
  }
}
