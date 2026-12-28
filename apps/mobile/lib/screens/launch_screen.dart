import 'dart:async';
import 'dart:math' as math;
import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

/// Dedicated full-screen splash overlay driving the exact mobile_citadel_copy
/// Pacifico calligraphy ink-wipe reveal (2000ms) -> hold (500ms) ->
/// massive 2.5x easeInExpo zoom-through (1200ms) over the floral canvas.
class LaunchSplashOverlay extends StatefulWidget {
  const LaunchSplashOverlay({
    super.key,
    required this.isExiting,
    required this.isWaitingForWeb,
    required this.onSequenceComplete,
    this.sequenceDuration = const Duration(milliseconds: 3750),
    this.exitDuration = const Duration(milliseconds: 500),
  });

  final bool isExiting;
  final bool isWaitingForWeb;
  final VoidCallback onSequenceComplete;
  final Duration sequenceDuration;
  final Duration exitDuration;

  @override
  State<LaunchSplashOverlay> createState() => _LaunchSplashOverlayState();
}

class _LaunchSplashOverlayState extends State<LaunchSplashOverlay>
    with TickerProviderStateMixin {
  late final AnimationController _sequenceController;
  late final AnimationController _exitController;
  late final Animation<double> _overlayOpacity;

  // Background Ken Burns scale (1.0 -> 1.05 over full sequence)
  late final Animation<double> _bgScale;

  // Calligraphy writing reveal + hold + 2.5x zoom-through
  late final Animation<Offset> _titleSlide;
  late final Animation<double> _titleWipe;
  late final Animation<double> _titleZoom;
  late final Animation<double> _titleFadeOut;

  // Bottom studio mark ALYPION
  late final Animation<double> _studioFadeIn;
  late final Animation<double> _studioFadeOut;

  Timer? _fontTimeoutTimer;
  bool _sequenceStarted = false;

  @override
  void initState() {
    super.initState();

    _sequenceController = AnimationController(
      vsync: this,
      duration: widget.sequenceDuration,
    );

    _sequenceController.addStatusListener((status) {
      if (status == AnimationStatus.completed && mounted) {
        widget.onSequenceComplete();
      }
    });

    _exitController = AnimationController(
      vsync: this,
      duration: widget.exitDuration,
    );

    _overlayOpacity = Tween<double>(begin: 1.0, end: 0.0).animate(
      CurvedAnimation(
        parent: _exitController,
        curve: Curves.easeOut,
      ),
    );

    // 3750ms timeline ratios matching mobile_citadel_copy down to millisecond feel:
    // 0.000 -> 0.533 : 0..2000ms ink-wipe writing reveal & gentle left-to-center slide
    // 0.533 -> 0.667 : 2000..2500ms glowing calligraphy hold (500ms)
    // 0.667 -> 0.987 : 2500..3700ms easeInExpo 1.0 -> 2.5 zoom-through + fadeOut (1200ms)
    _bgScale = Tween<double>(begin: 1.0, end: 1.05).animate(
      CurvedAnimation(
        parent: _sequenceController,
        curve: Curves.easeOutCubic,
      ),
    );

    _titleSlide = Tween<Offset>(
      begin: const Offset(-0.05, 0.0),
      end: Offset.zero,
    ).animate(
      CurvedAnimation(
        parent: _sequenceController,
        curve: const Interval(0.0, 0.533, curve: Curves.easeOutCubic),
      ),
    );

    _titleWipe = Tween<double>(begin: 0.0, end: 1.0).animate(
      CurvedAnimation(
        parent: _sequenceController,
        curve: const Interval(0.0, 0.533, curve: Curves.easeInOutCubic),
      ),
    );

    _titleZoom = Tween<double>(begin: 1.0, end: 2.5).animate(
      CurvedAnimation(
        parent: _sequenceController,
        curve: const Interval(0.667, 0.987, curve: Curves.easeInExpo),
      ),
    );

    _titleFadeOut = Tween<double>(begin: 1.0, end: 0.0).animate(
      CurvedAnimation(
        parent: _sequenceController,
        curve: const Interval(0.667, 0.933, curve: Curves.easeInQuad),
      ),
    );

    _studioFadeIn = Tween<double>(begin: 0.0, end: 1.0).animate(
      CurvedAnimation(
        parent: _sequenceController,
        curve: const Interval(0.320, 0.587, curve: Curves.easeIn),
      ),
    );

    _studioFadeOut = Tween<double>(begin: 1.0, end: 0.0).animate(
      CurvedAnimation(
        parent: _sequenceController,
        curve: const Interval(0.693, 0.853, curve: Curves.easeOut),
      ),
    );

    _prepareFontsAndStart();

    if (widget.isExiting) {
      _exitController.forward();
    }
  }

  Future<void> _prepareFontsAndStart() async {
    if (!GoogleFonts.config.allowRuntimeFetching) {
      _beginSequence();
      return;
    }

    // Cap wait so calligraphy starts cleanly in Pacifico without blocking offline cold start
    _fontTimeoutTimer = Timer(const Duration(milliseconds: 550), _beginSequence);
    try {
      await GoogleFonts.pendingFonts([
        GoogleFonts.pacifico(),
        GoogleFonts.inter(),
      ]);
    } catch (_) {
      // Fall through cleanly on offline start
    }
    _beginSequence();
  }

  void _beginSequence() {
    if (!mounted || _sequenceStarted) return;
    _sequenceStarted = true;
    _fontTimeoutTimer?.cancel();
    _sequenceController.forward(from: 0.0);
  }

  @override
  void didUpdateWidget(covariant LaunchSplashOverlay oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.isExiting && !oldWidget.isExiting) {
      _exitController.forward(from: 0.0);
    } else if (!widget.isExiting && oldWidget.isExiting) {
      _exitController.reverse();
    }
  }

  @override
  void dispose() {
    _fontTimeoutTimer?.cancel();
    _sequenceController.dispose();
    _exitController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return RepaintBoundary(
      child: IgnorePointer(
        ignoring: widget.isExiting,
        child: FadeTransition(
          opacity: _overlayOpacity,
          child: Scaffold(
            backgroundColor: Colors.black,
            body: Stack(
              fit: StackFit.expand,
              children: [
                // 1. Floral splash wallpaper with subtle creeping zoom-in scale
                AnimatedBuilder(
                  animation: _bgScale,
                  builder: (context, child) {
                    return Transform.scale(
                      scale: _bgScale.value,
                      child: child,
                    );
                  },
                  child: Image.asset(
                    'assets/images/amorelle_splash.jpg',
                    fit: BoxFit.cover,
                    width: double.infinity,
                    height: double.infinity,
                  ),
                ),

                // 2. High-contrast atmospheric gradient vignette for white neon calligraphy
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

                // 3. Main Brand Title ("Amorelle") - Exact center Pacifico ink-wipe + 2.5x zoom-in
                Align(
                  alignment: Alignment.center,
                  child: AnimatedBuilder(
                    animation: _sequenceController,
                    builder: (context, child) {
                      final wipeProgress = _titleWipe.value;
                      final zoomScale = _titleZoom.value;
                      final opacity = _sequenceStarted ? _titleFadeOut.value.clamp(0.0, 1.0) : 0.0;

                      return Opacity(
                        opacity: opacity,
                        child: Transform.scale(
                          scale: zoomScale,
                          child: SlideTransition(
                            position: _titleSlide,
                            child: ShaderMask(
                              blendMode: BlendMode.dstIn,
                              shaderCallback: (bounds) {
                                final travel = wipeProgress * 3.5;
                                return LinearGradient(
                                  colors: const [
                                    Colors.black,
                                    Colors.black87,
                                    Colors.transparent,
                                  ],
                                  stops: const [0.0, 0.4, 1.0],
                                  begin: Alignment(-2.0 + travel, -0.2),
                                  end: Alignment(-1.0 + travel, 0.2),
                                ).createShader(bounds);
                              },
                              child: child,
                            ),
                          ),
                        ),
                      );
                    },
                    child: Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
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
                      ),
                    ),
                  ),
                ),

                // 4. Bottom Studio Branding ("ALYPION") - Crisp tracked typography
                Align(
                  alignment: Alignment.bottomCenter,
                  child: Padding(
                    padding: const EdgeInsets.only(bottom: 42),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        AnimatedBuilder(
                          animation: _sequenceController,
                          builder: (context, child) {
                            final studioOpacity = math.min(
                              _studioFadeIn.value,
                              _studioFadeOut.value,
                            );
                            return Opacity(
                              opacity: _sequenceStarted ? studioOpacity.clamp(0.0, 1.0) : 0.0,
                              child: child,
                            );
                          },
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
                          ),
                        ),
                        if (widget.isWaitingForWeb) ...[
                          const SizedBox(height: 12),
                          const CupertinoActivityIndicator(
                            radius: 9,
                            color: Colors.white,
                          ),
                        ],
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
