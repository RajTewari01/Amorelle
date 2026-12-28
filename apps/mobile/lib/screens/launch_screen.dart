import 'dart:async';
import 'dart:math' as math;
import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

/// Full-screen splash overlay reproducing the exact calligraphy wipe reveal,
/// velvet wine depth, and 50x easeInExpo zoom-through from mobile_client_v2
/// over the floral backdrop while preloading the 3D garden underneath.
class LaunchSplashOverlay extends StatefulWidget {
  const LaunchSplashOverlay({
    super.key,
    required this.isExiting,
    required this.isWaitingForWeb,
    required this.onReadyToReveal,
    this.sequenceDuration = const Duration(milliseconds: 4200),
    this.exitTriggerFraction = 0.86,
    this.exitDuration = const Duration(milliseconds: 500),
  });

  final bool isExiting;
  final bool isWaitingForWeb;
  final VoidCallback onReadyToReveal;
  final Duration sequenceDuration;
  final double exitTriggerFraction;
  final Duration exitDuration;

  @override
  State<LaunchSplashOverlay> createState() => _LaunchSplashOverlayState();
}

class _LaunchSplashOverlayState extends State<LaunchSplashOverlay>
    with TickerProviderStateMixin {
  late final AnimationController _sequenceController;
  late final AnimationController _exitController;
  late final Animation<double> _overlayOpacity;

  late final Animation<double> _bgScale;
  late final Animation<Offset> _titleSlide;
  late final Animation<double> _titleWipe;
  late final Animation<double> _titleZoom;
  late final Animation<double> _titleFadeOut;
  late final Animation<double> _studioFadeIn;
  late final Animation<double> _studioFadeOut;

  Timer? _fontTimeoutTimer;
  bool _sequenceStarted = false;
  bool _notifiedReveal = false;

  @override
  void initState() {
    super.initState();

    _sequenceController = AnimationController(
      vsync: this,
      duration: widget.sequenceDuration,
    );

    // Notify right as the 50x easeInExpo zoom-through bursts open (~3600ms), matching mobile_client_v2
    _sequenceController.addListener(() {
      if (!_notifiedReveal &&
          _sequenceController.value >= widget.exitTriggerFraction &&
          mounted) {
        _notifiedReveal = true;
        widget.onReadyToReveal();
      }
    });

    _sequenceController.addStatusListener((status) {
      if (status == AnimationStatus.completed && !_notifiedReveal && mounted) {
        _notifiedReveal = true;
        widget.onReadyToReveal();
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

    // Matches mobile_client_v2 exact intervals on 4200ms span:
    // 0.000 -> 0.476 (2000ms): slideX (-0.05 -> 0.0)
    // 0.000 -> 0.595 (2500ms): razor-sharp ink pen ShaderMask wipe
    // 0.595 -> 0.714 (500ms):  hold
    // 0.714 -> 1.000 (1200ms): scale 1.0 -> 50.0 (easeInExpo) + fadeOut (1000ms, easeInQuad)
    // 0.357 -> 0.595 (1500..2500ms): ALYPION fadeIn; 0.595 -> 0.738: fadeOut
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
        curve: const Interval(0.0, 0.476, curve: Curves.easeOutCubic),
      ),
    );

    _titleWipe = Tween<double>(begin: 0.0, end: 1.0).animate(
      CurvedAnimation(
        parent: _sequenceController,
        curve: const Interval(0.0, 0.595, curve: Curves.easeInOutCubic),
      ),
    );

    _titleZoom = Tween<double>(begin: 1.0, end: 50.0).animate(
      CurvedAnimation(
        parent: _sequenceController,
        curve: const Interval(0.714, 1.0, curve: Curves.easeInExpo),
      ),
    );

    _titleFadeOut = Tween<double>(begin: 1.0, end: 0.0).animate(
      CurvedAnimation(
        parent: _sequenceController,
        curve: const Interval(0.714, 0.952, curve: Curves.easeInQuad),
      ),
    );

    _studioFadeIn = Tween<double>(begin: 0.0, end: 1.0).animate(
      CurvedAnimation(
        parent: _sequenceController,
        curve: const Interval(0.357, 0.595, curve: Curves.easeIn),
      ),
    );

    _studioFadeOut = Tween<double>(begin: 1.0, end: 0.0).animate(
      CurvedAnimation(
        parent: _sequenceController,
        curve: const Interval(0.595, 0.738, curve: Curves.easeOut),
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

    _fontTimeoutTimer = Timer(const Duration(milliseconds: 550), _beginSequence);
    try {
      await GoogleFonts.pendingFonts([
        GoogleFonts.pacifico(),
        GoogleFonts.inter(),
      ]);
    } catch (_) {
      // Proceed smoothly on offline launch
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
            backgroundColor: const Color(0xFF070103),
            body: Stack(
              fit: StackFit.expand,
              children: [
                // 1. Floral splash canvas with gentle creeping zoom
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

                // 2. Signature velvet wine scrim gradient matching mobile_client_v2 tones
                Positioned.fill(
                  child: IgnorePointer(
                    child: DecoratedBox(
                      decoration: BoxDecoration(
                        gradient: LinearGradient(
                          begin: Alignment.topCenter,
                          end: Alignment.bottomCenter,
                          colors: [
                            const Color(0xFF0D0206).withValues(alpha: 0.42),
                            const Color(0xFF781939).withValues(alpha: 0.48),
                            const Color(0xFF070103).withValues(alpha: 0.72),
                          ],
                          stops: const [0.0, 0.5, 1.0],
                        ),
                      ),
                    ),
                  ),
                ),

                // 3. Center Pacifico Calligraphy ("Amorelle") - mobile_client_v2 ink wipe + 50x zoom
                Center(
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
                                return LinearGradient(
                                  colors: const [
                                    Colors.black,
                                    Colors.black87,
                                    Colors.transparent,
                                  ],
                                  stops: const [0.0, 0.1, 1.0],
                                  begin: Alignment(-1.5 + (wipeProgress * 2.5), 0.0),
                                  end: Alignment(-1.4 + (wipeProgress * 2.5), 0.0),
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
                        style: GoogleFonts.pacifico(
                          fontSize: 56,
                          fontWeight: FontWeight.w400,
                          color: Colors.white,
                          letterSpacing: 2.0,
                          shadows: [
                            Shadow(
                              color: const Color(0xFF090909).withValues(alpha: 0.6),
                              blurRadius: 14,
                              offset: const Offset(0, 3),
                            ),
                            Shadow(
                              color: const Color(0xFF781939).withValues(alpha: 0.35),
                              blurRadius: 28,
                              offset: const Offset(0, 1),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                ),

                // 4. Bottom Studio Signature ("ALYPION") matching mobile_client_v2
                Align(
                  alignment: Alignment.bottomCenter,
                  child: Padding(
                    padding: const EdgeInsets.only(bottom: 40),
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
                              fontSize: 12,
                              fontWeight: FontWeight.w500,
                              color: Colors.white.withValues(alpha: 0.85),
                              letterSpacing: 8.0,
                              shadows: [
                                Shadow(
                                  color: const Color(0xFF090909).withValues(alpha: 0.7),
                                  blurRadius: 8,
                                  offset: const Offset(0, 1),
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
