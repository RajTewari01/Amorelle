import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:google_fonts/google_fonts.dart';
import 'amorelle_home_screen.dart';

class LaunchScreen extends StatefulWidget {
  const LaunchScreen({
    super.key,
    this.splashDuration = const Duration(milliseconds: 3600),
    this.nextScreenBuilder,
  });

  final Duration splashDuration;
  final WidgetBuilder? nextScreenBuilder;

  @override
  State<LaunchScreen> createState() => _LaunchScreenState();
}

class _LaunchScreenState extends State<LaunchScreen> {
  Timer? _bootTimer;

  @override
  void initState() {
    super.initState();
    _startBootSequence();
  }

  @override
  void dispose() {
    _bootTimer?.cancel();
    super.dispose();
  }

  void _startBootSequence() {
    // Matches mobile_citadel_copy: Ink-wipe reveal (2s) -> Hold (0.5s) -> Zoom-through (~3.6s)
    _bootTimer = Timer(widget.splashDuration, () {
      if (mounted) {
        _navigateToHome();
      }
    });
  }

  void _navigateToHome() {
    if (!mounted) return;
    final builder = widget.nextScreenBuilder ?? (_) => const AmorelleHomeScreen();
    Navigator.of(context).pushReplacement(
      PageRouteBuilder<void>(
        pageBuilder: (context, animation, secondaryAnimation) => builder(context),
        transitionsBuilder: (context, animation, secondaryAnimation, child) {
          return FadeTransition(opacity: animation, child: child);
        },
        transitionDuration: const Duration(milliseconds: 500),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black,
      body: Stack(
        fit: StackFit.expand,
        children: [
          // 1. Mobile Citadel Copy Splash Wallpaper with subtle creeping scale
          Image.asset(
            'assets/images/gengar_squad_splash.jpg',
            fit: BoxFit.cover,
            width: double.infinity,
            height: double.infinity,
          )
              .animate()
              .scale(
                begin: const Offset(1.0, 1.0),
                end: const Offset(1.05, 1.05),
                duration: 3600.ms,
                curve: Curves.easeOutCubic,
              ),

          // 2. High-contrast atmospheric gradient vignette for font visibility
          Positioned.fill(
            child: IgnorePointer(
              child: DecoratedBox(
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.topCenter,
                    end: Alignment.bottomCenter,
                    colors: [
                      Colors.transparent,
                      Colors.black.withValues(alpha: 0.35),
                      Colors.transparent,
                      Colors.black.withValues(alpha: 0.85),
                    ],
                    stops: const [0.0, 0.50, 0.75, 1.0],
                  ),
                ),
              ),
            ),
          ),

          // 3. Main Brand Title ("Amorelle") - Exact Center with Pacifico & Glow Reveal
          Align(
            alignment: Alignment.center,
            child: Text(
              'Amorelle',
              textAlign: TextAlign.center,
              style: GoogleFonts.pacifico(
                fontSize: 56,
                fontWeight: FontWeight.w400,
                color: Colors.white,
                letterSpacing: 2.0,
                shadows: [
                  const Shadow(
                    color: Colors.black,
                    offset: Offset(0, 3),
                    blurRadius: 10,
                  ),
                  const Shadow(
                    color: Colors.black,
                    offset: Offset(0, -2),
                    blurRadius: 6,
                  ),
                  const Shadow(
                    color: Colors.black,
                    offset: Offset(-2, 0),
                    blurRadius: 6,
                  ),
                  const Shadow(
                    color: Colors.black,
                    offset: Offset(2, 0),
                    blurRadius: 6,
                  ),
                  Shadow(
                    color: const Color(0xFFE9D5FF).withValues(alpha: 0.95),
                    blurRadius: 20,
                  ),
                  Shadow(
                    color: const Color(0xFFA855F7).withValues(alpha: 0.85),
                    blurRadius: 40,
                  ),
                  Shadow(
                    color: const Color(0xFF7E22CE).withValues(alpha: 0.70),
                    blurRadius: 70,
                  ),
                ],
              ),
            )
                .animate()
                .slideX(
                  begin: -0.05,
                  end: 0.0,
                  duration: 2000.ms,
                  curve: Curves.easeOutCubic,
                )
                .custom(
                  duration: 2000.ms,
                  curve: Curves.easeInOutCubic,
                  builder: (context, value, child) {
                    return ShaderMask(
                      blendMode: BlendMode.dstIn,
                      shaderCallback: (bounds) {
                        return LinearGradient(
                          colors: const [Colors.black, Colors.black87, Colors.transparent],
                          stops: const [0.0, 0.4, 1.0],
                          begin: Alignment(-2.0 + (value * 3.5), -0.2),
                          end: Alignment(-1.0 + (value * 3.5), 0.2),
                        ).createShader(bounds);
                      },
                      child: child,
                    );
                  },
                )
                .then(delay: 500.ms)
                .scale(
                  duration: 1200.ms,
                  curve: Curves.easeInExpo,
                  begin: const Offset(1, 1),
                  end: const Offset(2.5, 2.5),
                )
                .fadeOut(
                  duration: 1000.ms,
                  curve: Curves.easeInQuad,
                ),
          ),

          // 4. Bottom Studio Branding ("ALYPION")
          Align(
            alignment: Alignment.bottomCenter,
            child: Padding(
              padding: const EdgeInsets.only(bottom: 42),
              child: Text(
                'ALYPION',
                style: GoogleFonts.inter(
                  fontSize: 13,
                  fontWeight: FontWeight.w600,
                  color: Colors.white,
                  letterSpacing: 8.0,
                  shadows: [
                    const Shadow(
                      color: Colors.black,
                      offset: Offset(0, 2),
                      blurRadius: 6,
                    ),
                    Shadow(
                      color: const Color(0xFFA855F7).withValues(alpha: 0.8),
                      blurRadius: 14,
                    ),
                  ],
                ),
              )
                  .animate()
                  .fadeIn(delay: 1200.ms, duration: 1000.ms, curve: Curves.easeIn)
                  .then(delay: 400.ms)
                  .fadeOut(duration: 600.ms, curve: Curves.easeOut),
            ),
          ),
        ],
      ),
    );
  }
}
