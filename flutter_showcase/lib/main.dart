import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';

void main() => runApp(const FlutterRuntimeLabApp());

class _LabPalette {
  const _LabPalette(this.name, this.bg, this.surface, this.accent, this.ink);
  final String name;
  final Color bg;
  final Color surface;
  final Color accent;
  final Color ink;
}

const _palettes = <_LabPalette>[
  _LabPalette('Cyan', Color(0xFF090B0E), Color(0xFF131922), Color(0xFF1AD2FF), Color(0xFFF2F5F8)),
  _LabPalette('Mint', Color(0xFF070D0B), Color(0xFF0F1B17), Color(0xFF38F5A6), Color(0xFFECF4F0)),
  _LabPalette('Amber', Color(0xFF120F0D), Color(0xFF1F1915), Color(0xFFF59E0B), Color(0xFFFAF4EC)),
  _LabPalette('Cobalt', Color(0xFFF5F2EB), Color(0xFFFFFFFF), Color(0xFF0052FF), Color(0xFF111317)),
];

class FlutterRuntimeLabApp extends StatefulWidget {
  const FlutterRuntimeLabApp({super.key});

  @override
  State<FlutterRuntimeLabApp> createState() => _FlutterRuntimeLabAppState();
}

class _FlutterRuntimeLabAppState extends State<FlutterRuntimeLabApp>
    with SingleTickerProviderStateMixin {
  int _paletteIdx = 0;
  int _density = 3; // 2, 3, or 4 columns
  double _frequency = 1.6;
  bool _paused = false;
  late final Ticker _ticker;
  double _phase = 0;
  Duration _lastElapsed = Duration.zero;
  double _fps = 60.0;
  int _frames = 0;
  double _accum = 0;

  @override
  void initState() {
    super.initState();
    _ticker = createTicker((elapsed) {
      if (_paused) return;
      final dt = (elapsed - _lastElapsed).inMicroseconds / 1e6;
      _lastElapsed = elapsed;
      if (dt > 0 && dt < 0.25) {
        _phase += dt * _frequency * 2.2;
        _frames++;
        _accum += dt;
        if (_accum >= 0.4) {
          _fps = (_frames / _accum).clamp(1, 144);
          _frames = 0;
          _accum = 0;
        }
        setState(() {});
      }
    })..start();
  }

  @override
  void dispose() {
    _ticker.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final p = _palettes[_paletteIdx];
    final isLight = p.bg.computeLuminance() > 0.5;
    final subtle = p.ink.withValues(alpha: 0.65);
    final border = p.ink.withValues(alpha: isLight ? 0.14 : 0.12);

    return MaterialApp(
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        brightness: isLight ? Brightness.light : Brightness.dark,
        scaffoldBackgroundColor: p.bg,
        colorScheme: ColorScheme.fromSeed(
          seedColor: p.accent,
          brightness: isLight ? Brightness.light : Brightness.dark,
        ),
        useMaterial3: true,
      ),
      home: Scaffold(
        backgroundColor: p.bg,
        body: SafeArea(
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                // Header Telemetry Strip
                Row(
                  children: [
                    Container(
                      width: 8,
                      height: 8,
                      decoration: BoxDecoration(
                        color: p.accent,
                        shape: BoxShape.circle,
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        'REAL FLUTTER 3.47 RUNTIME · DART TICKER',
                        style: TextStyle(
                          fontFamily: 'monospace',
                          fontSize: 10.5,
                          fontWeight: FontWeight.w700,
                          letterSpacing: 1.1,
                          color: p.ink,
                        ),
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                      decoration: BoxDecoration(
                        color: p.accent.withValues(alpha: 0.14),
                        borderRadius: BorderRadius.circular(999),
                        border: Border.all(color: p.accent.withValues(alpha: 0.4)),
                      ),
                      child: Text(
                        '${_fps.round()} FPS',
                        style: TextStyle(
                          fontFamily: 'monospace',
                          fontSize: 10,
                          fontWeight: FontWeight.w700,
                          color: p.accent,
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),

                // Live CustomPainter Acoustic / Crypto Stream Canvas
                Expanded(
                  flex: 5,
                  child: Container(
                    decoration: BoxDecoration(
                      color: p.surface,
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: border),
                    ),
                    clipBehavior: Clip.antiAlias,
                    child: Stack(
                      children: [
                        Positioned.fill(
                          child: CustomPaint(
                            painter: _SignalPainter(
                              phase: _phase,
                              accent: p.accent,
                              gridColor: border,
                              columns: _density,
                            ),
                          ),
                        ),
                        Positioned(
                          left: 12,
                          top: 10,
                          child: Text(
                            'CustomPainter · $_density-Col Adaptive Layout',
                            style: TextStyle(
                              fontFamily: 'monospace',
                              fontSize: 10,
                              color: subtle,
                            ),
                          ),
                        ),
                        Positioned(
                          right: 10,
                          bottom: 10,
                          child: FilledButton.tonal(
                            style: FilledButton.styleFrom(
                              backgroundColor: p.accent.withValues(alpha: 0.16),
                              foregroundColor: p.accent,
                              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                              minimumSize: Size.zero,
                              tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                            ),
                            onPressed: () => setState(() => _paused = !_paused),
                            child: Text(
                              _paused ? 'Resume' : 'Pause',
                              style: const TextStyle(fontFamily: 'monospace', fontSize: 10.5),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 10),

                // Responsive Adaptive Grid Demo (AnimatedContainer + LayoutBuilder)
                Expanded(
                  flex: 4,
                  child: LayoutBuilder(
                    builder: (context, constraints) {
                      const items = [
                        ('Cifro FFI', '64 KiB AEAD'),
                        ('PaySpeak', '668 KB ONNX'),
                        ('iMobile', '6s → 2s Auth'),
                        ('Shivmudra', '1.5k LOC IME'),
                      ];
                      return GridView.builder(
                        physics: const NeverScrollableScrollPhysics(),
                        gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                          crossAxisCount: _density,
                          crossAxisSpacing: 8,
                          mainAxisSpacing: 8,
                          childAspectRatio: (constraints.maxWidth / _density) /
                              (constraints.maxHeight * 0.88),
                        ),
                        itemCount: _density.clamp(2, 4),
                        itemBuilder: (context, i) {
                          final item = items[i];
                          return AnimatedContainer(
                            duration: const Duration(milliseconds: 260),
                            curve: Curves.easeOutCubic,
                            padding: const EdgeInsets.all(10),
                            decoration: BoxDecoration(
                              color: p.surface,
                              borderRadius: BorderRadius.circular(11),
                              border: Border.all(
                                color: i == 0 ? p.accent.withValues(alpha: 0.55) : border,
                              ),
                            ),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text(
                                  item.$1,
                                  style: TextStyle(
                                    fontSize: 11.5,
                                    fontWeight: FontWeight.w700,
                                    color: p.ink,
                                  ),
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                ),
                                Text(
                                  item.$2,
                                  style: TextStyle(
                                    fontFamily: 'monospace',
                                    fontSize: 10,
                                    color: i == 0 ? p.accent : subtle,
                                  ),
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                ),
                              ],
                            ),
                          );
                        },
                      );
                    },
                  ),
                ),
                const SizedBox(height: 8),

                // Interactive Controls Bar
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                  decoration: BoxDecoration(
                    color: p.surface,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: border),
                  ),
                  child: Wrap(
                    alignment: WrapAlignment.spaceBetween,
                    crossAxisAlignment: WrapCrossAlignment.center,
                    spacing: 8,
                    runSpacing: 6,
                    children: [
                      Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          for (int i = 0; i < _palettes.length; i++)
                            Padding(
                              padding: const EdgeInsets.only(right: 6),
                              child: GestureDetector(
                                onTap: () => setState(() => _paletteIdx = i),
                                child: AnimatedContainer(
                                  duration: const Duration(milliseconds: 180),
                                  width: 18,
                                  height: 18,
                                  decoration: BoxDecoration(
                                    color: _palettes[i].accent,
                                    shape: BoxShape.circle,
                                    border: Border.all(
                                      color: _paletteIdx == i ? p.ink : Colors.transparent,
                                      width: 2,
                                    ),
                                  ),
                                ),
                              ),
                            ),
                        ],
                      ),
                      Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          for (final col in [2, 3, 4])
                            Padding(
                              padding: const EdgeInsets.only(left: 4),
                              child: InkWell(
                                borderRadius: BorderRadius.circular(6),
                                onTap: () => setState(() => _density = col),
                                child: Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 3),
                                  decoration: BoxDecoration(
                                    color: _density == col
                                        ? p.accent.withValues(alpha: 0.2)
                                        : Colors.transparent,
                                    borderRadius: BorderRadius.circular(6),
                                    border: Border.all(
                                      color: _density == col ? p.accent : border,
                                    ),
                                  ),
                                  child: Text(
                                    '${col}c',
                                    style: TextStyle(
                                      fontFamily: 'monospace',
                                      fontSize: 10,
                                      fontWeight: FontWeight.w700,
                                      color: _density == col ? p.accent : subtle,
                                    ),
                                  ),
                                ),
                              ),
                            ),
                        ],
                      ),
                      SizedBox(
                        width: 110,
                        height: 22,
                        child: SliderTheme(
                          data: SliderTheme.of(context).copyWith(
                            trackHeight: 2.5,
                            thumbShape: const RoundSliderThumbShape(enabledThumbRadius: 5.5),
                            overlayShape: SliderComponentShape.noOverlay,
                            activeTrackColor: p.accent,
                            thumbColor: p.accent,
                          ),
                          child: Slider(
                            value: _frequency,
                            min: 0.4,
                            max: 3.5,
                            onChanged: (v) => setState(() => _frequency = v),
                          ),
                        ),
                      ),
                    ],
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

class _SignalPainter extends CustomPainter {
  _SignalPainter({
    required this.phase,
    required this.accent,
    required this.gridColor,
    required this.columns,
  });

  final double phase;
  final Color accent;
  final Color gridColor;
  final int columns;

  @override
  void paint(Canvas canvas, Size size) {
    final gridPaint = Paint()
      ..color = gridColor
      ..strokeWidth = 0.8;

    for (int i = 1; i < columns * 2; i++) {
      final x = size.width * i / (columns * 2);
      canvas.drawLine(Offset(x, 0), Offset(x, size.height), gridPaint);
    }
    canvas.drawLine(
      Offset(0, size.height * 0.5),
      Offset(size.width, size.height * 0.5),
      gridPaint,
    );

    for (int wave = 0; wave < 2; wave++) {
      final path = Path();
      final amp = size.height * (wave == 0 ? 0.25 : 0.14);
      final freq = wave == 0 ? 2.4 : 4.2;
      final shift = wave == 0 ? phase : -phase * 1.3;

      for (double x = 0; x <= size.width; x += 3) {
        final t = x / size.width;
        final envelope = math.sin(t * math.pi);
        final y = size.height * 0.52 +
            math.sin(t * math.pi * freq + shift) * amp * envelope;
        if (x == 0) {
          path.moveTo(x, y);
        } else {
          path.lineTo(x, y);
        }
      }

      final paint = Paint()
        ..color = accent.withValues(alpha: wave == 0 ? 0.92 : 0.36)
        ..style = PaintingStyle.stroke
        ..strokeWidth = wave == 0 ? 2.2 : 1.3;
      canvas.drawPath(path, paint);
    }
  }

  @override
  bool shouldRepaint(covariant _SignalPainter old) =>
      old.phase != phase || old.accent != accent || old.columns != columns;
}
