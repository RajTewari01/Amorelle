import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:google_fonts/google_fonts.dart';

/// Full-screen splash overlay faithfully preserving the mobile_citadel_copy
/// Pacifico ink-wipe writing reveal and 2.5x easeInExpo zoom-through animation
/// over the floral canvas while preloading the live garden underneath.
class LaunchSplashOverlay extends StatefulWidget {
  const LaunchSplashOverlay({
    super.key,
    required this.isExiting,
    required this.isWaitingForWeb,
    this.exitDuration = const Duration(milliseconds: 500),
  });

  final bool isExiting;
  final bool isWaitingForWeb;
  final Duration exitDuration;

  @override
  State<LaunchSplashOverlay> createState() => _LaunchSplashOverlayState();
}

class _LaunchSplashOverlayState extends State<LaunchSplashOverlay>
    with SingleTickerProviderStateMixin {
  late final AnimationController _exitController;
  late final Animation<double> _overlayOpacity;

  @override
  void initState() {
    super.initState();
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
    if (widget.isExiting) {
      _exitController.forward();
    }
  }

  @override
  void didUpdateWidget(covariant LaunchSplashOverlay oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.isExiting && !oldWidget.isExiting) {
      _exitController.forward(from: 0);
    } else if (!widget.isExiting && oldWidget.isExiting) {
      _exitController.reverse();
    }
  }

  @override
  void dispose() {
    _exitController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return IgnorePointer(
      ignoring: widget.isExiting,
      child: FadeTransition(
        opacity: _overlayOpacity,
        child: Scaffold(
          backgroundColor: Colors.black,
          body: Stack(
            fit: StackFit.expand,
            children: [
              // 1. Floral splash wallpaper with subtle creeping zoom-in scale
              Image.asset(
                'assets/images/amorelle_splash.jpg',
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
                    // Subtle slide from left
                    .slideX(
                      begin: -0.05,
                      end: 0.0,
                      duration: 2000.ms,
                      curve: Curves.easeOutCubic,
                    )
                    // Signature ink-wipe writing reveal
                    .custom(
                      duration: 2000.ms,
                      curve: Curves.easeInOutCubic,
                      builder: (context, value, child) {
                        return ShaderMask(
                          blendMode: BlendMode.dstIn,
                          shaderCallback: (bounds) {
                            return LinearGradient(
                              colors: const [
                                Colors.black,
                                Colors.black87,
                                Colors.transparent,
                              ],
                              stops: const [0.0, 0.4, 1.0],
                              begin: Alignment(-2.0 + (value * 3.5), -0.2),
                              end: Alignment(-1.0 + (value * 3.5), 0.2),
                            ).createShader(bounds);
                          },
                          child: child,
                        );
                      },
                    )
                    // Signature zoom-through transition (1.0 -> 2.5 easeInExpo + fadeOut)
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

              // 4. Bottom Studio Branding ("ALYPION") - Crisp tracked typography
              Align(
                alignment: Alignment.bottomCenter,
                child: Padding(
                  padding: const EdgeInsets.only(bottom: 42),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(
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
                          .fadeIn(
                            delay: 1200.ms,
                            duration: 1000.ms,
                            curve: Curves.easeIn,
                          )
                          .then(delay: 400.ms)
                          .fadeOut(
                            duration: 600.ms,
                            curve: Curves.easeOut,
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
    );
  }
}
