import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

/// Apple Design §1 & §4:
/// Instant pointer-down response (`scale 0.965`) with critically damped settle.
class FluidPressable extends StatefulWidget {
  const FluidPressable({
    super.key,
    required this.child,
    this.onTap,
    this.haptic = false,
    this.pressedScale = 0.965,
  });

  final Widget child;
  final VoidCallback? onTap;
  final bool haptic;
  final double pressedScale;

  @override
  State<FluidPressable> createState() => _FluidPressableState();
}

class _FluidPressableState extends State<FluidPressable> {
  bool _pressed = false;

  void _setPressed(bool value) {
    if (_pressed == value) return;
    setState(() => _pressed = value);
  }

  @override
  Widget build(BuildContext context) {
    if (widget.onTap == null) return widget.child;
    return GestureDetector(
      behavior: HitTestBehavior.opaque,
      onTapDown: (_) => _setPressed(true),
      onTapUp: (_) {
        _setPressed(false);
        if (widget.haptic) HapticFeedback.selectionClick();
        widget.onTap?.call();
      },
      onTapCancel: () => _setPressed(false),
      child: AnimatedScale(
        scale: _pressed ? widget.pressedScale : 1.0,
        duration: Duration(milliseconds: _pressed ? 95 : 220),
        curve: _pressed ? Curves.easeOut : Curves.easeOutCubic,
        child: widget.child,
      ),
    );
  }
}

/// Global Apple-style scroll behavior with soft rubber-band boundaries.
class FluidScrollBehavior extends MaterialScrollBehavior {
  const FluidScrollBehavior();

  @override
  ScrollPhysics getScrollPhysics(BuildContext context) =>
      const BouncingScrollPhysics(parent: AlwaysScrollableScrollPhysics());
}
