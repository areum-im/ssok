import 'package:flutter/material.dart';
import 'dart:async';
import 'package:video_player/video_player.dart';

/// 스플래시 스크린
///
/// 앱 실행 시 5초간 MP4 비디오를 재생하고 자동으로 홈으로 이동
class SplashScreen extends StatefulWidget {
  const SplashScreen({super.key});

  @override
  State<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends State<SplashScreen> {
  late VideoPlayerController _videoController;
  bool _isVideoInitialized = false;

  @override
  void initState() {
    super.initState();

    // 비디오 플레이어 초기화
    _videoController = VideoPlayerController.asset('assets/videos/splash.mp4')
      ..initialize().then((_) {
        if (mounted) {
          setState(() {
            _isVideoInitialized = true;
          });
          // 비디오 재생 시작
          _videoController.play();
        }
      }).catchError((error) {
        // 비디오 로딩 실패 시에도 5초 후 홈으로 이동
        print('비디오 로딩 실패: $error');
      });

    // 비디오 종료 리스너
    _videoController.addListener(() {
      // 비디오가 끝나면 홈 화면으로 이동
      if (_videoController.value.position >= _videoController.value.duration) {
        if (mounted) {
          Navigator.pushReplacementNamed(context, '/');
        }
      }
    });

    // 안전장치: 최대 6초 후 자동으로 홈 화면으로 이동
    Timer(const Duration(seconds: 6), () {
      if (mounted) {
        Navigator.pushReplacementNamed(context, '/');
      }
    });
  }

  @override
  void dispose() {
    _videoController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black,
      body: Center(
        child: _isVideoInitialized
            ? AspectRatio(
                aspectRatio: _videoController.value.aspectRatio,
                child: VideoPlayer(_videoController),
              )
            : const CircularProgressIndicator(
                color: Colors.white,
              ),
      ),
    );
  }
}
