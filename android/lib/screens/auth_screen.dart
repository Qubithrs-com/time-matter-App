import 'package:flutter/material.dart';

import '../core/theme.dart';
import '../services/app_store.dart';
import '../widgets/animated_logo.dart';

enum _AuthMode { login, register }

class AuthFlowScreen extends StatefulWidget {
  const AuthFlowScreen({super.key, required this.store});
  final AppStore store;

  @override
  State<AuthFlowScreen> createState() => _AuthFlowScreenState();
}

class _AuthFlowScreenState extends State<AuthFlowScreen> {
  _AuthMode _mode = _AuthMode.login;
  bool _loading = false;
  bool _obscure = true;
  bool _obscureConfirm = true;
  bool _rememberMe = true;
  bool _otpSent = false;
  bool _acceptedTerms = true;
  String? _error;

  late final TextEditingController _emailCtrl;
  final _passCtrl = TextEditingController();
  final _confirmPassCtrl = TextEditingController();
  final _nameCtrl = TextEditingController();
  final _mobileCtrl = TextEditingController();
  final _referralCtrl = TextEditingController();
  final _otpCtrl = TextEditingController();

  @override
  void initState() {
    super.initState();
    _rememberMe = widget.store.rememberMe;
    _emailCtrl = TextEditingController(
      text: widget.store.rememberedIdentifier,
    );
  }

  @override
  void dispose() {
    _emailCtrl.dispose();
    _passCtrl.dispose();
    _confirmPassCtrl.dispose();
    _nameCtrl.dispose();
    _mobileCtrl.dispose();
    _referralCtrl.dispose();
    _otpCtrl.dispose();
    super.dispose();
  }

