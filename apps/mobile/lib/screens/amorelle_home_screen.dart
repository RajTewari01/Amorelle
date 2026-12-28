import 'dart:async';
import 'dart:ui';
import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:google_fonts/google_fonts.dart';
import '../widgets/apple_floating_dock.dart';
import '../widgets/garden_web_surface.dart';
import 'launch_screen.dart';

const String kAmorelleWebUrl = 'https://loveapp-weld.vercel.app/';

class AmorelleHomeScreen extends StatefulWidget {
  const AmorelleHomeScreen({
    super.key,
    this.initialUrl = kAmorelleWebUrl,
    this.showSplash = true,
    this.splashMinDuration = const Duration(milliseconds: 3750),
    this.splashMaxWait = const Duration(milliseconds: 9500),
    this.splashExitDuration = const Duration(milliseconds: 500),
    this.webControllerFactory,
  });

  final String initialUrl;
  final bool showSplash;
  final Duration splashMinDuration;
  final Duration splashMaxWait;
  final Duration splashExitDuration;
  final GardenWebControllerFactory? webControllerFactory;

  @override
  State<AmorelleHomeScreen> createState() => _AmorelleHomeScreenState();
}

class _AmorelleHomeScreenState extends State<AmorelleHomeScreen> {
  late final GardenWebController _web;

  double _loadProgress = 0.0;
  bool _isLoading = true;
  bool _hasError = false;
  bool _canGoBack = false;
  bool _dockExpanded = false;

  bool _splashSequenceComplete = false;
  bool _initialPageLoaded = false;
  bool _splashTimedOut = false;
  bool _splashExiting = false;
  late bool _splashMounted;
  double _lastSafeTop = -1;
  double _lastSafeBottom = -1;

  Timer? _maxWaitTimer;
  Timer? _exitCleanupTimer;

  @override
  void initState() {
    super.initState();
    _splashMounted = widget.showSplash;

    final factory = widget.webControllerFactory ?? RealGardenWebController.new;
    _web = factory(
      initialUrl: widget.initialUrl,
      onProgress: _handleProgress,
      onPageStarted: _handlePageStarted,
      onPageFinished: _handlePageFinished,
      onUrlChanged: _handleUrlChanged,
      onMainFrameError: _handleMainFrameError,
    );

    if (widget.showSplash) {
      _maxWaitTimer = Timer(widget.splashMaxWait, () {
        if (!mounted) return;
        setState(() {
          _splashTimedOut = true;
          _splashSequenceComplete = true;
        });
        _evaluateSplashDismiss();
      });
    } else {
      _splashSequenceComplete = true;
    }
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final padding = MediaQuery.viewPaddingOf(context);
    if (padding.top != _lastSafeTop || padding.bottom != _lastSafeBottom) {
      _lastSafeTop = padding.top;
      _lastSafeBottom = padding.bottom;
      _web.updateSafeInsets(padding.top, padding.bottom);
    }
  }

  @override
  void dispose() {
    _maxWaitTimer?.cancel();
    _exitCleanupTimer?.cancel();
    _web.dispose();
    super.dispose();
  }

  void _handleProgress(double progress) {
    if (!mounted) return;
    setState(() {
      _loadProgress = progress;
    });
  }

  void _handlePageStarted() {
    if (!mounted) return;
    setState(() {
      _isLoading = true;
      _hasError = false;
    });
  }

  Future<void> _handlePageFinished(String _) async {
    final backAvailable = await _web.canGoBack();
    if (!mounted) return;
    setState(() {
      _isLoading = false;
      _loadProgress = 1.0;
      _canGoBack = backAvailable;
      _initialPageLoaded = true;
    });
    _evaluateSplashDismiss();
  }

  Future<void> _handleUrlChanged(String? _) async {
    final backAvailable = await _web.canGoBack();
    if (!mounted) return;
    setState(() {
      _canGoBack = backAvailable;
    });
  }

  void _handleMainFrameError() {
    if (!mounted) return;
    setState(() {
      _isLoading = false;
      _hasError = true;
      _initialPageLoaded = true;
    });
    _evaluateSplashDismiss();
  }

  void _handleSplashSequenceComplete() {
    if (!mounted || _splashSequenceComplete) return;
    setState(() {
      _splashSequenceComplete = true;
    });
    _evaluateSplashDismiss();
  }

  void _evaluateSplashDismiss() {
    if (!_splashMounted || _splashExiting) return;
    final webDoneOrFallback = _initialPageLoaded || _hasError || _splashTimedOut;
    if (_splashSequenceComplete && webDoneOrFallback) {
      setState(() {
        _splashExiting = true;
      });
      _exitCleanupTimer = Timer(widget.splashExitDuration, () {
        if (!mounted) return;
        setState(() {
          _splashMounted = false;
        });
      });
    }
  }

  Future<void> _toggleDock() async {
    final opening = !_dockExpanded;
    setState(() {
      _dockExpanded = opening;
    });
    if (opening) {
      final backAvailable = await _web.canGoBack();
      if (mounted) {
        setState(() => _canGoBack = backAvailable);
      }
    }
  }

  Future<void> _goHome() async {
    setState(() {
      _dockExpanded = false;
      _hasError = false;
      _isLoading = true;
      _loadProgress = 0.08;
    });
    await _web.loadHome(widget.initialUrl);
  }

  Future<void> _goBack() async {
    setState(() {
      _dockExpanded = false;
    });
    await _web.goBack();
    final backAvailable = await _web.canGoBack();
    if (!mounted) return;
    setState(() {
      _canGoBack = backAvailable;
    });
  }

