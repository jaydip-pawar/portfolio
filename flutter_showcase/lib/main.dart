import 'dart:js_interop';
import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';

@JS('window.location.search')
external String get _jsLocationSearch;

@JS('window.addEventListener')
external void _jsAddEventListener(String type, JSFunction listener);

@JS('window.parent.postMessage')
external void _jsPostToParent(JSAny? message, String targetOrigin);

extension type _JsMessageEvent(JSObject _) implements JSObject {
  external JSAny? get data;
}

void main() => runApp(const FlutterRuntimeLabApp());

class _LabPalette {
  const _LabPalette(this.id, this.name, this.bg, this.surface, this.accent, this.ink);
  final String id;
  final String name;
  final Color bg;
  final Color surface;
  final Color accent;
  final Color ink;
}

const _palettes = <_LabPalette>[
  _LabPalette('obsidian', 'Obsidian', Color(0xFF090B0E), Color(0xFF131922), Color(0xFF1AD2FF), Color(0xFFF2F5F8)),
  _LabPalette('phosphor', 'Phosphor', Color(0xFF070D0B), Color(0xFF0F1B17), Color(0xFF38F5A6), Color(0xFFECF4F0)),
  _LabPalette('clay', 'Clay', Color(0xFF120F0D), Color(0xFF1F1915), Color(0xFFF59E0B), Color(0xFFFAF4EC)),
  _LabPalette('paper', 'Paper', Color(0xFFF5F2EB), Color(0xFFFFFFFF), Color(0xFF0052FF), Color(0xFF111317)),
];

class _DemoModule {
  const _DemoModule(this.title, this.metric, this.harmonics, this.label);
  final String title;
  final String metric;
  final double harmonics;
  final String label;
}

const _modules = <_DemoModule>[
  _DemoModule('Cifro FFI', '64 KiB AEAD', 2.4, 'XChaCha20 Stream'),
  _DemoModule('PaySpeak', '668 KB ONNX', 3.6, 'Neural Audio PCM'),
  _DemoModule('iMobile', '6s → 2s Auth', 1.8, 'Parallel Handshake'),
  _DemoModule('Shivmudra', 'Devanagari IME', 3.0, 'Unicode Syllables'),
];

int _paletteIndexFromId(String? id) {
  if (id == null) return 0;
  final idx = _palettes.indexWhere((p) => p.id == id);
  return idx >= 0 ? idx : 0;
}

int _columnsFromForm(String? form) {
  switch (form) {
    case 'phone':
      return 2;
    case 'tablet':
      return 2;
    case 'desktop':
      return 4;
    case 'browser':
      return 4;
    default:
      return 2;
  }
}

class FlutterRuntimeLabApp extends StatefulWidget {
  const FlutterRuntimeLabApp({super.key});

  @override
  State<FlutterRuntimeLabApp> createState() => _FlutterRuntimeLabAppState();
}

