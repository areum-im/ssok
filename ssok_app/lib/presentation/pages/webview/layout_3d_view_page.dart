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

      // 2D 폴백용 썸네일 이미지 저장
      if (layoutResponse.imageUrl != null &&
          layoutResponse.imageUrl!.isNotEmpty) {
        _thumbnailImage = layoutResponse.imageUrl;
        debugPrint('[Layout3DViewPage] Thumbnail image URL: $_thumbnailImage');
      }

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
                debugPrint('[Layout3DViewPage] Setting _isLoading = false');
                setState(() => _isLoading = false);
                debugPrint(
                  '[Layout3DViewPage] Loading screen should be hidden now',
                );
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

              // 사소한 리소스 에러는 무시 (폰트, 이미지 등)
              // 메인 페이지 로드 실패만 2D로 전환
              if (error.errorType == WebResourceErrorType.hostLookup ||
                  error.errorType == WebResourceErrorType.timeout ||
                  error.errorType == WebResourceErrorType.connect) {
                debugPrint(
                  '[Layout3DViewPage] Critical error detected - switching to 2D',
                );

                // 타임아웃, 연결 실패 등의 중요한 에러 발생 시 2D로 자동 전환
                if (mounted) {
                  setState(() {
                    _error = '3D 로드 실패: ${error.description}';
                    _isLoading = false;
                    // 자동으로 2D 뷰로 전환
                    _use3DView = false;
                  });
                  debugPrint(
                    '[Layout3DViewPage] Switched to 2D view due to critical error',
                  );
                }
              } else {
                // 사소한 에러는 로그만 남기고 무시
                debugPrint(
                  '[Layout3DViewPage] Minor resource error ignored: ${error.errorType}',
                );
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

      // 4. 로컬호스트 주소
      // 안드로이드 에뮬레이터에서 호스트 PC 접근: 실제 네트워크 IP 사용
      const String host = '10.100.203.41';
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
          _error = '3D 로드 실패: $e';
          _isLoading = false;
          // 자동으로 2D 뷰로 전환
          _use3DView = false;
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
      appBar: AppBar(
        title: Text(widget.layoutName),
        centerTitle: true,
        // 2D/3D 전환 토글 버튼
        actions: [
          IconButton(
            icon: Icon(_use3DView ? Icons.view_in_ar : Icons.image),
            tooltip: _use3DView ? '2D로 보기' : '3D로 보기',
            onPressed: () {
              setState(() {
                _use3DView = !_use3DView;
              });
            },
          ),
        ],
      ),
      body: Column(
        children: [
          // 에러 발생 시 상단에 작은 배너 표시
          if (_error != null && !_use3DView)
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(12),
              color: Colors.orange[100],
              child: Row(
                children: [
                  Icon(Icons.info_outline, size: 20, color: Colors.orange[800]),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      '3D 로딩 실패 - 2D 이미지로 표시 중',
                      style: TextStyle(fontSize: 13, color: Colors.orange[900]),
                    ),
                  ),
                  IconButton(
                    icon: Icon(
                      Icons.close,
                      size: 18,
                      color: Colors.orange[800],
                    ),
                    onPressed: () {
                      setState(() {
                        _error = null;
                      });
                    },
                    padding: EdgeInsets.zero,
                    constraints: const BoxConstraints(),
                  ),
                ],
              ),
            ),
          // 메인 콘텐츠
          Expanded(
            child: _use3DView
                // 3D WebView 모드
                ? Stack(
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
                  )
                // 2D 이미지 모드
                : _build2DView(),
          ),
        ],
      ),
    );
  }

  /// 2D 이미지 뷰 위젯
  /// 3D 로딩 실패 시 또는 사용자가 2D 모드를 선택했을 때 표시됩니다.
  Widget _build2DView() {
    debugPrint('[Layout3DViewPage] _build2DView called');
    debugPrint('[Layout3DViewPage] _thumbnailImage: $_thumbnailImage');

    // 이미지가 없는 경우
    if (_thumbnailImage == null || _thumbnailImage!.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.image_not_supported, size: 64, color: Colors.grey[400]),
            const SizedBox(height: 16),
            Text(
              '도면 이미지가 없습니다',
              style: TextStyle(fontSize: 16, color: Colors.grey[600]),
            ),
            const SizedBox(height: 8),
            Text(
              '3D 뷰로 전환해보세요',
              style: TextStyle(fontSize: 14, color: Colors.grey[500]),
            ),
          ],
        ),
      );
    }

    // 이미지가 있는 경우 - 확대/축소 가능한 이미지 뷰
    return InteractiveViewer(
      minScale: 0.5,
      maxScale: 4.0,
      child: Center(child: _buildImageWidget()),
    );
  }

  /// 이미지 위젯 빌드 (Base64 또는 Network URL 지원)
  Widget _buildImageWidget() {
    if (_thumbnailImage == null || _thumbnailImage!.isEmpty) {
      return const SizedBox.shrink();
    }

    // Base64 데이터 URL인 경우
    if (_thumbnailImage!.startsWith('data:image')) {
      try {
        // "data:image/png;base64," 부분 제거하고 순수 Base64 데이터만 추출
        final base64String = _thumbnailImage!.split(',').last;
        final bytes = base64Decode(base64String);

        return Image.memory(
          bytes,
          fit: BoxFit.contain,
          errorBuilder: (context, error, stackTrace) {
            debugPrint('[Layout3DViewPage] Base64 image decode error: $error');
            return Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(Icons.error_outline, size: 64, color: Colors.red[300]),
                  const SizedBox(height: 16),
                  Text(
                    '이미지를 불러올 수 없습니다',
                    style: TextStyle(fontSize: 16, color: Colors.grey[600]),
                  ),
                ],
              ),
            );
          },
        );
      } catch (e) {
        debugPrint('[Layout3DViewPage] Error decoding base64 image: $e');
        return Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(Icons.error_outline, size: 64, color: Colors.red[300]),
              const SizedBox(height: 16),
              Text(
                '이미지 디코딩 실패',
                style: TextStyle(fontSize: 16, color: Colors.grey[600]),
              ),
            ],
          ),
        );
      }
    }

    // HTTP URL인 경우
    return Image.network(
      _thumbnailImage!,
      fit: BoxFit.contain,
      loadingBuilder: (context, child, loadingProgress) {
        if (loadingProgress == null) return child;
        return Center(
          child: CircularProgressIndicator(
            value: loadingProgress.expectedTotalBytes != null
                ? loadingProgress.cumulativeBytesLoaded /
                      loadingProgress.expectedTotalBytes!
                : null,
          ),
        );
      },
      errorBuilder: (context, error, stackTrace) {
        debugPrint('[Layout3DViewPage] Network image load error: $error');
        return Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(Icons.error_outline, size: 64, color: Colors.red[300]),
              const SizedBox(height: 16),
              Text(
                '이미지를 불러올 수 없습니다',
                style: TextStyle(fontSize: 16, color: Colors.grey[600]),
              ),
            ],
          ),
        );
      },
    );
  }
}
