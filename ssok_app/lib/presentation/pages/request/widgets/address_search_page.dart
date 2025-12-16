import 'package:flutter/material.dart';
import 'package:webview_flutter/webview_flutter.dart';

/// 카카오 주소 검색 페이지
class AddressSearchPage extends StatefulWidget {
  final Function(String) onAddressSelected;

  const AddressSearchPage({super.key, required this.onAddressSelected});

  @override
  State<AddressSearchPage> createState() => _AddressSearchPageState();
}

class _AddressSearchPageState extends State<AddressSearchPage> {
  late final WebViewController _controller;

  @override
  void initState() {
    super.initState();
    _controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setNavigationDelegate(
        NavigationDelegate(
          onPageFinished: (String url) {
            debugPrint('Page finished loading: $url');
          },
        ),
      )
      ..addJavaScriptChannel(
        'AddressChannel',
        onMessageReceived: (JavaScriptMessage message) {
          debugPrint('Received address: ${message.message}');
          widget.onAddressSelected(message.message);
          Navigator.of(context).pop();
        },
      )
      ..enableZoom(false)
      ..setBackgroundColor(Colors.white);

    _controller.setOnConsoleMessage((message) {
      debugPrint('WebView Console: ${message.message}');
    });

    // Next.js 서버에서 HTML 로드 (Android 에뮬레이터는 10.0.2.2)
    _controller.loadRequest(
      Uri.parse('http://10.0.2.2:3000/address-search.html'),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('주소 검색'),
        leading: IconButton(
          icon: const Icon(Icons.close),
          onPressed: () => Navigator.of(context).pop(),
        ),
      ),
      body: WebViewWidget(controller: _controller),
    );
  }
}
