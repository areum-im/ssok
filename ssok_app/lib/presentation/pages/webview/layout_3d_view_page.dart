import 'dart:convert';
import 'dart:io';
import 'package:flutter/material.dart';
import 'package:webview_flutter/webview_flutter.dart';
import 'package:webview_flutter_android/webview_flutter_android.dart';
import '../../../../core/network/dio_client.dart';
import '../../../../data/repositories/layout_service.dart';

class Layout3DViewPage extends StatefulWidget {
  final String layoutId;
  final String layoutName;

  const Layout3DViewPage({
    super.key,
    required this.layoutId,
    required this.layoutName,
  });

  @override
  State<Layout3DViewPage> createState() => _Layout3DViewPageState();
}

class _Layout3DViewPageState extends State<Layout3DViewPage> {
  WebViewController? _controller;
  final LayoutService _layoutService = LayoutService(DioClient());
  bool _isLoading = true;
  String? _error;
  bool _use3DView = true; // 3D 뷰 사용 여부
  String? _thumbnailImage; // 썸네일 이미지 (폴백용)

  @override
  void initState() {
    super.initState();
    _initializeWebView();
  }

  Future<void> _initializeWebView() async {
    try {
      setState(() {
        _isLoading = true;
        _error = null;
      });

      // 1. Flutter에서 직접 API 호출하여 layout 데이터 가져오기
      debugPrint(
        '[Layout3DViewPage] Fetching layout data for ID: ${widget.layoutId}',
      );
      final layoutResponse = await _layoutService.getLayoutById(
        widget.layoutId,
      );
      debugPrint('[Layout3DViewPage] Layout data fetched successfully');

      // 2. WebView 컨트롤러 초기화
      _controller = WebViewController()
        ..setJavaScriptMode(JavaScriptMode.unrestricted)
        ..setBackgroundColor(const Color(0x00000000))
        ..setNavigationDelegate(
          NavigationDelegate(
            onPageStarted: (String url) {
              debugPrint('[Layout3DViewPage] Page started: $url');
            },
            onPageFinished: (String url) async {
              debugPrint('[Layout3DViewPage] Page finished: $url');

              // React 컴포넌트가 완전히 마운트될 때까지 잠시 대기
              await Future.delayed(const Duration(milliseconds: 500));

              // 3. 페이지 로드 완료 후 layout 데이터를 JavaScript로 주입
              await _injectLayoutData(layoutResponse.layoutData);

              if (mounted) {
                setState(() => _isLoading = false);
              }
            },
            onWebResourceError: (WebResourceError error) {
              debugPrint(
                '[Layout3DViewPage] Web resource error: ${error.description}',
              );
              // ORB 에러는 무시 (데이터는 이미 주입됨)
              if (error.description?.contains('ERR_BLOCKED_BY_ORB') == true) {
                debugPrint(
                  '[Layout3DViewPage] ORB error detected but ignoring - data already injected',
                );
                return;
              }
              if (mounted) {
                setState(() {
                  _error = '웹 리소스 로드 실패: ${error.description}';
                  _isLoading = false;
                });
              }
            },
          ),
        );

      // Android 플랫폼 전용 설정 (하드웨어 가속 및 WebGL 지원)
      if (Platform.isAndroid) {
        final androidController =
            _controller!.platform as AndroidWebViewController;
        await androidController.setMediaPlaybackRequiresUserGesture(false);

        debugPrint('[Layout3DViewPage] Android WebView configured for WebGL');
      }

      // 4. 로컬호스트 주소 (안드로이드 에뮬레이터 기준 10.0.2.2)
      const String host = '10.0.2.2';
      // 데이터 주입 모드로 webview 페이지 로드 (standalone 파라미터 추가)
      final String url =
          'http://$host:3000/webview/layout/${widget.layoutId}?standalone=true';
      debugPrint('[Layout3DViewPage] Loading 3D View: $url');

      await _controller?.loadRequest(Uri.parse(url));
    } catch (e) {
      debugPrint('[Layout3DViewPage] Error initializing webview: $e');
      // 에러 발생 시 controller를 null로 리셋하여 재시도 가능하게 함
      _controller = null;
      if (mounted) {
        setState(() {
          _error = '레이아웃 로드 실패: $e';
          _isLoading = false;
        });
      }
    }
  }

  /// Layout 데이터를 WebView에 JavaScript로 주입
  Future<void> _injectLayoutData(String layoutData) async {
    try {
      // layoutData를 JSON 문자열로 이스케이프 처리
      final escapedData = jsonEncode(layoutData);

      // JavaScript 코드로 데이터 주입
      final script =
          '''
        (function() {
          try {
            console.log('[Flutter->WebView] Injecting layout data...');
            
            // window 객체에 layoutData 저장
            window.flutterLayoutData = $escapedData;
            
            // 커스텀 이벤트 발생시켜 React 컴포넌트에 알림
            window.dispatchEvent(new CustomEvent('flutterLayoutDataReady', {
              detail: { layoutData: $escapedData }
            }));
            
            console.log('[Flutter->WebView] Layout data injected successfully');
          } catch (error) {
            console.error('[Flutter->WebView] Error injecting data:', error);
          }
        })();
      ''';

      await _controller?.runJavaScript(script);
      debugPrint('[Layout3DViewPage] Layout data injected into webview');
    } catch (e) {
      debugPrint('[Layout3DViewPage] Error injecting layout data: $e');
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(widget.layoutName), centerTitle: true),
      body: _error != null
          ? Center(
              child: Padding(
                padding: const EdgeInsets.all(24.0),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    const Icon(
                      Icons.error_outline,
                      size: 48,
                      color: Colors.red,
                    ),
                    const SizedBox(height: 16),
                    Text(
                      _error!,
                      textAlign: TextAlign.center,
                      style: const TextStyle(color: Colors.red),
                    ),
                    const SizedBox(height: 16),
                    ElevatedButton(
                      onPressed: () {
                        setState(() {
                          _error = null;
                        });
                        _initializeWebView();
                      },
                      child: const Text('다시 시도'),
                    ),
                  ],
                ),
              ),
            )
          : Stack(
              children: [
                if (_controller != null)
                  WebViewWidget(controller: _controller!),
                if (_isLoading)
                  const Center(
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        CircularProgressIndicator(),
                        SizedBox(height: 16),
                        Text('3D 도면 로딩 중...'),
                      ],
                    ),
                  ),
              ],
            ),
    );
  }
}
