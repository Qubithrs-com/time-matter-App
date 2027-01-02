/// Formats an amount using Indian numbering (lakhs/crores), e.g. ₹12,50,000.
String formatInr(num value) {
  final rounded = value.round();
  final isNegative = rounded < 0;
  final digits = rounded.abs().toString();

  if (digits.length <= 3) {
    return '${isNegative ? '-' : ''}₹$digits';
  }

  final lastThree = digits.substring(digits.length - 3);
  var rest = digits.substring(0, digits.length - 3);
  final buffer = StringBuffer();

  while (rest.length > 2) {
    buffer.write(',${rest.substring(rest.length - 2)}');
    rest = rest.substring(0, rest.length - 2);
  }

  final grouped = '$rest${_reverseGroups(buffer.toString())},$lastThree';
  return '${isNegative ? '-' : ''}₹$grouped';
}

String _reverseGroups(String groups) {
  final parts = groups.split(',').where((e) => e.isNotEmpty).toList().reversed;
  if (parts.isEmpty) return '';
  return ',${parts.join(',')}';
}