class _FlutterRuntimeLabAppState extends State<FlutterRuntimeLabApp>
    with SingleTickerProviderStateMixin {
  late int _paletteIdx;
  int _selectedModule = 0;
  int? _manualDensity;
  String _hostForm = 'phone';
  double _frequency = 1.6;
  bool _paused = false;

  late final Ticker _ticker;
  final ValueNotifier<double> _phaseNotifier = ValueNotifier<double>(0);
  final ValueNotifier<int> _fpsNotifier = ValueNotifier<int>(60);
  final ValueNotifier<int> _rebuildsNotifier = ValueNotifier<int>(0);

  Duration _lastElapsed = Duration.zero;
  int _frames = 0;
  double _accum = 0;
  int _rootBuildsThisSec = 0;

  @override
  void initState() {
    super.initState();
    final initialParams = _readInitialQuery();
    _paletteIdx = _paletteIndexFromId(initialParams['theme']);
    _hostForm = initialParams['form'] ?? 'phone';

    _installHostBridge();

    _ticker = createTicker((elapsed) {
      if (_paused) {
        _lastElapsed = elapsed;
        return;
      }
      final dt = (elapsed - _lastElapsed).inMicroseconds / 1e6;
      _lastElapsed = elapsed;
      if (dt > 0 && dt < 0.25) {
        // Repaint CustomPainter directly via Listenable — ZERO widget rebuilds!
        _phaseNotifier.value += dt * _frequency * 2.2;
        _frames++;
        _accum += dt;
        if (_accum >= 0.45) {
          _fpsNotifier.value = (_frames / _accum).clamp(1, 144).round();
          _rebuildsNotifier.value = _rootBuildsThisSec;
          _rootBuildsThisSec = 0;
          _frames = 0;
          _accum = 0;
        }
      }
    })..start();

    WidgetsBinding.instance.addPostFrameCallback((_) {
      try {
        _jsPostToParent({'type': 'jp:flutter-ready'}.jsify(), '*');
      } catch (_) {}
    });
  }

  Map<String, String> _readInitialQuery() {
    try {
      final raw = _jsLocationSearch;
      if (raw.isEmpty) return const {};
      return Uri.splitQueryString(raw.startsWith('?') ? raw.substring(1) : raw);
    } catch (_) {
      return const {};
    }
  }

  void _installHostBridge() {
    try {
      _jsAddEventListener(
        'message',
        ((JSAny event) {
          final msgEvent = event as _JsMessageEvent;
          final rawData = msgEvent.data?.dartify();
          if (rawData is! Map) return;
          final type = rawData['type'];
          if (type == 'jp:sync') {
            final theme = rawData['theme'] as String?;
            final form = rawData['form'] as String?;
            final nextPalette = theme != null ? _paletteIndexFromId(theme) : _paletteIdx;
            final nextForm = form ?? _hostForm;
            if (nextPalette != _paletteIdx || nextForm != _hostForm) {
              setState(() {
                _paletteIdx = nextPalette;
                _hostForm = nextForm;
                if (form != null) _manualDensity = null;
              });
            }
          }
        }).toJS,
      );
    } catch (_) {}
  }

  void _selectPalette(int idx, {bool notifyHost = true}) {
    setState(() => _paletteIdx = idx);
    if (notifyHost) {
      try {
        _jsPostToParent(
          {'type': 'jp:flutter-theme', 'theme': _palettes[idx].id}.jsify(),
          '*',
        );
      } catch (_) {}
    }
  }

  @override
  void dispose() {
    _ticker.dispose();
    _phaseNotifier.dispose();
    _fpsNotifier.dispose();
    _rebuildsNotifier.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    _rootBuildsThisSec++;
    final p = _palettes[_paletteIdx];
    final mod = _modules[_selectedModule];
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
          child: LayoutBuilder(
            builder: (context, viewport) {
              final autoCols = viewport.maxWidth >= 500
                  ? 4
                  : viewport.maxWidth >= 340
                      ? _columnsFromForm(_hostForm).clamp(2, 4)
                      : 2;
              final cols = _manualDensity ?? autoCols;
              final compact = viewport.maxWidth < 340 || viewport.maxHeight < 310;

              return Padding(
                padding: EdgeInsets.all(compact ? 10 : 13),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    // Header Telemetry Strip
                    Row(
                      children: [
                        Container(
                          width: 7,
                          height: 7,
                          decoration: BoxDecoration(
                            color: p.accent,
                            shape: BoxShape.circle,
                          ),
                        ),
                        const SizedBox(width: 7),
                        Expanded(
                          child: Text(
                            compact
                                ? 'FLUTTER 3.47 · ${viewport.maxWidth.round()}×${viewport.maxHeight.round()}'
                                : 'FLUTTER 3.47 RUNTIME · ${viewport.maxWidth.round()}×${viewport.maxHeight.round()}px',
                            style: TextStyle(
                              fontFamily: 'monospace',
                              fontSize: 10,
                              fontWeight: FontWeight.w700,
                              letterSpacing: 0.8,
                              color: p.ink,
                            ),
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                        // Live Zero-Rebuild Badge (updates via ValueListenableBuilder only!)
                        ValueListenableBuilder<int>(
                          valueListenable: _rebuildsNotifier,
                          builder: (_, rebuilds, __) => Container(
                            margin: const EdgeInsets.only(right: 5),
                            padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2.5),
                            decoration: BoxDecoration(
                              color: p.surface,
                              borderRadius: BorderRadius.circular(999),
                              border: Border.all(color: border),
                            ),
                            child: Text(
                              '$rebuilds rebuild/s',
                              style: TextStyle(
                                fontFamily: 'monospace',
                                fontSize: 9.2,
                                fontWeight: FontWeight.w600,
                                color: rebuilds == 0 ? p.accent : subtle,
                              ),
                            ),
                          ),
                        ),
                        ValueListenableBuilder<int>(
                          valueListenable: _fpsNotifier,
                          builder: (_, fps, __) => Container(
                            padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2.5),
                            decoration: BoxDecoration(
                              color: p.accent.withValues(alpha: 0.14),
                              borderRadius: BorderRadius.circular(999),
                              border: Border.all(color: p.accent.withValues(alpha: 0.4)),
                            ),
                            child: Text(
                              '$fps FPS',
                              style: TextStyle(
                                fontFamily: 'monospace',
                                fontSize: 9.5,
                                fontWeight: FontWeight.w700,
                                color: p.accent,
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                    SizedBox(height: compact ? 8 : 10),

                    // Live CustomPainter Canvas (Zero-Rebuild RepaintBoundary)
                    Expanded(
                      flex: 5,
                      child: RepaintBoundary(
                        child: Container(
                          decoration: BoxDecoration(
                            color: p.surface,
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(color: border),
                          ),
                          clipBehavior: Clip.antiAlias,
                          child: Stack(
                            children: [
                              Positioned.fill(
                                child: CustomPaint(
                                  painter: _SignalPainter(
                                    phaseListenable: _phaseNotifier,
                                    accent: p.accent,
                                    gridColor: border,
                                    columns: cols,
                                    harmonics: mod.harmonics,
                                  ),
                                ),
                              ),
                              Positioned(
                                left: 10,
                                top: 8,
                                child: Text(
                                  '${mod.title} · ${mod.label} · ${cols}c',
                                  style: TextStyle(
                                    fontFamily: 'monospace',
                                    fontSize: 9.5,
                                    color: subtle,
                                  ),
                                ),
                              ),
                              Positioned(
                                right: 8,
                                bottom: 8,
                                child: FilledButton.tonal(
                                  style: FilledButton.styleFrom(
                                    backgroundColor: p.accent.withValues(alpha: 0.16),
                                    foregroundColor: p.accent,
                                    padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 3),
                                    minimumSize: Size.zero,
                                    tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                                  ),
                                  onPressed: () => setState(() => _paused = !_paused),
                                  child: Text(
                                    _paused ? 'Resume' : 'Pause',
                                    style: const TextStyle(fontFamily: 'monospace', fontSize: 10),
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                    SizedBox(height: compact ? 7 : 9),

                    // Adaptive Grid — ALL 4 modules always stay visible & interactive!
                    Expanded(
                      flex: compact ? 5 : 4,
                      child: LayoutBuilder(
                        builder: (context, constraints) {
                          final rowCount = (_modules.length / cols).ceil();
                          final cellW = (constraints.maxWidth - (cols - 1) * 7) / cols;
                          final cellH = ((constraints.maxHeight - (rowCount - 1) * 7) / rowCount)
                              .clamp(38.0, 200.0);

                          return GridView.builder(
                            physics: const NeverScrollableScrollPhysics(),
                            gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                              crossAxisCount: cols,
                              crossAxisSpacing: 7,
                              mainAxisSpacing: 7,
                              childAspectRatio: (cellW / cellH).clamp(0.8, 5.5),
                            ),
                            itemCount: _modules.length,
                            itemBuilder: (context, i) {
                              final item = _modules[i];
                              final selected = i == _selectedModule;
                              return InkWell(
                                borderRadius: BorderRadius.circular(10),
                                onTap: () => setState(() => _selectedModule = i),
                                child: AnimatedContainer(
                                  duration: const Duration(milliseconds: 220),
                                  curve: Curves.easeOutCubic,
                                  padding: EdgeInsets.symmetric(
                                    horizontal: compact ? 8 : 10,
                                    vertical: compact ? 6 : 8,
                                  ),
                                  decoration: BoxDecoration(
                                    color: selected
                                        ? p.accent.withValues(alpha: isLight ? 0.1 : 0.13)
                                        : p.surface,
                                    borderRadius: BorderRadius.circular(10),
                                    border: Border.all(
                                      color: selected
                                          ? p.accent.withValues(alpha: 0.72)
                                          : border,
                                    ),
                                  ),
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    mainAxisAlignment: MainAxisAlignment.center,
                                    children: [
                                      Text(
                                        item.title,
                                        style: TextStyle(
                                          fontSize: compact ? 10.5 : 11.2,
                                          fontWeight: FontWeight.w700,
                                          color: p.ink,
                                        ),
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
                                      ),
                                      const SizedBox(height: 2),
                                      Text(
                                        item.metric,
                                        style: TextStyle(
                                          fontFamily: 'monospace',
                                          fontSize: compact ? 9 : 9.6,
                                          color: selected ? p.accent : subtle,
                                        ),
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
                                      ),
                                    ],
                                  ),
                                ),
                              );
                            },
                          );
                        },
                      ),
                    ),
                    SizedBox(height: compact ? 6 : 8),

                    // Interactive Controls Bar (Syncs themes bidirectionally with Astro host!)
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 6),
                      decoration: BoxDecoration(
                        color: p.surface,
                        borderRadius: BorderRadius.circular(11),
                        border: Border.all(color: border),
                      ),
                      child: Wrap(
                        alignment: WrapAlignment.spaceBetween,
                        crossAxisAlignment: WrapCrossAlignment.center,
                        spacing: 8,
                        runSpacing: 5,
                        children: [
                          Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              for (int i = 0; i < _palettes.length; i++)
                                Padding(
                                  padding: const EdgeInsets.only(right: 5),
                                  child: GestureDetector(
                                    onTap: () => _selectPalette(i, notifyHost: true),
                                    child: AnimatedContainer(
                                      duration: const Duration(milliseconds: 180),
                                      width: 16,
                                      height: 16,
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
                              for (final col in [2, 4])
                                Padding(
                                  padding: const EdgeInsets.only(left: 4),
                                  child: InkWell(
                                    borderRadius: BorderRadius.circular(6),
                                    onTap: () => setState(() => _manualDensity = col),
                                    child: Container(
                                      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                      decoration: BoxDecoration(
                                        color: cols == col
                                            ? p.accent.withValues(alpha: 0.2)
                                            : Colors.transparent,
                                        borderRadius: BorderRadius.circular(6),
                                        border: Border.all(
                                          color: cols == col ? p.accent : border,
                                        ),
                                      ),
                                      child: Text(
                                        '${col}c',
                                        style: TextStyle(
                                          fontFamily: 'monospace',
                                          fontSize: 9.5,
                                          fontWeight: FontWeight.w700,
                                          color: cols == col ? p.accent : subtle,
                                        ),
                                      ),
                                    ),
                                  ),
                                ),
                            ],
                          ),
                          SizedBox(
                            width: compact ? 84 : 106,
                            height: 20,
                            child: SliderTheme(
                              data: SliderTheme.of(context).copyWith(
                                trackHeight: 2.2,
                                thumbShape: const RoundSliderThumbShape(enabledThumbRadius: 5),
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
              );
            },
          ),
        ),
      ),
    );
  }
}

class _SignalPainter extends CustomPainter {
  _SignalPainter({
    required this.phaseListenable,
    required this.accent,
    required this.gridColor,
    required this.columns,
    required this.harmonics,
  }) : super(repaint: phaseListenable);

  final ValueNotifier<double> phaseListenable;
  final Color accent;
  final Color gridColor;
  final int columns;
  final double harmonics;

  @override
  void paint(Canvas canvas, Size size) {
    final phase = phaseListenable.value;
    final gridPaint = Paint()
      ..color = gridColor
      ..strokeWidth = 0.8;

    final gridCols = (columns * 2).clamp(4, 10);
    for (int i = 1; i < gridCols; i++) {
      final x = size.width * i / gridCols;
      canvas.drawLine(Offset(x, 0), Offset(x, size.height), gridPaint);
    }
    canvas.drawLine(
      Offset(0, size.height * 0.52),
      Offset(size.width, size.height * 0.52),
      gridPaint,
    );

    for (int wave = 0; wave < 2; wave++) {
      final path = Path();
      final amp = size.height * (wave == 0 ? 0.25 : 0.14);
      final freq = wave == 0 ? harmonics : harmonics * 1.75;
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
        ..color = accent.withValues(alpha: wave == 0 ? 0.94 : 0.36)
        ..style = PaintingStyle.stroke
        ..strokeWidth = wave == 0 ? 2.1 : 1.2;
      canvas.drawPath(path, paint);
    }
  }

  @override
  bool shouldRepaint(covariant _SignalPainter old) =>
      old.accent != accent || old.columns != columns || old.harmonics != harmonics;
}
