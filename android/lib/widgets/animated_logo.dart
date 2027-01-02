import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../core/theme.dart';

/// Smooth, multi-stage animated vector logo for Time Matter Digital Finance:
/// - Soft radial glow breathing in behind the emblem
/// - Outer orange crescent clock arc sweeping in smoothly
/// - Inner metallic arcs drawing in gracefully
/// - Ticking clock hands gliding into position with center pivot dot
/// - Staggered wordmark fade/slide + gradient bar reveal
class AnimatedTimeMatterLogo extends StatefulWidget {
  const AnimatedTimeMatterLogo({
    super.key,
    this.showWordmark = true,
    this.emblemSize = 72,
    this.duration = const Duration(milliseconds: 1850),
    this.onFinished,
  });

  final bool showWordmark;
  final double emblemSize;
  final Duration duration;
  final VoidCallback? onFinished;

  @override
  State<AnimatedTimeMatterLogo> createState() => _AnimatedTimeMatterLogoState();
}

class _AnimatedTimeMatterLogoState extends State<AnimatedTimeMatterLogo>
    with SingleTickerProviderStateMixin {
  late final AnimationController _ctrl;
  late final Animation<double> _glow;
  late final Animation<double> _arc;
  late final Animation<double> _innerArc;
  late final Animation<double> _hands;
  late final Animation<double> _dot;
  late final Animation<double> _bar;
  late final Animation<double> _textFade;
  late final Animation<Offset> _textSlide;

  @override
  void initState() {
    super.initState();
    _ctrl = AnimationController(vsync: this, duration: widget.duration);

    _glow = CurvedAnimation(
      parent: _ctrl,
      curve: const Interval(0.0, 0.72, curve: Curves.easeOutCubic),
    );
    _arc = CurvedAnimation(
      parent: _ctrl,
      curve: const Interval(0.05, 0.58, curve: Curves.easeInOutCubic),
    );
    _innerArc = CurvedAnimation(
      parent: _ctrl,
      curve: const Interval(0.20, 0.74, curve: Curves.easeInOutCubic),
    );
    _dot = CurvedAnimation(
      parent: _ctrl,
      curve: const Interval(0.14, 0.45, curve: Curves.easeOutBack),
    );
    _hands = CurvedAnimation(
      parent: _ctrl,
      curve: const Interval(0.28, 0.84, curve: Curves.easeOutCubic),
    );
    _bar = CurvedAnimation(
      parent: _ctrl,
      curve: const Interval(0.48, 0.94, curve: Curves.easeOutExpo),
    );
    _textFade = CurvedAnimation(
      parent: _ctrl,
      curve: const Interval(0.42, 0.95, curve: Curves.easeOut),
    );
    _textSlide = Tween<Offset>(
      begin: const Offset(0, 0.22),
      end: Offset.zero,
    ).animate(
      CurvedAnimation(
        parent: _ctrl,
        curve: const Interval(0.42, 0.96, curve: Curves.easeOutCubic),
      ),
    );

    _ctrl.forward().whenComplete(() {
      if (mounted) widget.onFinished?.call();
    });
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final cs = Theme.of(context).colorScheme;
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final handColor = isDark ? const Color(0xFFE7ECF2) : const Color(0xFF1F2937);
    final innerColor =
        isDark ? const Color(0xFF9AA7B8) : const Color(0xFF64748B);

    return AnimatedBuilder(
      animation: _ctrl,
      builder: (context, _) {
        final emblem = SizedBox(
          width: widget.emblemSize * 1.35,
          height: widget.emblemSize * 1.35,
          child: Stack(
            alignment: Alignment.center,
            children: [
              if (widget.showWordmark)
                Transform.scale(
                  scale: 0.72 + (_glow.value * 0.42),
                  child: Container(
                    width: widget.emblemSize * 1.15,
                    height: widget.emblemSize * 1.15,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      gradient: RadialGradient(
                        colors: [
                          const Color(0xFFFF4D00).withValues(
                              alpha: 0.22 * (1 - _glow.value * 0.25)),
                          Colors.transparent,
                        ],
                      ),
                    ),
                  ),
                ),
              Transform.scale(
                scale: 0.84 + (_dot.value.clamp(0.0, 1.05) * 0.16),
                child: CustomPaint(
                  size: Size.square(widget.emblemSize),
                  painter: _TimeMatterClockPainter(
                    arcProgress: _arc.value,
                    innerProgress: _innerArc.value,
                    handProgress: _hands.value,
                    dotScale: _dot.value,
                    handColor: handColor,
                    innerColor: innerColor,
                  ),
                ),
              ),
            ],
          ),
        );

        if (!widget.showWordmark) return emblem;

        return Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            emblem,
            const SizedBox(height: 12),
            FadeTransition(
              opacity: _textFade,
              child: SlideTransition(
                position: _textSlide,
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text(
                      'Time Matter',
                      style: TextStyle(
                        fontSize: 30,
                        fontWeight: FontWeight.w800,
                        letterSpacing: -0.7,
                        color: cs.onSurface,
                      ),
                    ),
                    const SizedBox(height: 7),
                    ClipRRect(
                      borderRadius: BorderRadius.circular(99),
                      child: SizedBox(
                        width: 186,
                        height: 4,
                        child: Align(
                          alignment: Alignment.centerLeft,
                          child: FractionallySizedBox(
                            widthFactor: _bar.value.clamp(0.0, 1.0),
                            child: Container(
                              decoration: const BoxDecoration(
                                gradient: LinearGradient(
                                  colors: [
                                    Color(0xFFFF4D00),
                                    Color(0xFFFF7A59),
                                  ],
                                ),
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(height: 7),
                    const Text(
                      'Digital Finance Pvt Ltd',
                      style: TextStyle(
                        fontSize: 13.5,
                        fontWeight: FontWeight.w600,
                        letterSpacing: 0.4,
                        color: AppColors.accentText,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        );
      },
    );
  }
}

class _TimeMatterClockPainter extends CustomPainter {
  const _TimeMatterClockPainter({
    required this.arcProgress,
    required this.innerProgress,
    required this.handProgress,
    required this.dotScale,
    required this.handColor,
    required this.innerColor,
  });

  final double arcProgress;
  final double innerProgress;
  final double handProgress;
  final double dotScale;
  final Color handColor;
  final Color innerColor;

  @override
  void paint(Canvas canvas, Size size) {
    final center = size.center(Offset.zero);
    final r = size.shortestSide / 2;

    // Outer orange crescent clock arc
    final outerPaint = Paint()
      ..color = const Color(0xFFFF4D00)
      ..style = PaintingStyle.stroke
      ..strokeWidth = r * 0.22
      ..strokeCap = StrokeCap.round;

    canvas.drawArc(
      Rect.fromCircle(center: center, radius: r * 0.80),
      math.pi * 0.46,
      math.pi * 1.44 * arcProgress,
      false,
      outerPaint,
    );

    // Inner subtle metallic arcs
    final innerPaint = Paint()
      ..color = innerColor.withValues(alpha: 0.72)
      ..style = PaintingStyle.stroke
      ..strokeWidth = r * 0.055
      ..strokeCap = StrokeCap.round;

    canvas.drawArc(
      Rect.fromCircle(center: center, radius: r * 0.58),
      -math.pi * 0.65,
      math.pi * 0.62 * innerProgress,
      false,
      innerPaint,
    );
    canvas.drawArc(
      Rect.fromCircle(center: center, radius: r * 0.58),
      math.pi * 0.42,
      math.pi * 0.48 * innerProgress,
      false,
      innerPaint,
    );

    // Minute hand gliding smoothly to 12 o'clock
    final minAngle = -math.pi / 2 - (1 - handProgress) * math.pi * 1.15;
    final minEnd = Offset(
      center.dx + math.cos(minAngle) * r * 0.56,
      center.dy + math.sin(minAngle) * r * 0.56,
    );
    final handPaint = Paint()
      ..color = handColor
      ..style = PaintingStyle.stroke
      ..strokeWidth = r * 0.075
      ..strokeCap = StrokeCap.round;
    canvas.drawLine(center, minEnd, handPaint);

    // Hour hand gliding smoothly to 9 o'clock
    final hrAngle = math.pi - (1 - handProgress) * math.pi * 0.65;
    final hrEnd = Offset(
      center.dx + math.cos(hrAngle) * r * 0.36,
      center.dy + math.sin(hrAngle) * r * 0.36,
    );
    canvas.drawLine(
      center,
      hrEnd,
      handPaint..strokeWidth = r * 0.09,
    );

    // Center orange pivot dot
    canvas.drawCircle(
      center,
      r * 0.11 * dotScale.clamp(0.0, 1.15),
      Paint()..color = const Color(0xFFFF4D00),
    );
  }

  @override
  bool shouldRepaint(_TimeMatterClockPainter oldDelegate) =>
      oldDelegate.arcProgress != arcProgress ||
      oldDelegate.innerProgress != innerProgress ||
      oldDelegate.handProgress != handProgress ||
      oldDelegate.dotScale != dotScale ||
      oldDelegate.handColor != handColor ||
      oldDelegate.innerColor != innerColor;
}
