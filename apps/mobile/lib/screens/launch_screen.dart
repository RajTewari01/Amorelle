import 'dart:ui';
import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:google_fonts/google_fonts.dart';

/// Full-screen Apple-editorial floral splash overlay layered over the preloading garden.
class LaunchSplashOverlay extends StatefulWidget {
  const LaunchSplashOverlay({
    super.key,
    required this.isExiting,
    required this.isWaitingForWeb,
    this.exitDuration = const Duration(milliseconds: 650),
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
  late final Animation<double> _titleScale;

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
        curve: const Interval(0.15, 1.0, curve: Curves.easeInOutCubic),
      ),
    );
    _titleScale = Tween<double>(begin: 1.0, end: 1.75).animate(
      CurvedAnimation(
        parent: _exitController,
        curve: Curves.easeInCubic,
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
          backgroundColor: const Color(0xFFF5ECF2),
          body: Stack(
            fit: StackFit.expand,
            children: [
              // 1. Watercolor floral canvas with calm Ken Burns breathing zoom
              Image.asset(
                'assets/images/amorelle_splash.jpg',
                fit: BoxFit.cover,
                width: double.infinity,
                height: double.infinity,
              )
                  .animate()
                  .scale(
                    begin: const Offset(1.0, 1.0),
                    end: const Offset(1.045, 1.045),
                    duration: 3400.ms,
                    curve: Curves.easeOutCubic,
                  ),

              // 2. Soft luminous pearl & petal veil preserving watercolor delicacy
              Positioned.fill(
                child: IgnorePointer(
                  child: DecoratedBox(
                    decoration: BoxDecoration(
                      gradient: LinearGradient(
                        begin: Alignment.topCenter,
                        end: Alignment.bottomCenter,
                        colors: [
                          const Color(0xFFFDF7FA).withValues(alpha: 0.34),
                          const Color(0xFFFAF0F5).withValues(alpha: 0.16),
                          Colors.transparent,
                          const Color(0xFF2B0A1D).withValues(alpha: 0.14),
                        ],
                        stops: const [0.0, 0.32, 0.68, 1.0],
                      ),
                    ),
                  ),
                ),
              ),

              // 3. Brand Title ("Amorelle") with ink-wipe reveal & graceful zoom-out
              Align(
                alignment: const Alignment(0, -0.26),
                child: ScaleTransition(
                  scale: _titleScale,
                  child: Text(
                    'Amorelle',
                    textAlign: TextAlign.center,
                    style: GoogleFonts.pacifico(
                      fontSize: 54,
                      fontWeight: FontWeight.w400,
                      color: const Color(0xFF4B0928),
                      letterSpacing: 1.5,
                      shadows: [
                        Shadow(
                          color: Colors.white.withValues(alpha: 0.94),
                          blurRadius: 14,
                        ),
                        Shadow(
                          color: Colors.white.withValues(alpha: 0.78),
                          blurRadius: 28,
                        ),
                        Shadow(
                          color: const Color(0xFFDB2777).withValues(alpha: 0.24),
                          offset: const Offset(0, 4),
                          blurRadius: 22,
                        ),
                      ],
                    ),
                  )
                      .animate()
                      .slideX(
                        begin: -0.04,
                        end: 0.0,
                        duration: 1800.ms,
                        curve: Curves.easeOutCubic,
                      )
                      .custom(
                        duration: 1800.ms,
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
                      ),
                ),
              ),

              // 4. Apple Cupertino frosted studio capsule & preloading status
              SafeArea(
                child: Align(
                  alignment: Alignment.bottomCenter,
                  child: Padding(
                    padding: const EdgeInsets.only(bottom: 30),
                    child: ClipRRect(
                      borderRadius: BorderRadius.circular(999),
                      child: BackdropFilter(
                        filter: ImageFilter.blur(sigmaX: 16, sigmaY: 16),
                        child: AnimatedContainer(
                          duration: const Duration(milliseconds: 280),
                          padding: EdgeInsets.symmetric(
                            horizontal: widget.isWaitingForWeb ? 18 : 20,
                            vertical: 9,
                          ),
                          decoration: BoxDecoration(
                            borderRadius: BorderRadius.circular(999),
                            color: Colors.white.withValues(alpha: 0.52),
                            border: Border.all(
                              color: Colors.white.withValues(alpha: 0.72),
                              width: 1.0,
                            ),
                            boxShadow: [
                              BoxShadow(
                                color: const Color(0xFF4B0928).withValues(alpha: 0.10),
                                blurRadius: 20,
                                offset: const Offset(0, 6),
                              ),
                            ],
                          ),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Text(
                                'ALYPION',
                                style: GoogleFonts.inter(
                                  fontSize: 12,
                                  fontWeight: FontWeight.w600,
                                  color: const Color(0xFF4B0928),
                                  letterSpacing: 6.0,
                                ),
                              ),
                              if (widget.isWaitingForWeb) ...[
                                const SizedBox(width: 10),
                                const CupertinoActivityIndicator(
                                  radius: 7,
                                  color: Color(0xFF7E0A2F),
                                ),
                              ],
                            ],
                          ),
                        ),
                      ),
                    )
                        .animate()
                        .fadeIn(delay: 900.ms, duration: 800.ms, curve: Curves.easeOut),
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
