import 'package:amorelle/screens/launch_screen.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:google_fonts/google_fonts.dart';

void main() {
  setUpAll(() {
    GoogleFonts.config.allowRuntimeFetching = false;
  });

  testWidgets('LaunchScreen shows Amorelle title, ALYPION mark, and transitions cleanly', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(
      MaterialApp(
        home: LaunchScreen(
          splashDuration: const Duration(milliseconds: 200),
          nextScreenBuilder: (_) => const Scaffold(
            body: Center(child: Text('GardenReady')),
          ),
        ),
      ),
    );

    expect(find.text('Amorelle'), findsOneWidget);
    expect(find.text('ALYPION'), findsOneWidget);
    expect(find.byType(Image), findsOneWidget);

    await tester.pump(const Duration(milliseconds: 260));
    await tester.pump(const Duration(milliseconds: 600));

    expect(find.text('GardenReady'), findsOneWidget);
  });
}
