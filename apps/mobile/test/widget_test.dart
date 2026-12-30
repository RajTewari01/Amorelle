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
    required this.onUrlChanged,
    required this.onMainFrameError,
  }) {
    loadCalls.add(initialUrl);
  }

  final String initialUrl;
  final ValueChanged<double> onProgress;
  final VoidCallback onPageStarted;
  final ValueChanged<String> onPageFinished;
  final ValueChanged<String?> onUrlChanged;
  final VoidCallback onMainFrameError;

  final List<String> loadCalls = [];
  int goBackCount = 0;
  int reloadCount = 0;
  bool backEnabled = false;
  double lastSafeTop = 0;
  double lastSafeBottom = 0;

  void emitLoaded() {
    onProgress(1.0);
    onPageFinished(initialUrl);
  }

  @override
  Future<void> updateSafeInsets(double top, double bottom) async {
    lastSafeTop = top;
    lastSafeBottom = bottom;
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
    goBackCount++;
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
              required ValueChanged<String?> onUrlChanged,
              required VoidCallback onMainFrameError,
            }) {
              fakeWeb = _FakeGardenWebController(
                initialUrl: initialUrl,
                onProgress: onProgress,
                onPageStarted: onPageStarted,
                onPageFinished: onPageFinished,
                onUrlChanged: onUrlChanged,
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

      // Splash removed, collapsed Apple rounded square dock visible above bottom HUD on lower right
      expect(find.text('Amorelle'), findsNothing);
      final dockRect = tester.getRect(find.byKey(const Key('apple_floating_dock_container')));
      expect(dockRect.width, AppleFloatingDock.dockWidth);
      expect(dockRect.height, AppleFloatingDock.collapsedHeight);
      expect(dockRect.bottom, inInclusiveRange(400, 500));
    },
  );

  testWidgets(
    'Bottom-right dock puts Home down, transforms in height, and triggers Back/Reload/Home',
    (WidgetTester tester) async {
      late _FakeGardenWebController fakeWeb;

      tester.view.physicalSize = const Size(390, 844);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);

      await tester.pumpWidget(
        MaterialApp(
          home: MediaQuery(
            data: const MediaQueryData(
              size: Size(390, 844),
              viewPadding: EdgeInsets.only(top: 44, bottom: 24),
              padding: EdgeInsets.only(top: 44, bottom: 24),
            ),
            child: AmorelleHomeScreen(
              showSplash: false,
              webControllerFactory: ({
                required String initialUrl,
                required ValueChanged<double> onProgress,
                required VoidCallback onPageStarted,
                required ValueChanged<String> onPageFinished,
                required ValueChanged<String?> onUrlChanged,
                required VoidCallback onMainFrameError,
              }) {
                fakeWeb = _FakeGardenWebController(
                  initialUrl: initialUrl,
                  onProgress: onProgress,
                  onPageStarted: onPageStarted,
                  onPageFinished: onPageFinished,
                  onUrlChanged: onUrlChanged,
                  onMainFrameError: onMainFrameError,
                );
                return fakeWeb;
              },
            ),
          ),
        ),
      );

      expect(fakeWeb.lastSafeTop, 44);
      expect(fakeWeb.lastSafeBottom, 24);

      fakeWeb.emitLoaded();
      await tester.pumpAndSettle();

      // Simulate Next.js SPA route transition via onUrlChanged
      fakeWeb.backEnabled = true;
      fakeWeb.onUrlChanged('https://amorelle-app.vercel.app/settings');
      await tester.pump();

      // Collapsed rounded square initially (52x52) above bottom HUD
      final collapsedBox = tester.getRect(find.byKey(const Key('apple_floating_dock_container')));
      expect(collapsedBox.width, 52);
      expect(collapsedBox.height, 52);
      expect(collapsedBox.bottom, inInclusiveRange(600, 720));

      // Tap to transform vertically upward in height
      await tester.tap(find.byKey(const Key('dock_toggle_button')));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 400));

      final expandedBox = tester.getRect(find.byKey(const Key('apple_floating_dock_container')));
      expect(expandedBox.width, 52);
      expect(expandedBox.height, greaterThan(160));

      // Verify vertical order: Reload (top) -> Back (mid) -> Home (bottom / down)
      final reloadY = tester.getCenter(find.byKey(const Key('dock_reload_button'))).dy;
      final backY = tester.getCenter(find.byKey(const Key('dock_back_button'))).dy;
      final homeY = tester.getCenter(find.byKey(const Key('dock_home_button'))).dy;
      expect(reloadY, lessThan(backY));
      expect(backY, lessThan(homeY));

      // Tap Back -> always invokes goBack even across SPA navigations
      await tester.tap(find.byKey(const Key('dock_back_button')));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 400));
      expect(fakeWeb.goBackCount, 1);

      // Expand & tap Reload -> reloads & shows loading indicator
      await tester.tap(find.byKey(const Key('dock_toggle_button')));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 400));
      await tester.tap(find.byKey(const Key('dock_reload_button')));
      await tester.pump();
      expect(fakeWeb.reloadCount, 1);
      expect(find.byType(CupertinoActivityIndicator), findsOneWidget);

      // Finish load, expand & tap Home -> loads home URL
      fakeWeb.emitLoaded();
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 400));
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

  test(
    'Routes external portfolio links, mailto, and raw .apk downloads outside WebView',
    () {
      expect(
        shouldLaunchNavigationExternally('https://amorelle-app.vercel.app/'),
        isFalse,
      );
      expect(
        shouldLaunchNavigationExternally(
          'https://amorelle-app.vercel.app/settings/owner-description',
        ),
        isFalse,
      );
      expect(
        shouldLaunchNavigationExternally(
          'https://amorelle-app.vercel.app/downloads/amorelle.apk',
        ),
        isTrue,
      );
      expect(
        shouldLaunchNavigationExternally('mailto:biswadeeptewari.23@nshm.edu.in'),
        isTrue,
      );
      expect(
        shouldLaunchNavigationExternally('https://biswadeep.vercel.app'),
        isTrue,
      );
    },
  );
}