  Future<void> _reloadPage() async {
    setState(() {
      _dockExpanded = false;
      _hasError = false;
      _isLoading = true;
      _loadProgress = 0.08;
    });
    await _web.reload();
  }

  @override
  Widget build(BuildContext context) {
    return AnnotatedRegion<SystemUiOverlayStyle>(
      value: SystemUiOverlayStyle.light.copyWith(
        statusBarColor: Colors.transparent,
        systemNavigationBarColor: Colors.transparent,
      ),
      child: PopScope(
        canPop: false,
        onPopInvokedWithResult: (didPop, _) async {
          if (didPop) return;
          if (_dockExpanded) {
            setState(() => _dockExpanded = false);
            return;
          }
          if (await _web.canGoBack()) {
            await _web.goBack();
            final backAvailable = await _web.canGoBack();
            if (mounted) setState(() => _canGoBack = backAvailable);
          } else if (context.mounted) {
            Navigator.of(context).maybePop();
          }
        },
        child: Scaffold(
          backgroundColor: const Color(0xFF070105),
          body: Stack(
            fit: StackFit.expand,
            children: [
              // Base layer: Preloads from t=0ms concurrently with splash
              if (_hasError)
                _OfflineGardenView(onRetry: _reloadPage)
              else
                Positioned.fill(child: _web.buildView()),

              // Subtle top Apple load bar once splash clears
              if ((!_splashMounted || _splashExiting) && !_hasError && _isLoading)
                Positioned(
                  top: 0,
                  left: 0,
                  right: 0,
                  child: SafeArea(
                    bottom: false,
                    child: LinearProgressIndicator(
                      value: _loadProgress > 0.04 && _loadProgress < 1.0 ? _loadProgress : null,
                      minHeight: 2.2,
                      backgroundColor: Colors.transparent,
                      valueColor: const AlwaysStoppedAnimation<Color>(Color(0xFFF472B6)),
                    ),
                  ),
                ),

              // Transparent tap barrier to collapse dock cleanly
              if (_dockExpanded && (!_splashMounted || _splashExiting))
                Positioned.fill(
                  child: GestureDetector(
                    key: const Key('dock_outside_barrier'),
                    behavior: HitTestBehavior.translucent,
                    onTap: () => setState(() => _dockExpanded = false),
                    child: const SizedBox.expand(),
                  ),
                ),

              // Floating Apple rounded-square dock anchored down in the bottom-right corner
              if (!_splashMounted || _splashExiting)
                Positioned(
                  right: 14,
                  bottom: 16,
                  child: SafeArea(
                    top: false,
                    child: AnimatedOpacity(
                      duration: const Duration(milliseconds: 280),
                      opacity: _splashMounted && !_splashExiting ? 0.0 : 1.0,
                      child: AppleFloatingDock(
                        isExpanded: _dockExpanded,
                        isLoading: _isLoading,
                        loadProgress: _loadProgress,
                        canGoBack: _canGoBack,
                        onToggleExpanded: _toggleDock,
                        onHome: _goHome,
                        onBack: _goBack,
                        onReload: _reloadPage,
                      ),
                    ),
                  ),
                ),

              // Top layer: Floral splash overlay with deterministic Pacifico writing & 2.5x zoom-through
              if (_splashMounted)
                LaunchSplashOverlay(
                  isExiting: _splashExiting,
                  isWaitingForWeb: _splashSequenceComplete && !_initialPageLoaded && !_splashExiting,
                  onSequenceComplete: _handleSplashSequenceComplete,
                  sequenceDuration: widget.splashMinDuration,
                  exitDuration: widget.splashExitDuration,
                ),
            ],
          ),
        ),
      ),
    );
  }
}

class _OfflineGardenView extends StatelessWidget {
  const _OfflineGardenView({required this.onRetry});

  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: const BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [
            Color(0xFF170912),
            Color(0xFF070105),
          ],
        ),
      ),
      child: Center(
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 28),
          child: ClipRRect(
            borderRadius: BorderRadius.circular(28),
            child: BackdropFilter(
              filter: ImageFilter.blur(sigmaX: 24, sigmaY: 24),
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 28, vertical: 30),
                decoration: BoxDecoration(
                  color: Colors.white.withValues(alpha: 0.08),
                  borderRadius: BorderRadius.circular(28),
                  border: Border.all(color: Colors.white.withValues(alpha: 0.16)),
                ),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    ClipRRect(
                      borderRadius: BorderRadius.circular(20),
                      child: Image.asset(
                        'assets/app_icon.png',
                        width: 76,
                        height: 76,
                        fit: BoxFit.cover,
                      ),
                    ),
                    const SizedBox(height: 16),
                    Text(
                      'Amorelle',
                      style: GoogleFonts.pacifico(
                        fontSize: 32,
                        color: Colors.white,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(
                          CupertinoIcons.wifi_slash,
                          size: 16,
                          color: Colors.white.withValues(alpha: 0.72),
                        ),
                        const SizedBox(width: 6),
                        Flexible(
                          child: Text(
                            'Connect to enter the 3D Flower Garden',
                            textAlign: TextAlign.center,
                            style: GoogleFonts.inter(
                              fontSize: 13.5,
                              fontWeight: FontWeight.w500,
                              color: Colors.white.withValues(alpha: 0.78),
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 22),
                    CupertinoButton.filled(
                      borderRadius: BorderRadius.circular(999),
                      padding: const EdgeInsets.symmetric(horizontal: 28, vertical: 12),
                      onPressed: onRetry,
                      child: const Text('Try Again'),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
