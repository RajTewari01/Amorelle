import 'package:amorelle/screens/amorelle_home_screen.dart';
import 'package:amorelle/widgets/apple_floating_dock.dart';
import 'package:amorelle/widgets/garden_web_surface.dart';
import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:google_fonts/google_fonts.dart';

class _FakeGardenWebController implements GardenWebController {
  _FakeGardenWebController({
    required this.initialUrl,
    required this.onProgress,
    required this.onPageStarted,
    required this.onPageFinished,
    required this.onMainFrameError,
  }) {
    loadCalls.add(initialUrl);
  }

  final String initialUrl;
  final ValueChanged<double> onProgress;
  final VoidCallback onPageStarted;
  final ValueChanged<String> onPageFinished;
  final VoidCallback onMainFrameError;

  final List<String> loadCalls = [];
  int goBackCount = 0;
  int reloadCount = 0;
  bool backEnabled = false;

  void emitLoaded() {
    onProgress(1.0);
    onPageFinished(initialUrl);
  }

  @override
  Widget buildView() => const ColoredBox(
        key: Key('fake_garden_webview'),
        color: Color(0xFF070105),
      );

  @override
  Future<bool> canGoBack() async => backEnabled;

  @override
  Future<void> goBack() async {
    if (backEnabled) {
      goBackCount++;
    }
  }

  @override
  Future<void> loadHome(String url) async {
    loadCalls.add(url);
  }

  @override
  Future<void> reload() async {
    reloadCount++;
  }

  @override
  void dispose() {}
}

void main() {
  setUpAll(() {
    GoogleFonts.config.allowRuntimeFetching = false;
  });

  testWidgets(
    'Preloads web during floral splash, waits for web finish, and dismisses cleanly',
    (WidgetTester tester) async {
      late _FakeGardenWebController fakeWeb;

      await tester.pumpWidget(
        MaterialApp(
          home: AmorelleHomeScreen(
            splashMinDuration: const Duration(milliseconds: 200),
            splashMaxWait: const Duration(seconds: 5),
            splashExitDuration: const Duration(milliseconds: 120),
            webControllerFactory: ({
              required String initialUrl,
              required ValueChanged<double> onProgress,
              required VoidCallback onPageStarted,
              required ValueChanged<String> onPageFinished,
              required VoidCallback onMainFrameError,
            }) {
              fakeWeb = _FakeGardenWebController(
                initialUrl: initialUrl,
                onProgress: onProgress,
                onPageStarted: onPageStarted,
                onPageFinished: onPageFinished,
                onMainFrameError: onMainFrameError,
              );
              return fakeWeb;
            },
          ),
        ),
      );

      // Web preloads immediately at t=0 underneath the floral splash screen
      expect(fakeWeb.loadCalls, [kAmorelleWebUrl]);
      expect(find.byKey(const Key('fake_garden_webview')), findsOneWidget);
      expect(find.text('Amorelle'), findsOneWidget);
      expect(find.text('ALYPION'), findsOneWidget);

      // Even after min splash duration, overlay stays until web finishes loading
      await tester.pump(const Duration(milliseconds: 260));
      expect(find.text('Amorelle'), findsOneWidget);

      // Simulate WebView finishing initial page load
      fakeWeb.emitLoaded();
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 200));

      // Splash removed, collapsed Apple rounded square dock visible on the right
      expect(find.text('Amorelle'), findsNothing);
      final dockSize = tester.getSize(find.byKey(const Key('apple_floating_dock_container')));
      expect(dockSize.width, AppleFloatingDock.dockWidth);
      expect(dockSize.height, AppleFloatingDock.collapsedHeight);
    },
  );

  testWidgets(
    'Right-side rounded square transforms in height and triggers Home, Back, and Reload',
    (WidgetTester tester) async {
      late _FakeGardenWebController fakeWeb;

      await tester.pumpWidget(
        MaterialApp(
          home: AmorelleHomeScreen(
            showSplash: false,
            webControllerFactory: ({
              required String initialUrl,
              required ValueChanged<double> onProgress,
              required VoidCallback onPageStarted,
              required ValueChanged<String> onPageFinished,
              required VoidCallback onMainFrameError,
            }) {
              fakeWeb = _FakeGardenWebController(
                initialUrl: initialUrl,
                onProgress: onProgress,
                onPageStarted: onPageStarted,
                onPageFinished: onPageFinished,
                onMainFrameError: onMainFrameError,
              );
              return fakeWeb;
            },
          ),
        ),
      );

      fakeWeb.backEnabled = true;
      fakeWeb.emitLoaded();
      await tester.pumpAndSettle();

      // Collapsed rounded square initially (52x52)
      final collapsedBox = tester.getSize(find.byKey(const Key('apple_floating_dock_container')));
      expect(collapsedBox.width, 52);
      expect(collapsedBox.height, 52);

      // Tap to transform vertically in height
      await tester.tap(find.byKey(const Key('dock_toggle_button')));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 400));

      final expandedBox = tester.getSize(find.byKey(const Key('apple_floating_dock_container')));
      expect(expandedBox.width, 52);
      expect(expandedBox.height, greaterThan(160));
      expect(find.byKey(const Key('dock_home_button')), findsOneWidget);
      expect(find.byKey(const Key('dock_back_button')), findsOneWidget);
      expect(find.byKey(const Key('dock_reload_button')), findsOneWidget);

      // Tap Reload -> reloads & shows loading indicator while collapsing back
      await tester.tap(find.byKey(const Key('dock_reload_button')));
      await tester.pump();
      expect(fakeWeb.reloadCount, 1);
      expect(find.byType(CupertinoActivityIndicator), findsOneWidget);

      // Finish reload & expand again for Back
      fakeWeb.emitLoaded();
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 400));

      await tester.tap(find.byKey(const Key('dock_toggle_button')));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 400));
      await tester.tap(find.byKey(const Key('dock_back_button')));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 400));
      expect(fakeWeb.goBackCount, 1);

      // Expand again & tap Home
      await tester.tap(find.byKey(const Key('dock_toggle_button')));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 400));
      await tester.tap(find.byKey(const Key('dock_home_button')));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 400));
      expect(fakeWeb.loadCalls.length, 2);
      expect(fakeWeb.loadCalls.last, kAmorelleWebUrl);
    },
  );
}
