import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:webview_flutter/webview_flutter.dart';

const Set<String> kAllowedGardenHosts = {
  'amorelle-app.vercel.app',
  'loveapp-weld.vercel.app',
};

/// Returns true when WebView navigation should hand off to Android/iOS external apps
/// (external portfolio links, mailto links, or direct .apk package downloads).
bool shouldLaunchNavigationExternally(String rawUrl) {
  final uri = Uri.tryParse(rawUrl);
  if (uri == null) return false;
  if (uri.scheme == 'mailto' || uri.scheme == 'tel') {
    return true;
  }
  if (uri.scheme == 'http' || uri.scheme == 'https') {
    if (!kAllowedGardenHosts.contains(uri.host)) {
      return true;
    }
    return uri.path.toLowerCase().endsWith('.apk');
  }
  return false;
}

/// Abstraction around the hosted garden WebView for preloading and widget testing.
abstract class GardenWebController {
  Widget buildView();
  Future<void> updateSafeInsets(double top, double bottom);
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
  required ValueChanged<String?> onUrlChanged,
  required VoidCallback onMainFrameError,
});

/// Production WebView implementation backed by `webview_flutter`.
class RealGardenWebController implements GardenWebController {
  RealGardenWebController({
    required String initialUrl,
    required ValueChanged<double> onProgress,
    required VoidCallback onPageStarted,
    required ValueChanged<String> onPageFinished,
    required ValueChanged<String?> onUrlChanged,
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
          onPageFinished: (url) async {
            await _injectViewportAdaptation();
            onPageFinished(url);
          },
          onUrlChange: (change) async {
            await _injectViewportAdaptation();
            onUrlChanged(change.url);
          },
          onWebResourceError: (error) {
            if (error.isForMainFrame == true) {
              onMainFrameError();
            }
          },
          onNavigationRequest: (request) {
            final uri = Uri.tryParse(request.url);
            if (uri != null && shouldLaunchNavigationExternally(request.url)) {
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
  double _safeTop = 0;
  double _safeBottom = 0;

  @override
  Future<void> updateSafeInsets(double top, double bottom) async {
    _safeTop = top;
    _safeBottom = bottom;
    await _injectViewportAdaptation();
  }

  Future<void> _injectViewportAdaptation() async {
    final topPx = _safeTop.toStringAsFixed(1);
    final bottomPx = _safeBottom.toStringAsFixed(1);
    try {
      await _controller.runJavaScript('''
        (function() {
          var root = document.documentElement;
          if (root && root.style) {
            root.style.setProperty('--app-safe-top', '${topPx}px');
            root.style.setProperty('--app-safe-bottom', '${bottomPx}px');
          }
        })();
      ''');
    } catch (_) {
      // Ignore transient JS timing issues while navigating.
    }
  }

  @override
  Widget buildView() => WebViewWidget(controller: _controller);

  @override
  Future<bool> canGoBack() async {
    if (await _controller.canGoBack()) {
      return true;
    }
    try {
      final result = await _controller.runJavaScriptReturningResult(
        "window.location.pathname !== '/' || window.history.length > 1",
      );
      return result == true || result == 'true';
    } catch (_) {
      return false;
    }
  }

  @override
  Future<void> goBack() async {
    if (await _controller.canGoBack()) {
      await _controller.goBack();
      return;
    }
    try {
      await _controller.runJavaScript(
        "if (window.history.length > 1) { window.history.back(); } "
        "else if (window.location.pathname !== '/') { window.location.assign('/'); }",
      );
    } catch (_) {
      // Ignore JS errors on non-ready pages.
    }
  }

  @override
  Future<void> loadHome(String url) => _controller.loadRequest(Uri.parse(url));

  @override
  Future<void> reload() => _controller.reload();

  @override
  void dispose() {}
}
