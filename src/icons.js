(function () {
  const React = window.React;
  const h = React.createElement;

  function makeIcon(paths) {
    return function Icon(props) {
      const { className = 'w-4 h-4', style, ...rest } = props || {};
      return h(
        'svg',
        Object.assign(
          {
            xmlns: 'http://www.w3.org/2000/svg',
            width: 24,
            height: 24,
            viewBox: '0 0 24 24',
            fill: 'none',
            stroke: 'currentColor',
            strokeWidth: 2,
            strokeLinecap: 'round',
            strokeLinejoin: 'round',
            className,
            style,
          },
          rest
        ),
        paths.map((item, idx) => h(item[0], Object.assign({ key: idx }, item[1])))
      );
    };
  }

  window.AppIcons = {
    BookOpen: makeIcon([
      ['path', { d: 'M12 7v14' }],
      ['path', { d: 'M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z' }],
    ]),
    Brain: makeIcon([
      ['path', { d: 'M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z' }],
      ['path', { d: 'M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z' }],
      ['path', { d: 'M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4' }],
      ['path', { d: 'M17.599 6.5a3 3 0 0 0 .399-1.375' }],
      ['path', { d: 'M6.003 5.125A3 3 0 0 0 6.401 6.5' }],
      ['path', { d: 'M3.477 10.896a4 4 0 0 1 .585-.396' }],
      ['path', { d: 'M19.938 10.5a4 4 0 0 1 .585.396' }],
      ['path', { d: 'M6 18a4 4 0 0 1-1.967-.516' }],
      ['path', { d: 'M19.967 17.484A4 4 0 0 1 18 18' }],
    ]),
    CheckCircle2: makeIcon([
      ['circle', { cx: 12, cy: 12, r: 10 }],
      ['path', { d: 'm9 12 2 2 4-4' }],
    ]),
    XCircle: makeIcon([
      ['circle', { cx: 12, cy: 12, r: 10 }],
      ['path', { d: 'm15 9-6 6' }],
      ['path', { d: 'm9 9 6 6' }],
    ]),
    Search: makeIcon([
      ['circle', { cx: 11, cy: 11, r: 8 }],
      ['path', { d: 'm21 21-4.3-4.3' }],
    ]),
    Plus: makeIcon([
      ['path', { d: 'M5 12h14' }],
      ['path', { d: 'M12 5v14' }],
    ]),
    Pencil: makeIcon([
      ['path', { d: 'M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z' }],
      ['path', { d: 'm15 5 4 4' }],
    ]),
    Trash2: makeIcon([
      ['path', { d: 'M3 6h18' }],
      ['path', { d: 'M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6' }],
      ['path', { d: 'M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2' }],
      ['line', { x1: 10, x2: 10, y1: 11, y2: 17 }],
      ['line', { x1: 14, x2: 14, y1: 11, y2: 17 }],
    ]),
    RotateCcw: makeIcon([
      ['path', { d: 'M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8' }],
      ['path', { d: 'M3 3v5h5' }],
    ]),
    Sparkles: makeIcon([
      ['path', { d: 'M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z' }],
      ['path', { d: 'M20 3v4' }],
      ['path', { d: 'M22 5h-4' }],
      ['path', { d: 'M4 17v2' }],
      ['path', { d: 'M5 18H3' }],
    ]),
    Volume2: makeIcon([
      ['path', { d: 'M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z' }],
      ['path', { d: 'M16 9a5 5 0 0 1 0 6' }],
      ['path', { d: 'M19.364 18.364a9 9 0 0 0 0-12.728' }],
    ]),
    Layers: makeIcon([
      ['path', { d: 'm12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z' }],
      ['path', { d: 'm22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65' }],
      ['path', { d: 'm22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65' }],
    ]),
    X: makeIcon([
      ['path', { d: 'M18 6 6 18' }],
      ['path', { d: 'm6 6 12 12' }],
    ]),
    Eye: makeIcon([
      ['path', { d: 'M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0' }],
      ['circle', { cx: 12, cy: 12, r: 3 }],
    ]),
    EyeOff: makeIcon([
      ['path', { d: 'M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49' }],
      ['path', { d: 'M14.084 14.158a3 3 0 0 1-4.242-4.242' }],
      ['path', { d: 'M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143' }],
      ['path', { d: 'm2 2 20 20' }],
    ]),
    HelpCircle: makeIcon([
      ['circle', { cx: 12, cy: 12, r: 10 }],
      ['path', { d: 'M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3' }],
      ['path', { d: 'M12 17h.01' }],
    ]),
    ChevronLeft: makeIcon([['path', { d: 'm15 18-6-6 6-6' }]]),
    ChevronRight: makeIcon([['path', { d: 'm9 18 6-6-6-6' }]]),
    Trophy: makeIcon([
      ['path', { d: 'M6 9H4.5a2.5 2.5 0 0 1 0-5H6' }],
      ['path', { d: 'M18 9h1.5a2.5 2.5 0 0 0 0-5H18' }],
      ['path', { d: 'M4 22h16' }],
      ['path', { d: 'M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22' }],
      ['path', { d: 'M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22' }],
      ['path', { d: 'M18 2H6v7a6 6 0 0 0 12 0V2Z' }],
    ]),
    History: makeIcon([
      ['path', { d: 'M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8' }],
      ['path', { d: 'M3 3v5h5' }],
      ['path', { d: 'M12 7v5l4 2' }],
    ]),
    Database: makeIcon([
      ['ellipse', { cx: 12, cy: 5, rx: 9, ry: 3 }],
      ['path', { d: 'M3 5V19A9 3 0 0 0 21 19V5' }],
      ['path', { d: 'M3 12A9 3 0 0 0 21 12' }],
    ]),
    Download: makeIcon([
      ['path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }],
      ['polyline', { points: '7 10 12 15 17 10' }],
      ['line', { x1: 12, x2: 12, y1: 15, y2: 3 }],
    ]),
    Upload: makeIcon([
      ['path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }],
      ['polyline', { points: '17 8 12 3 7 8' }],
      ['line', { x1: 12, x2: 12, y1: 3, y2: 15 }],
    ]),
    RefreshCw: makeIcon([
      ['path', { d: 'M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8' }],
      ['path', { d: 'M21 3v5h-5' }],
      ['path', { d: 'M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16' }],
      ['path', { d: 'M8 16H3v5' }],
    ]),
    ExternalLink: makeIcon([
      ['path', { d: 'M15 3h6v6' }],
      ['path', { d: 'M10 14 21 3' }],
      ['path', { d: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6' }],
    ]),
    Target: makeIcon([
      ['circle', { cx: 12, cy: 12, r: 10 }],
      ['circle', { cx: 12, cy: 12, r: 6 }],
      ['circle', { cx: 12, cy: 12, r: 2 }],
    ]),
    Flag: makeIcon([
      ['path', { d: 'M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z' }],
      ['line', { x1: 4, x2: 4, y1: 22, y2: 15 }],
    ]),
    Play: makeIcon([
      ['polygon', { points: '6 3 20 12 6 21 6 3' }],
    ]),
    Keyboard: makeIcon([
      ['rect', { width: 20, height: 16, x: 2, y: 4, rx: 2 }],
      ['path', { d: 'M6 8h.01' }],
      ['path', { d: 'M10 8h.01' }],
      ['path', { d: 'M14 8h.01' }],
      ['path', { d: 'M18 8h.01' }],
      ['path', { d: 'M8 12h.01' }],
      ['path', { d: 'M12 12h.01' }],
      ['path', { d: 'M16 12h.01' }],
      ['path', { d: 'M7 16h10' }],
    ]),
    Sun: makeIcon([
      ['circle', { cx: 12, cy: 12, r: 4 }],
      ['path', { d: 'M12 2v2' }],
      ['path', { d: 'M12 20v2' }],
      ['path', { d: 'm4.93 4.93 1.41 1.41' }],
      ['path', { d: 'm17.66 17.66 1.41 1.41' }],
      ['path', { d: 'M2 12h2' }],
      ['path', { d: 'M20 12h2' }],
      ['path', { d: 'm6.34 17.66-1.41 1.41' }],
      ['path', { d: 'm19.07 4.93-1.41 1.41' }],
    ]),
    Moon: makeIcon([
      ['path', { d: 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z' }],
    ]),
    BarChart3: makeIcon([
      ['path', { d: 'M3 3v16a2 2 0 0 0 2 2h16' }],
      ['path', { d: 'M18 17V9' }],
      ['path', { d: 'M13 17V5' }],
      ['path', { d: 'M8 17v-3' }],
    ]),
    Flame: makeIcon([
      ['path', { d: 'M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z' }],
    ]),
    LayoutGrid: makeIcon([
      ['rect', { width: 7, height: 7, x: 3, y: 3, rx: 1 }],
      ['rect', { width: 7, height: 7, x: 14, y: 3, rx: 1 }],
      ['rect', { width: 7, height: 7, x: 14, y: 14, rx: 1 }],
      ['rect', { width: 7, height: 7, x: 3, y: 14, rx: 1 }],
    ]),
    List: makeIcon([
      ['line', { x1: 8, x2: 21, y1: 6, y2: 6 }],
      ['line', { x1: 8, x2: 21, y1: 12, y2: 12 }],
      ['line', { x1: 8, x2: 21, y1: 18, y2: 18 }],
      ['line', { x1: 3, x2: 3.01, y1: 6, y2: 6 }],
      ['line', { x1: 3, x2: 3.01, y1: 12, y2: 12 }],
      ['line', { x1: 3, x2: 3.01, y1: 18, y2: 18 }],
    ]),
    Info: makeIcon([
      ['circle', { cx: 12, cy: 12, r: 10 }],
      ['path', { d: 'M12 16v-4' }],
      ['path', { d: 'M12 8h.01' }],
    ]),
    Home: makeIcon([
      ['path', { d: 'M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8' }],
      ['path', { d: 'M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' }],
    ]),
    Languages: makeIcon([
      ['path', { d: 'm5 8 6 6' }],
      ['path', { d: 'm4 14 6-6 2-3' }],
      ['path', { d: 'M2 5h12' }],
      ['path', { d: 'M7 2h1' }],
      ['path', { d: 'm22 22-5-10-5 10' }],
      ['path', { d: 'M14 18h6' }],
    ]),
    ArrowLeftRight: makeIcon([
      ['path', { d: 'M8 3 4 7l4 4' }],
      ['path', { d: 'M4 7h16' }],
      ['path', { d: 'm16 21 4-4-4-4' }],
      ['path', { d: 'M20 17H4' }],
    ]),
    Video: makeIcon([
      ['path', { d: 'm16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5' }],
      ['rect', { x: 2, y: 6, width: 14, height: 12, rx: 2 }],
    ]),
    Clock: makeIcon([
      ['circle', { cx: 12, cy: 12, r: 10 }],
      ['polyline', { points: '12 6 12 12 16 14' }],
    ]),
    PictureInPicture2: makeIcon([
      ['path', { d: 'M21 9V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10c0 1.1.9 2 2 2h4' }],
      ['rect', { width: 10, height: 7, x: 12, y: 13, rx: 2 }],
    ]),
    Maximize2: makeIcon([
      ['polyline', { points: '15 3 21 3 21 9' }],
      ['polyline', { points: '9 21 3 21 3 15' }],
      ['line', { x1: 21, x2: 14, y1: 3, y2: 10 }],
      ['line', { x1: 3, x2: 10, y1: 21, y2: 14 }],
    ]),
    Minimize2: makeIcon([
      ['polyline', { points: '4 14 10 14 10 20' }],
      ['polyline', { points: '20 10 14 10 14 4' }],
      ['line', { x1: 14, x2: 21, y1: 10, y2: 3 }],
      ['line', { x1: 3, x2: 10, y1: 21, y2: 14 }],
    ]),
  };
})();