  Future<void> _signIn() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      await widget.store.saveLoginPreference(
        rememberMe: _rememberMe,
        identifier: _emailCtrl.text,
      );
      await widget.store.loginUnified(
        identifier: _emailCtrl.text,
        password: _passCtrl.text,
      );
    } on StoreException catch (e) {
      setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _register() async {
    final name = _nameCtrl.text.trim();
    final mobile = _mobileCtrl.text.replaceAll(RegExp(r'[^0-9]'), '');
    final email = _emailCtrl.text.trim();
    final pass = _passCtrl.text;
    final confirm = _confirmPassCtrl.text;

    if (name.length < 2) {
      setState(() => _error = 'Enter your full name.');
      return;
    }
    if (mobile.length != 10) {
      setState(() => _error = 'Enter a valid 10-digit mobile number.');
      return;
    }
    if (!email.contains('@') || !email.contains('.')) {
      setState(() => _error = 'Enter a valid email address.');
      return;
    }
    if (pass.length < 6) {
      setState(() => _error = 'Password must be at least 6 characters.');
      return;
    }
    if (pass != confirm) {
      setState(() => _error = 'Passwords do not match.');
      return;
    }
    if (!_acceptedTerms) {
      setState(() => _error = 'Accept Terms & Privacy Policy.');
      return;
    }

    if (!_otpSent) {
      setState(() {
        _otpSent = true;
        _otpCtrl.text = '482910';
        _error = null;
      });
      return;
    }
    if (_otpCtrl.text.trim() != '482910') {
      setState(() => _error = 'Invalid OTP. Use 482910.');
      return;
    }

    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      await widget.store.saveLoginPreference(
        rememberMe: _rememberMe,
        identifier: email,
      );
      await widget.store.registerCustomer(
        fullName: name,
        email: email,
        mobile: mobile,
        password: pass,
        acceptedConsent: _acceptedTerms,
      );
    } on StoreException catch (e) {
      setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  void _showComingSoon(String provider) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('$provider sign-in requires live OAuth setup.')),
    );
  }

  void _fillDemoSignup() {
    final stamp = DateTime.now().millisecondsSinceEpoch % 10000;
    setState(() {
      _mode = _AuthMode.register;
      _nameCtrl.text = 'Aarav Kulkarni';
      _mobileCtrl.text = '987654${stamp.toString().padLeft(4, '0')}';
      _emailCtrl.text = 'demo$stamp@timematter.in';
      _passCtrl.text = 'Demo@123';
      _confirmPassCtrl.text = 'Demo@123';
      _referralCtrl.text = 'EMP-101';
      _acceptedTerms = true;
      _otpSent = false;
      _error = null;
    });
  }

  void _emailMagicLink() {
    final email = _emailCtrl.text.trim();
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(
          email.isEmpty
              ? 'Enter your email first.'
              : 'Sign-in link queued for $email (sandbox).',
        ),
      ),
    );
  }

  InputDecoration _fieldDecoration({
    required String hint,
    required IconData icon,
    required Color fill,
    required Color border,
    required Color iconColor,
    Widget? suffix,
  }) {
    return InputDecoration(
      hintText: hint,
      filled: true,
      fillColor: fill,
      prefixIcon: Icon(icon, size: 19, color: iconColor),
      suffixIcon: suffix,
      contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: BorderSide(color: border),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: const BorderSide(color: AppColors.accent, width: 1.5),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final cs = Theme.of(context).colorScheme;
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final bg = isDark ? const Color(0xFF18191C) : AppColors.lightCanvas;
    final cardBg = isDark ? const Color(0xFF202226) : Colors.white;
    final cardBorder =
        isDark ? const Color(0x1FFFFFFF) : const Color(0x18000000);
    final fieldFill = isDark ? const Color(0xFF2A2D33) : const Color(0xFFF6F7F9);
    final fieldBorder =
        isDark ? const Color(0x28FFFFFF) : const Color(0x22000000);

    return Scaffold(
      backgroundColor: bg,
      body: Stack(
        children: [
          if (isDark)
            Positioned(
              left: -120,
              top: 60,
              child: Container(
                width: 300,
                height: 360,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  gradient: RadialGradient(
                    colors: [
                      const Color(0xFFFF4D00).withValues(alpha: 0.16),
                      Colors.transparent,
                    ],
                  ),
                ),
              ),
            ),
          SafeArea(
            child: Column(
              children: [
                Padding(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const AnimatedTimeMatterLogo(
                        showWordmark: false,
                        emblemSize: 34,
                        duration: Duration(milliseconds: 700),
                      ),
                      IconButton(
                        tooltip: widget.store.isDarkMode
                            ? 'Light mode'
                            : 'Dark mode',
                        onPressed: widget.store.toggleThemeMode,
                        icon: Icon(
                          widget.store.isDarkMode
                              ? Icons.light_mode_outlined
                              : Icons.dark_mode_outlined,
                        ),
                      ),
                    ],
                  ),
                ),
                Expanded(
                  child: Center(
                    child: SingleChildScrollView(
                      padding: const EdgeInsets.fromLTRB(18, 6, 18, 24),
                      child: Container(
                        width: double.infinity,
                        constraints: const BoxConstraints(maxWidth: 440),
                        padding: const EdgeInsets.fromLTRB(22, 26, 22, 22),
                        decoration: BoxDecoration(
                          color: cardBg,
                          borderRadius: BorderRadius.circular(20),
                          border: Border.all(color: cardBorder),
                        ),
                        child: _mode == _AuthMode.login
                            ? _buildLoginCard(cs, fieldFill, fieldBorder)
                            : _buildRegisterCard(cs, fieldFill, fieldBorder),
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildLoginCard(ColorScheme cs, Color fieldFill, Color fieldBorder) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        Text(
          'Sign in with email',
          style: TextStyle(
            fontSize: 28,
            fontWeight: FontWeight.w800,
            letterSpacing: -0.6,
            color: cs.onSurface,
          ),
        ),
        const SizedBox(height: 6),
        Text(
          'Customer, Employee & Admin',
          style: TextStyle(fontSize: 13.5, color: cs.onSurfaceVariant),
        ),
        const SizedBox(height: 18),
        Text(
          'Sign in with',
          style: TextStyle(
            fontSize: 12.5,
            fontWeight: FontWeight.w500,
            color: cs.onSurfaceVariant,
          ),
        ),
        const SizedBox(height: 10),
        Row(
          children: [
            Expanded(
              child: _SocialButton(
                borderColor: fieldBorder,
                fillColor: fieldFill,
                onTap: () => _showComingSoon('Google'),
                child: const CustomPaint(
                  size: Size(18, 18),
                  painter: _GoogleLogoPainter(),
                ),
              ),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: _SocialButton(
                borderColor: fieldBorder,
                fillColor: fieldFill,
                onTap: () => _showComingSoon('Microsoft'),
                child: const _MicrosoftLogo(),
              ),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: _SocialButton(
                borderColor: fieldBorder,
                fillColor: fieldFill,
                onTap: () => _showComingSoon('Apple'),
                child: Icon(Icons.apple, size: 21, color: cs.onSurface),
              ),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: _SocialButton(
                borderColor: fieldBorder,
                fillColor: fieldFill,
                onTap: () => _showComingSoon('SSO'),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(Icons.key_outlined, size: 16, color: cs.onSurface),
                    const SizedBox(width: 5),
                    Text(
                      'SSO',
                      style: TextStyle(
                        fontSize: 12.5,
                        fontWeight: FontWeight.w600,
                        color: cs.onSurface,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 20),
        Row(
          children: [
            Expanded(child: Divider(color: fieldBorder)),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 10),
              child: Text(
                'OR',
                style: TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.w600,
                  letterSpacing: 1.0,
                  color: cs.onSurfaceVariant,
                ),
              ),
            ),
            Expanded(child: Divider(color: fieldBorder)),
          ],
        ),
        const SizedBox(height: 18),
        _FieldLabel('Email or Mobile', cs),
        const SizedBox(height: 8),
        TextField(
          controller: _emailCtrl,
          keyboardType: TextInputType.emailAddress,
          decoration: _fieldDecoration(
            hint: 'name@company.com',
            icon: Icons.mail_outline,
            fill: fieldFill,
            border: fieldBorder,
            iconColor: cs.onSurfaceVariant,
          ),
        ),
        const SizedBox(height: 16),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            _FieldLabel('Password', cs),
            GestureDetector(
              onTap: _emailMagicLink,
              child: const Text(
                'Forgot password?',
                style: TextStyle(
                  fontSize: 12.5,
                  fontWeight: FontWeight.w600,
                  color: Color(0xFFFF6B35),
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 8),
        TextField(
          controller: _passCtrl,
          obscureText: _obscure,
          decoration: _fieldDecoration(
            hint: 'Enter your password',
            icon: Icons.key_outlined,
            fill: fieldFill,
            border: fieldBorder,
            iconColor: cs.onSurfaceVariant,
            suffix: IconButton(
              icon: Icon(
                _obscure
                    ? Icons.visibility_outlined
                    : Icons.visibility_off_outlined,
                size: 19,
                color: cs.onSurfaceVariant,
              ),
              onPressed: () => setState(() => _obscure = !_obscure),
            ),
          ),
        ),
        const SizedBox(height: 8),
        Row(
          children: [
            SizedBox(
              width: 22,
              height: 22,
              child: Checkbox(
                value: _rememberMe,
                onChanged: (v) => setState(() => _rememberMe = v ?? true),
                activeColor: AppColors.accent,
                materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
              ),
            ),
            const SizedBox(width: 8),
            GestureDetector(
              onTap: () => setState(() => _rememberMe = !_rememberMe),
              child: Text(
                'Remember me',
                style: TextStyle(fontSize: 13, color: cs.onSurfaceVariant),
              ),
            ),
          ],
        ),
        if (_error != null) ...[
          const SizedBox(height: 10),
          Text(
            _error!,
            style: const TextStyle(fontSize: 12.5, color: AppColors.negative),
          ),
        ],
        const SizedBox(height: 16),
        SizedBox(
          width: double.infinity,
          height: 48,
          child: FilledButton(
            onPressed: _loading ? null : _signIn,
            style: FilledButton.styleFrom(
              backgroundColor: const Color(0xFFFF4D00),
              foregroundColor: Colors.white,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(12),
              ),
            ),
            child: _loading
                ? const SizedBox(
                    width: 18,
                    height: 18,
                    child: CircularProgressIndicator(
                        strokeWidth: 2, color: Colors.white),
                  )
                : const Text(
                    'Sign In',
                    style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
                  ),
          ),
        ),
        const SizedBox(height: 12),
        Row(
          children: [
            Expanded(
              child: SizedBox(
                height: 44,
                child: OutlinedButton.icon(
                  onPressed: _emailMagicLink,
                  icon: const Icon(Icons.auto_awesome,
                      size: 16, color: Color(0xFFFF6B35)),
                  label: Text(
                    'Email link',
                    style: TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w600,
                      color: cs.onSurface,
                    ),
                  ),
                  style: OutlinedButton.styleFrom(
                    backgroundColor: fieldFill,
                    side: BorderSide(color: fieldBorder),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                  ),
                ),
              ),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: SizedBox(
                height: 44,
                child: OutlinedButton.icon(
                  onPressed: _fillDemoSignup,
                  icon: const Icon(Icons.flash_on,
                      size: 16, color: Color(0xFFFF6B35)),
                  label: Text(
                    'Demo Signup',
                    style: TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w600,
                      color: cs.onSurface,
                    ),
                  ),
                  style: OutlinedButton.styleFrom(
                    backgroundColor: fieldFill,
                    side: BorderSide(color: fieldBorder),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                  ),
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 18),
        Center(
          child: Wrap(
            alignment: WrapAlignment.center,
            children: [
              Text(
                'New customer? ',
                style: TextStyle(fontSize: 13, color: cs.onSurfaceVariant),
              ),
              GestureDetector(
                onTap: () => setState(() {
                  _mode = _AuthMode.register;
                  _error = null;
                  _otpSent = false;
                }),
                child: const Text(
                  'Create an account',
                  style: TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w700,
                    color: Color(0xFFFF6B35),
                  ),
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        Center(
          child: Text(
            'Terms of Service · Privacy Policy',
            textAlign: TextAlign.center,
            style: TextStyle(fontSize: 11, color: cs.onSurfaceVariant),
          ),
        ),
      ],
    );
  }

  Widget _buildRegisterCard(
      ColorScheme cs, Color fieldFill, Color fieldBorder) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        Row(
          children: [
            IconButton(
              padding: EdgeInsets.zero,
              constraints: const BoxConstraints(),
              icon: const Icon(Icons.arrow_back),
              onPressed: () => setState(() {
                _mode = _AuthMode.login;
                _error = null;
                _otpSent = false;
              }),
            ),
            const SizedBox(width: 10),
            Text(
              'Create account',
              style: TextStyle(
                fontSize: 24,
                fontWeight: FontWeight.w800,
                letterSpacing: -0.4,
                color: cs.onSurface,
              ),
            ),
            const Spacer(),
            TextButton.icon(
              onPressed: _fillDemoSignup,
              icon: const Icon(Icons.flash_on, size: 16),
              label: const Text('Demo'),
            ),
          ],
        ),
        const SizedBox(height: 18),
        _FieldLabel('Full Name', cs),
        const SizedBox(height: 6),
        TextField(
          controller: _nameCtrl,
          textCapitalization: TextCapitalization.words,
          decoration: _fieldDecoration(
            hint: 'Priya Sharma',
            icon: Icons.person_outline,
            fill: fieldFill,
            border: fieldBorder,
            iconColor: cs.onSurfaceVariant,
          ),
        ),
        const SizedBox(height: 12),
        _FieldLabel('Mobile Number', cs),
        const SizedBox(height: 6),
        TextField(
          controller: _mobileCtrl,
          keyboardType: TextInputType.phone,
          decoration: _fieldDecoration(
            hint: '10-digit mobile',
            icon: Icons.phone_outlined,
            fill: fieldFill,
            border: fieldBorder,
            iconColor: cs.onSurfaceVariant,
          ),
        ),
        const SizedBox(height: 12),
        _FieldLabel('Email', cs),
        const SizedBox(height: 6),
        TextField(
          controller: _emailCtrl,
          keyboardType: TextInputType.emailAddress,
          decoration: _fieldDecoration(
            hint: 'you@email.com',
            icon: Icons.mail_outline,
            fill: fieldFill,
            border: fieldBorder,
            iconColor: cs.onSurfaceVariant,
          ),
        ),
        const SizedBox(height: 12),
        _FieldLabel('Password', cs),
        const SizedBox(height: 6),
        TextField(
          controller: _passCtrl,
          obscureText: _obscure,
          decoration: _fieldDecoration(
            hint: 'Min 6 characters',
            icon: Icons.key_outlined,
            fill: fieldFill,
            border: fieldBorder,
            iconColor: cs.onSurfaceVariant,
            suffix: IconButton(
              icon: Icon(
                _obscure
                    ? Icons.visibility_outlined
                    : Icons.visibility_off_outlined,
                size: 19,
                color: cs.onSurfaceVariant,
              ),
              onPressed: () => setState(() => _obscure = !_obscure),
            ),
          ),
        ),
        const SizedBox(height: 12),
        _FieldLabel('Confirm Password', cs),
        const SizedBox(height: 6),
        TextField(
          controller: _confirmPassCtrl,
          obscureText: _obscureConfirm,
          decoration: _fieldDecoration(
            hint: 'Re-enter password',
            icon: Icons.lock_outline,
            fill: fieldFill,
            border: fieldBorder,
            iconColor: cs.onSurfaceVariant,
            suffix: IconButton(
              icon: Icon(
                _obscureConfirm
                    ? Icons.visibility_outlined
                    : Icons.visibility_off_outlined,
                size: 19,
                color: cs.onSurfaceVariant,
              ),
              onPressed: () =>
                  setState(() => _obscureConfirm = !_obscureConfirm),
            ),
          ),
        ),
        const SizedBox(height: 12),
        _FieldLabel('Agent / Referral Code (optional)', cs),
        const SizedBox(height: 6),
        TextField(
          controller: _referralCtrl,
          textCapitalization: TextCapitalization.characters,
          decoration: _fieldDecoration(
            hint: 'e.g. EMP-101',
            icon: Icons.card_giftcard_outlined,
            fill: fieldFill,
            border: fieldBorder,
            iconColor: cs.onSurfaceVariant,
          ),
        ),
        if (_otpSent) ...[
          const SizedBox(height: 12),
          _FieldLabel('OTP Verification (482910)', cs),
          const SizedBox(height: 6),
          TextField(
            controller: _otpCtrl,
            keyboardType: TextInputType.number,
            decoration: _fieldDecoration(
              hint: '6-digit OTP',
              icon: Icons.sms_outlined,
              fill: fieldFill,
              border: fieldBorder,
              iconColor: cs.onSurfaceVariant,
            ),
          ),
        ],
        const SizedBox(height: 10),
        Row(
          children: [
            SizedBox(
              width: 22,
              height: 22,
              child: Checkbox(
                value: _acceptedTerms,
                onChanged: (v) => setState(() => _acceptedTerms = v ?? false),
                activeColor: AppColors.accent,
                materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
              ),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: GestureDetector(
                onTap: () => setState(() => _acceptedTerms = !_acceptedTerms),
                child: Text(
                  'Agree to Terms & Privacy Policy',
                  style: TextStyle(fontSize: 12.5, color: cs.onSurfaceVariant),
                ),
              ),
            ),
          ],
        ),
        if (_error != null) ...[
          const SizedBox(height: 10),
          Text(_error!,
              style:
                  const TextStyle(fontSize: 12.5, color: AppColors.negative)),
        ],
        const SizedBox(height: 16),
        SizedBox(
          width: double.infinity,
          height: 48,
          child: FilledButton(
            onPressed: _loading ? null : _register,
            style: FilledButton.styleFrom(
              backgroundColor: const Color(0xFFFF4D00),
              foregroundColor: Colors.white,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(12),
              ),
            ),
            child: _loading
                ? const SizedBox(
                    width: 18,
                    height: 18,
                    child: CircularProgressIndicator(
                        strokeWidth: 2, color: Colors.white),
                  )
                : Text(
                    _otpSent ? 'Verify OTP & Create' : 'Send OTP',
                    style: const TextStyle(
                        fontSize: 15, fontWeight: FontWeight.w700),
                  ),
          ),
        ),
        const SizedBox(height: 14),
        Center(
          child: GestureDetector(
            onTap: () => setState(() {
              _mode = _AuthMode.login;
              _error = null;
              _otpSent = false;
            }),
            child: const Text(
              'Already have an account? Sign In',
              style: TextStyle(
                fontSize: 13,
                fontWeight: FontWeight.w600,
                color: Color(0xFFFF6B35),
              ),
            ),
          ),
        ),
      ],
    );
  }
}

class _FieldLabel extends StatelessWidget {
  const _FieldLabel(this.text, this.cs);
  final String text;
  final ColorScheme cs;

  @override
  Widget build(BuildContext context) {
    return Text(
      text,
      style: TextStyle(
        fontSize: 13,
        fontWeight: FontWeight.w600,
        color: cs.onSurface,
      ),
    );
  }
}

class _SocialButton extends StatelessWidget {
  const _SocialButton({
    required this.child,
    required this.onTap,
    required this.borderColor,
    required this.fillColor,
  });

  final Widget child;
  final VoidCallback onTap;
  final Color borderColor;
  final Color fillColor;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(10),
      child: Container(
        height: 42,
        alignment: Alignment.center,
        decoration: BoxDecoration(
          color: fillColor,
          borderRadius: BorderRadius.circular(10),
          border: Border.all(color: borderColor),
        ),
        child: child,
      ),
    );
  }
}

class _MicrosoftLogo extends StatelessWidget {
  const _MicrosoftLogo();

  @override
  Widget build(BuildContext context) {
    return const SizedBox(
      width: 16,
      height: 16,
      child: Column(
        children: [
          Row(
            children: [
              ColoredBox(
                  color: Color(0xFFF25022),
                  child: SizedBox(width: 7, height: 7)),
              SizedBox(width: 2),
              ColoredBox(
                  color: Color(0xFF7FBA00),
                  child: SizedBox(width: 7, height: 7)),
            ],
          ),
          SizedBox(height: 2),
          Row(
            children: [
              ColoredBox(
                  color: Color(0xFF00A4EF),
                  child: SizedBox(width: 7, height: 7)),
              SizedBox(width: 2),
              ColoredBox(
                  color: Color(0xFFFFB900),
                  child: SizedBox(width: 7, height: 7)),
            ],
          ),
        ],
      ),
    );
  }
}

class _GoogleLogoPainter extends CustomPainter {
  const _GoogleLogoPainter();

  @override
  void paint(Canvas canvas, Size size) {
    final c = size.center(Offset.zero);
    final r = size.shortestSide / 2;
    final p = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 3.2;

    canvas.drawArc(Rect.fromCircle(center: c, radius: r - 1.6), -0.3, 1.4,
        false, p..color = const Color(0xFF4285F4));
    canvas.drawArc(Rect.fromCircle(center: c, radius: r - 1.6), 1.1, 1.3,
        false, p..color = const Color(0xFF34A853));
    canvas.drawArc(Rect.fromCircle(center: c, radius: r - 1.6), 2.4, 1.4,
        false, p..color = const Color(0xFFFBBC05));
    canvas.drawArc(Rect.fromCircle(center: c, radius: r - 1.6), 3.8, 1.5,
        false, p..color = const Color(0xFFEA4335));
    canvas.drawLine(
      Offset(c.dx, c.dy),
      Offset(size.width - 1, c.dy),
      Paint()
        ..color = const Color(0xFF4285F4)
        ..strokeWidth = 3.0,
    );
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
