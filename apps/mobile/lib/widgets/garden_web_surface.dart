import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:webview_flutter/webview_flutter.dart';

/// Abstraction around the hosted garden WebView for preloading and widget testing.
abstract class GardenWebController {
  Widget buildView();
  Future<bool> canGoBack();
  Future<void> goBack();
  Future<void> loadHome(String url);
  Future<void> reload();
  void dispose() {}
}

typedef GardenWebControllerFactory = GardenWebController Function({
  required String initialUrl,
  required ValueChanged<double> onProgress,
  required VoidCallback onPageStarted,
  required ValueChanged<String> onPageFinished,
  required VoidCallback onMainFrameError,
});

/// Production WebView implementation backed by `webview_flutter`.
class RealGardenWebController implements GardenWebController {
  RealGardenWebController({
    required String initialUrl,
    required ValueChanged<double> onProgress,
    required VoidCallback onPageStarted,
    required ValueChanged<String> onPageFinished,
    required VoidCallback onMainFrameError,
  }) {
    _controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(const Color(0xFF070105))
      ..setNavigationDelegate(
        NavigationDelegate(
          onProgress: (progress) {
            onProgress(progress.clamp(0, 100) / 100.0);
          },
          onPageStarted: (_) => onPageStarted(),
          onPageFinished: (url) => onPageFinished(url),
          onWebResourceError: (error) {
            if (error.isForMainFrame == true) {
              onMainFrameError();
            }
          },
          onNavigationRequest: (request) {
            final uri = Uri.tryParse(request.url);
            if (uri != null &&
                (uri.scheme == 'http' || uri.scheme == 'https') &&
                uri.host != 'loveapp-weld.vercel.app') {
              launchUrl(uri, mode: LaunchMode.externalApplication);
              return NavigationDecision.prevent;
            }
            return NavigationDecision.navigate;
          },
        ),
      )
      ..loadRequest(Uri.parse(initialUrl));
  }

  late final WebViewController _controller;

  @override
  Widget buildView() => WebViewWidget(controller: _controller);

  @override
  Future<bool> canGoBack() => _controller.canGoBack();

  @override
  Future<void> goBack() async {
    if (await _controller.canGoBack()) {
      await _controller.goBack();
    }
  }

  @override
  Future<void> loadHome(String url) => _controller.loadRequest(Uri.parse(url));

  @override
  Future<void> reload() => _controller.reload();

  @override
  void dispose() {}
}
