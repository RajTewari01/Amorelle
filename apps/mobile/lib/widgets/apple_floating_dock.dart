import 'dart:ui';
import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

/// Apple Liquid Glass smoked-black rounded square dock anchored on the lower right.
///
/// Collapsed, it displays a translucent black rounded-square Home button.
/// Tapping transforms its height upwards to reveal Reload, Back, and Home (at bottom).
class AppleFloatingDock extends StatelessWidget {
  const AppleFloatingDock({
    super.key,
    required this.isExpanded,
    required this.isLoading,
    required this.loadProgress,
    required this.canGoBack,
    required this.onToggleExpanded,
    required this.onHome,
    required this.onBack,
    required this.onReload,
  });

  static const double dockWidth = 52;
  static const double collapsedHeight = 52;
  static const double expandedHeight = 182;

  final bool isExpanded;
  final bool isLoading;
  final double loadProgress;
  final bool canGoBack;
  final VoidCallback onToggleExpanded;
  final VoidCallback onHome;
  final VoidCallback onBack;
  final VoidCallback onReload;

  @override
  Widget build(BuildContext context) {
    final targetHeight = isExpanded ? expandedHeight : collapsedHeight;

    return Semantics(
      container: true,
      label: 'Navigation controls',
      child: DecoratedBox(
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(18),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withValues(alpha: 0.52),
              blurRadius: 24,
              offset: const Offset(0, 10),
            ),
            BoxShadow(
              color: Colors.black.withValues(alpha: 0.28),
              blurRadius: 8,
              offset: const Offset(0, 2),
            ),
          ],
        ),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(18),
          child: BackdropFilter(
            filter: ImageFilter.blur(sigmaX: 28, sigmaY: 28),
            child: AnimatedContainer(
              key: const Key('apple_floating_dock_container'),
              duration: const Duration(milliseconds: 340),
              curve: isExpanded ? Curves.easeOutCubic : Curves.easeInOutCubic,
              width: dockWidth,
              height: targetHeight,
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(18),
                gradient: LinearGradient(
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                  colors: [
                    Colors.black.withValues(alpha: 0.54),
                    Colors.black.withValues(alpha: 0.72),
                  ],
                ),
                border: Border.all(
                  color: Colors.white.withValues(alpha: 0.20),
                  width: 0.85,
                ),
              ),
              child: Stack(
                children: [
                  // Subtle top Apple specular sheen inside smoked black glass
                  Positioned(
                    top: 0,
                    left: 6,
                    right: 6,
                    height: 1,
                    child: DecoratedBox(
                      decoration: BoxDecoration(
                        gradient: LinearGradient(
                          colors: [
                            Colors.transparent,
                            Colors.white.withValues(alpha: 0.34),
                            Colors.transparent,
                          ],
                        ),
                      ),
                    ),
                  ),
                  AnimatedSwitcher(
                    duration: const Duration(milliseconds: 220),
                    switchInCurve: Curves.easeOut,
                    switchOutCurve: Curves.easeIn,
                    child: isExpanded
                        ? _ExpandedDockActions(
                            key: const ValueKey('dock_expanded'),
                            isLoading: isLoading,
                            canGoBack: canGoBack,
                            onHome: onHome,
                            onBack: onBack,
                            onReload: onReload,
                          )
                        : _CollapsedDockTrigger(
                            key: const ValueKey('dock_collapsed'),
                            isLoading: isLoading,
                            onTap: onToggleExpanded,
                          ),
                  ),
                  if (isLoading)
                    Positioned(
                      left: 10,
                      right: 10,
                      bottom: 4,
                      child: ClipRRect(
                        borderRadius: BorderRadius.circular(99),
                        child: Container(
                          height: 2.2,
                          color: Colors.white.withValues(alpha: 0.16),
                          alignment: Alignment.centerLeft,
                          child: AnimatedFractionallySizedBox(
                            duration: const Duration(milliseconds: 180),
                            widthFactor: loadProgress > 0.08 ? loadProgress.clamp(0.08, 1.0) : 0.28,
                            child: Container(
                              decoration: BoxDecoration(
                                gradient: LinearGradient(
                                  colors: [
                                    Colors.white.withValues(alpha: 0.95),
                                    Colors.white.withValues(alpha: 0.65),
                                  ],
                                ),
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _CollapsedDockTrigger extends StatelessWidget {
  const _CollapsedDockTrigger({
    super.key,
    required this.isLoading,
    required this.onTap,
  });

  final bool isLoading;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: Colors.transparent,
      child: InkWell(
        key: const Key('dock_toggle_button'),
        borderRadius: BorderRadius.circular(18),
        onTap: () {
          HapticFeedback.selectionClick();
          onTap();
        },
        child: SizedBox(
          width: AppleFloatingDock.dockWidth,
          height: AppleFloatingDock.collapsedHeight,
          child: Center(
            child: AnimatedSwitcher(
              duration: const Duration(milliseconds: 180),
              child: isLoading
                  ? const CupertinoActivityIndicator(
                      key: ValueKey('dock_loading_spinner'),
                      color: Colors.white,
                      radius: 9.5,
                    )
                  : const Icon(
                      CupertinoIcons.house_fill,
                      key: ValueKey('dock_home_glyph'),
                      color: Colors.white,
                      size: 21,
                    ),
            ),
          ),
        ),
      ),
    );
  }
}

class _ExpandedDockActions extends StatelessWidget {
  const _ExpandedDockActions({
    super.key,
    required this.isLoading,
    required this.canGoBack,
    required this.onHome,
    required this.onBack,
    required this.onReload,
  });

  final bool isLoading;
  final bool canGoBack;
  final VoidCallback onHome;
  final VoidCallback onBack;
  final VoidCallback onReload;

  @override
  Widget build(BuildContext context) {
    return OverflowBox(
      minHeight: AppleFloatingDock.expandedHeight,
      maxHeight: AppleFloatingDock.expandedHeight,
      alignment: Alignment.bottomCenter,
      child: Column(
        mainAxisAlignment: MainAxisAlignment.spaceEvenly,
        children: [
          _DockSegmentButton(
            buttonKey: const Key('dock_reload_button'),
            tooltip: 'Reload',
            icon: CupertinoIcons.arrow_clockwise,
            highlighted: true,
            showSpinner: isLoading,
            onTap: onReload,
          ),
          _HairlineDivider(),
          _DockSegmentButton(
            buttonKey: const Key('dock_back_button'),
            tooltip: 'Back',
            icon: CupertinoIcons.chevron_back,
            highlighted: canGoBack,
            onTap: onBack,
          ),
          _HairlineDivider(),
          _DockSegmentButton(
            buttonKey: const Key('dock_home_button'),
            tooltip: 'Home',
            icon: CupertinoIcons.house_fill,
            highlighted: true,
            onTap: onHome,
          ),
        ],
      ),
    );
  }
}

class _DockSegmentButton extends StatelessWidget {
  const _DockSegmentButton({
    required this.buttonKey,
    required this.tooltip,
    required this.icon,
    required this.highlighted,
    required this.onTap,
    this.showSpinner = false,
  });

  final Key buttonKey;
  final String tooltip;
  final IconData icon;
  final bool highlighted;
  final bool showSpinner;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final fg = highlighted ? Colors.white : Colors.white.withValues(alpha: 0.72);
    return Tooltip(
      message: tooltip,
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          key: buttonKey,
          borderRadius: BorderRadius.circular(14),
          onTap: () {
            HapticFeedback.lightImpact();
            onTap();
          },
          child: SizedBox(
            width: AppleFloatingDock.dockWidth,
            height: 56,
            child: Center(
              child: showSpinner
                  ? const CupertinoActivityIndicator(
                      color: Colors.white,
                      radius: 8.5,
                    )
                  : Icon(icon, color: fg, size: 20),
            ),
          ),
        ),
      ),
    );
  }
}

class _HairlineDivider extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Container(
      width: 28,
      height: 0.6,
      color: Colors.white.withValues(alpha: 0.16),
    );
  }
}
