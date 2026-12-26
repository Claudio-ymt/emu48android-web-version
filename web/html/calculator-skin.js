(() => {
  'use strict';

  const keypad = document.getElementById('calculatorKeys');
  const screen = document.getElementById('screenKeys');
  const language = document.documentElement.lang;
  const keyNamesByLanguage = {
    'pt-BR': {
      Store: 'Armazenar', Up: 'Para cima', Left: 'Para a esquerda',
      Right: 'Para a direita', Down: 'Para baixo', Quote: 'Aspas',
      Backspace: 'Apagar', Power: 'Potência', 'Square root': 'Raiz quadrada',
      'Change sign': 'Trocar sinal', Inverse: 'Inverso', Divide: 'Dividir',
      Multiply: 'Multiplicar', 'Left shift': 'Shift esquerdo', Subtract: 'Subtrair',
      'Right shift': 'Shift direito', Add: 'Somar', 'On or cancel': 'Ligar ou cancelar',
      'Decimal point': 'Ponto decimal', Space: 'Espaço'
    },
    'es': {
      Store: 'Guardar', Up: 'Arriba', Left: 'Izquierda', Right: 'Derecha',
      Down: 'Abajo', Quote: 'Comillas', Backspace: 'Borrar', Power: 'Potencia',
      'Square root': 'Raíz cuadrada', 'Change sign': 'Cambiar signo', Inverse: 'Inverso',
      Divide: 'Dividir', Multiply: 'Multiplicar', 'Left shift': 'Shift izquierdo',
      Subtract: 'Restar', 'Right shift': 'Shift derecho', Add: 'Sumar',
      'On or cancel': 'Encender o cancelar', 'Decimal point': 'Punto decimal', Space: 'Espacio'
    },
    'de': {
      Store: 'Speichern', Up: 'Nach oben', Left: 'Nach links', Right: 'Nach rechts',
      Down: 'Nach unten', Quote: 'Anführungszeichen', Backspace: 'Löschen', Power: 'Potenz',
      'Square root': 'Quadratwurzel', 'Change sign': 'Vorzeichen wechseln', Inverse: 'Kehrwert',
      Divide: 'Dividieren', Multiply: 'Multiplizieren', 'Left shift': 'Linke Umschalttaste',
      Subtract: 'Subtrahieren', 'Right shift': 'Rechte Umschalttaste', Add: 'Addieren',
      'On or cancel': 'Einschalten oder abbrechen', 'Decimal point': 'Dezimalpunkt', Space: 'Leerzeichen'
    }
  };
  const keyNames = keyNamesByLanguage[language] ?? {};
  const screenKeyPrefix = { 'pt-BR': 'Menu da tela ', es: 'Menú de pantalla ', de: 'Bildschirmmenü ' };

  // Virtual keys from keyb4950.kmi, in the physical HP 50g layout.
  const functions = [
    [112, 'F1', 'Y=', '', 'A'],
    [113, 'F2', 'WIN', '', 'B'],
    [114, 'F3', 'GRAPH', '', 'C'],
    [115, 'F4', '2D/3D', '', 'D'],
    [116, 'F5', 'TBLSET', '', 'E'],
    [117, 'F6', 'TABLE', '', 'F']
  ];
  const navigation = [
    [71, 'APPS', 'FILES', 'BEGIN', 'G'],
    [72, 'MODE', 'CUSTOM', 'END', 'H'],
    [73, 'TOOL', 'i', '|', 'I'],
    [74, 'VAR', 'UPDIR', 'COPY', 'J'],
    [75, 'STO▸', 'RCL', 'CUT', 'K', '', 'Store'],
    [76, 'NXT', 'PREV', 'PASTE', 'L']
  ];
  const directions = [
    [38, '', '', '', '', 'direction', 'Up'],
    [37, '', '', '', '', 'direction', 'Left'],
    [39, '', '', '', '', 'direction', 'Right'],
    [40, '', '', '', '', 'direction', 'Down']
  ];
  const rows = [
    [
      [77, 'HIST', 'CMD', 'UNDO', 'M'],
      [78, 'EVAL', 'PRG', 'CHARS', 'N'],
      [79, '′', 'MTRW', 'EQW', 'O', '', 'Quote'],
      [80, 'SYMB', 'MTH', 'CAT', 'P'],
      [8, '⟵', 'DEL', 'CLEAR', '', '', 'Backspace']
    ], [
      [81, 'Yˣ', 'eˣ', 'LN', 'Q', '', 'Power'],
      [82, '√x', 'x²', 'ˣ√y', 'R', '', 'Square root'],
      [83, 'SIN', 'ASIN', 'Σ', 'S'],
      [84, 'COS', 'ACOS', '∂', 'T'],
      [85, 'TAN', 'ATAN', '∫', 'U']
    ], [
      [86, 'EEX', '10ˣ', 'LOG', 'V'],
      [87, '+/−', '≠', '=', 'W', '', 'Change sign'],
      [88, 'X', '≤', '<', 'X'],
      [89, '1/X', '≥', '>', 'Y', '', 'Inverse'],
      [111, '÷', 'ABS', 'ARG', 'Z', 'operator', 'Divide']
    ], [
      [9, 'ALPHA', 'USER', 'ENTRY', '', 'alpha'],
      [55, '7', 'S.SLV', 'NUM.SLV', '', 'number'],
      [56, '8', 'EXP&LN', 'TRIG', '', 'number'],
      [57, '9', 'FINANCE', 'TIME', '', 'number'],
      [106, '×', '[ ]', '″ ″', '', 'operator', 'Multiply']
    ], [
      [16, '', '', '', '', 'shift-left', 'Left shift'],
      [52, '4', 'CALC', 'ALG', '', 'number'],
      [53, '5', 'MATRICES', 'STAT', '', 'number'],
      [54, '6', 'CONVERT', 'UNITS', '', 'number'],
      [109, '−', '( )', '−', '', 'operator', 'Subtract']
    ], [
      [17, '', '', '', '', 'shift-right', 'Right shift'],
      [49, '1', 'ARITH', 'CMPLX', '', 'number'],
      [50, '2', 'DEF', 'LIB', '', 'number'],
      [51, '3', '#', 'BASE', '', 'number'],
      [107, '+', '{ }', '« »', '', 'operator', 'Add']
    ], [
      [27, 'ON', 'CONT', 'OFF', '', 'on', 'On or cancel'],
      [48, '0', '∞', '→', '', 'number'],
      [190, '.', '::', '↵', '', 'number', 'Decimal point'],
      [32, 'SPC', 'π', ',', '', '', 'Space'],
      [13, 'ENTER', 'ANS', '→NUM', '', 'enter']
    ]
  ];

  // Draw the printed symbols on a shared 16-unit grid with optical widths.
  const keySymbols = new Map([
    ['|', [5, 'M2.5 3v10']],
    ['eˣ', [16, 'M2 9h6c0-5-6-4-6 0 0 3 3 5 6 3 M10 2l4 5m0-5-4 5']],
    ['x²', [16, 'M2 7l6 6m0-6-6 6 M10 4c0-3 5-3 5-1 0 2-5 3-5 5h5']],
    ['ˣ√y', [24, 'M1 3l4 5m0-5L1 8 M6 9h2l3 5 3-12h9 M17 6l2.5 4m2.5-4-4 8']],
    ['Σ', [11, 'M9.5 3h-8l4.5 5-4.5 5h8']],
    ['∂', [10, 'M3 2c4 0 6 4 5 8-1 4-6 4-6 0 0-3 4-4 6-2']],
    ['∫', [9, 'M7.5 2c-4-2-3.5 4-4 7-.4 4-1.5 6-3 5']],
    ['10ˣ', [22, 'M2 5l3-2v10 M2 13h6 M10 7c0-5 6-5 6 0v2c0 5-6 5-6 0z M18 2l3 4m0-4-3 4']],
    ['≠', [12, 'M2 6h8M2 10h8M8 3l-4 10']],
    ['=', [12, 'M2 6h8M2 10h8']],
    ['≤', [12, 'M9 3 3 6.5 9 10M3 13h6']],
    ['<', [11, 'M9 4 2 8l7 4']],
    ['≥', [12, 'M3 3l6 3.5L3 10m0 3h6']],
    ['>', [11, 'M2 4l7 4-7 4']],
    ['[ ]', [15, 'M5 3H2v10h3m5-10h3v10h-3']],
    ['″ ″', [15, 'M3 4 2 8m4-4L5 8m6-4-1 4m4-4-1 4']],
    ['( )', [15, 'M5 3C1 6 1 10 5 13m5-10c4 3 4 7 0 10']],
    ['−', [11, 'M2 8h7']],
    ['#', [12, 'M5 3 3 13m6-10L7 13M2 6h8m-9 4h8']],
    ['{ }', [16, 'M6 3C1 2 5 7 1 8c4 1 0 6 5 5m4-10c5-1 1 4 5 5-4 1 0 6-5 5']],
    ['« »', [22, 'M5 5 1 8l4 3m4-6L5 8l4 3m4-6 4 3-4 3m4-6 4 3-4 3']],
    ['∞', [18, 'M9 8c-2.3-2.4-3.3-3-4.8-3a3 3 0 0 0 0 6C6 11 7.4 9.5 9 8c2.3-2.4 3.3-3 4.8-3a3 3 0 0 1 0 6C12 11 10.6 9.5 9 8z']],
    ['→', [15, 'M1.5 8h12m-4-3 4 3-4 3']],
    ['::', [11, 'M3 5v.6m5-.6v.6m-5 5v.6m5-.6v.6']],
    ['↵', [16, 'M14 3v6H2.5m4-3-4 3 4 3']],
    ['π', [13, 'M1.5 7c0-2 1.5-3 3.5-3h6.5M5 4c0 4-.5 6-2 8m5.5-8v6c0 1.5 1 2.5 3 1.5']],
    [',', [6, 'M3.5 9.5c.2 2-.4 3.5-2 4.5']],
    ['▸', [7, 'M1 3l5 5-5 5z']],
    ['′', [7, 'M4.5 4 2.5 8']],
    ['⟵', [20, 'M1 8l6-5v3h12v4H7v3z']],
    ['Yˣ', [18, 'M1.5 4l4 5 4-5M5.5 9v4 M12 2l4.5 5m0-5L12 7']],
    ['√x', [20, 'M1 9h2l3 4L9 3h10 M12 7l5.5 6m0-6L12 13']],
    ['+/−', [27, 'M2 8h7M5.5 4.5v7 M15 3l-4 10 M18 8h7']],
    ['÷', [15, 'M2 8h11m-5.5-4v.3m0 7.4v.3']],
    ['×', [14, 'M3 4l8 8m0-8-8 8']],
    ['+', [14, 'M2 8h10M7 3v10']],
    ['.', [6, 'M3 11v.4']]
  ]);

  function drawKeySymbol([width, outline], className) {
    const namespace = 'http://www.w3.org/2000/svg';
    const symbol = document.createElementNS(namespace, 'svg');
    symbol.setAttribute('class', className);
    symbol.setAttribute('aria-hidden', 'true');
    symbol.setAttribute('viewBox', `0 0 ${width} 16`);
    symbol.setAttribute('width', width);
    symbol.setAttribute('height', '16');
    const path = document.createElementNS(namespace, 'path');
    path.setAttribute('d', outline);
    symbol.append(path);
    return symbol;
  }

  function keyButton([code, label, left, right, alpha, variant, accessibleName]) {
    const key = document.createElement('button');
    key.type = 'button';
    key.className = 'calc-key';
    if (variant) key.classList.add('calc-key--' + variant);
    const shift = variant === 'shift-left' || variant === 'shift-right';
    if (!left && !right && !shift) key.classList.add('calc-key--plain');
    key.dataset.key = code;
    key.setAttribute('aria-label', keyNames[accessibleName] || accessibleName || label);

    if (left || right || shift) {
      const legends = document.createElement('span');
      legends.className = 'key-legends';
      legends.setAttribute('aria-hidden', 'true');
      for (const [position, text] of [['left', left], ['right', right]]) {
        if (!text) continue;
        const legend = document.createElement('span');
        legend.className = 'key-legend-' + position;
        const symbol = keySymbols.get(text);
        if (symbol) legend.append(drawKeySymbol(symbol, 'key-legend-symbol'));
        else if (text === '→NUM') legend.append(drawKeySymbol(keySymbols.get('→'), 'key-legend-symbol'), 'NUM');
        else legend.textContent = text;
        legends.append(legend);
      }
      key.append(legends);
    }

    const face = document.createElement('span');
    face.className = 'key-face';
    if (label) {
      const faceLabel = document.createElement('span');
      faceLabel.className = 'key-face-label';
      const symbol = keySymbols.get(label);
      if (label === 'STO▸') {
        faceLabel.append('STO', drawKeySymbol(keySymbols.get('▸'), 'key-face-symbol key-face-symbol--solid key-face-symbol--inline'));
      } else if (symbol) {
        const className = label === '⟵' ? 'key-face-symbol key-face-symbol--solid' : 'key-face-symbol';
        faceLabel.append(drawKeySymbol(symbol, className));
      } else {
        faceLabel.textContent = label;
      }
      face.append(faceLabel);
    }
    if (shift || variant === 'direction') {
      const arrow = document.createElement('span');
      arrow.className = shift ? 'key-shift-arrow' : 'key-direction-arrow';
      face.append(arrow);
    }
    if (alpha) {
      const letter = document.createElement('span');
      letter.className = 'key-alpha';
      letter.textContent = alpha;
      face.append(letter);
    }
    key.append(face);
    if (variant === 'on') {
      const cancel = document.createElement('small');
      cancel.className = 'key-cancel';
      cancel.textContent = 'CANCEL';
      key.append(cancel);
    }
    return key;
  }

  function keyGroup(className, keys) {
    const group = document.createElement('div');
    group.className = className;
    group.append(...keys.map(keyButton));
    return group;
  }

  const nav = keyGroup('calculator-nav', navigation);
  nav.append(keyGroup('dpad', directions));
  keypad.append(
    keyGroup('key-function', functions.map(key => [...key, 'soft'])),
    nav,
    ...rows.map(keys => keyGroup('key-row', keys))
  );
  for (const [code, label] of functions) {
    const key = document.createElement('button');
    key.type = 'button';
    key.tabIndex = -1;
    key.dataset.key = code;
    key.setAttribute('aria-label', (screenKeyPrefix[language] ?? 'Display ') + label);
    screen.append(key);
  }

  const calculator = keypad.closest('.calculator');
  const nativeKeys = new Map();
  const pointers = new Map();
  const physicalKeys = new Map();
  const pendingShifts = new Set();
  const pulseQueue = [];
  const tapFeedback = new Map();
  let pulseActive = false;
  let pulseTimer;
  let lastRelease;
  let recordedUse = false;

  // The ROM needs time to debounce contacts even after reading the matrix.
  const minPress = 100;
  const physicalMinPress = 120;
  const releaseGap = 40;
  const repeatGap = 155;
  const repeatPress = 140;
  const scanDebounce = 25;
  const scanRetry = 12;
  const scanLimit = 260;
  const holdDelay = 170;
  const swipeDistance = 9;

  function emulatorReady() {
    return typeof window.Module?._web_key_down === 'function' && Module.canvas.width === 538 &&
      !document.querySelector('#loader:not(.hidden)');
  }

  function displayNative(code, pressed) {
    for (const key of keypad.querySelectorAll('[data-key="' + code + '"]')) {
      key.toggleAttribute('data-native', pressed);
    }
  }

  function keyDown(code) {
    if (!emulatorReady()) return false;
    const count = nativeKeys.get(code) || 0;
    if (count === 0) {
      Module.lastKeyActivity = performance.now();
      Module._web_key_down(code);
      displayNative(code, true);
      if (!recordedUse) {
        recordedUse = true;
        window.gtag?.('event', 'calculator_used');
      }
    }
    nativeKeys.set(code, count + 1);
    return true;
  }

  function keyUp(code) {
    const count = nativeKeys.get(code);
    if (count > 1) {
      nativeKeys.set(code, count - 1);
    } else if (count === 1) {
      nativeKeys.delete(code);
      Module.lastKeyActivity = performance.now();
      Module._web_key_up(code);
      displayNative(code, false);
    }
  }

  function playPulse() {
    const press = pulseQueue[0];
    if (!press) {
      pulseActive = false;
      return;
    }
    pulseActive = true;
    // Releasing and pressing the same matrix contact needs extra time
    // for the ROM's release debounce. Other keys can follow sooner.
    const sameKey = lastRelease?.code === press.code;
    const sinceRelease = sameKey ? performance.now() - lastRelease.time : Infinity;
    if (sinceRelease < repeatGap) {
      pulseTimer = setTimeout(playPulse, repeatGap - sinceRelease);
      return;
    }
    pulseQueue.shift();
    const { code, key } = press;
    let duration = key ? minPress : physicalMinPress;
    if (sinceRelease < repeatGap + releaseGap) duration = Math.max(duration, repeatPress);
    const pressed = keyDown(code);
    const scanDeadline = performance.now() + scanLimit;
    key?.toggleAttribute('data-native', pressed);
    function finish() {
      if (pressed && performance.now() < scanDeadline) {
        const age = Module._web_key_scan_age?.() ?? Infinity;
        if (age < scanDebounce) {
          pulseTimer = setTimeout(finish, age < 0 ? scanRetry : scanDebounce - age);
          return;
        }
      }
      if (pressed) keyUp(code);
      lastRelease = { code, time: performance.now() };
      if (key && (!nativeKeys.has(code) || !keypad.contains(key))) key.removeAttribute('data-native');
      pulseTimer = setTimeout(playPulse, releaseGap);
    }
    pulseTimer = setTimeout(() => {
      press.finish = finish;
      if (press.released) finish();
    }, duration);
  }

  function queuePress(code, released, key) {
    const press = { code, key, released };
    pulseQueue.push(press);
    if (!pulseActive) playPulse();
    return press;
  }

  function tap(key) {
    // A quick tap can wait behind earlier input. Acknowledge it immediately.
    if (pulseActive) {
      key.setAttribute('data-tap', '');
      clearTimeout(tapFeedback.get(key));
      tapFeedback.set(key, setTimeout(() => {
        key.removeAttribute('data-tap');
        tapFeedback.delete(key);
      }, 95));
    }
    queuePress(Number(key.dataset.key), true, key);
  }

  function stopContact(event, canceled) {
    const press = pointers.get(event.pointerId);
    if (!press) return;
    pointers.delete(event.pointerId);
    clearTimeout(press.timer);
    press.key.removeAttribute('data-contact');
    if (press.held) keyUp(press.code);
    else if (!canceled) {
      forwardPendingShifts();
      tap(press.key);
    }
  }

  calculator.addEventListener('pointerdown', event => {
    const key = event.target.closest('button[data-key]');
    if (!key || event.button !== 0 || !emulatorReady()) return;
    const touch = event.pointerType === 'touch';
    // Touch already has implicit capture and may turn into a native scroll.
    // Wait for a tap or hold before changing the appearance of the key.
    if (!touch) {
      key.setPointerCapture(event.pointerId);
      key.setAttribute('data-contact', '');
    }
    const press = {
      key, code: Number(key.dataset.key), x: event.clientX, y: event.clientY, held: false
    };
    pointers.set(event.pointerId, press);
    press.timer = setTimeout(() => {
      forwardPendingShifts();
      press.held = keyDown(press.code);
      if (touch && press.held) key.setAttribute('data-contact', '');
    }, holdDelay);
  }, { passive: true });

  // Keep clicking a calculator key from taking focus off physical key entry.
  calculator.addEventListener('mousedown', event => {
    if (event.button === 0 && event.target.closest('button[data-key]') && emulatorReady()) {
      event.preventDefault();
    }
  });

  calculator.addEventListener('pointermove', event => {
    const press = pointers.get(event.pointerId);
    if (press && Math.hypot(event.clientX - press.x, event.clientY - press.y) > swipeDistance) {
      stopContact(event, true);
    }
  }, { passive: true });
  calculator.addEventListener('pointerup', event => stopContact(event, false), { passive: true });
  calculator.addEventListener('pointercancel', event => stopContact(event, true), { passive: true });
  calculator.addEventListener('lostpointercapture', event => stopContact(event, true), { passive: true });

  calculator.addEventListener('click', event => {
    const key = event.target.closest('button[data-key]');
    if (!key || !emulatorReady()) return;
    if (event.detail === 0) tap(key); // Keyboard and assistive technology activation.
    else if (document.activeElement === key) key.blur();
  });

  function releaseAllKeys() {
    clearTimeout(pulseTimer);
    pulseQueue.length = 0;
    pulseActive = false;
    lastRelease = undefined;
    for (const [key, timer] of tapFeedback) {
      clearTimeout(timer);
      key.removeAttribute('data-tap');
    }
    tapFeedback.clear();
    for (const press of pointers.values()) clearTimeout(press.timer);
    pointers.clear();
    physicalKeys.clear();
    pendingShifts.clear();
    for (const code of nativeKeys.keys()) Module._web_key_up(code);
    nativeKeys.clear();
    for (const key of calculator.querySelectorAll('[data-native], [data-contact]')) {
      key.removeAttribute('data-native');
      key.removeAttribute('data-contact');
    }
  }

  window.addEventListener('blur', releaseAllKeys);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) releaseAllKeys();
  });
  function physicalKeyToVirtKey(event) {
    var code = event.code || '';
    if (/^Digit[0-9]$/.test(code)) return code.charCodeAt(5);
    if (/^Key[A-Z]$/.test(code)) return code.charCodeAt(3);
    if (/^F([1-9]|1[0-9]|2[0-4])$/.test(code)) return 111 + parseInt(code.substring(1), 10);
    if (/^Numpad[0-9]$/.test(code)) return 96 + parseInt(code.substring(6), 10);

    switch (code) {
      case 'Backspace': return 8;
      case 'Tab': return 9;
      case 'Enter':
      case 'NumpadEnter': return 13;
      case 'Escape': return 27;
      case 'Space': return 32;
      case 'PageUp': return 33;
      case 'PageDown': return 34;
      case 'End': return 35;
      case 'Home': return 36;
      case 'ArrowLeft': return 37;
      case 'ArrowUp': return 38;
      case 'ArrowRight': return 39;
      case 'ArrowDown': return 40;
      case 'Delete': return 46;
      case 'ShiftLeft':
      case 'ShiftRight': return 16;
      case 'ControlLeft':
      case 'ControlRight': return 17;
      case 'NumpadMultiply': return 106;
      case 'NumpadAdd': return 107;
      case 'NumpadSubtract': return 109;
      case 'NumpadDecimal':
      case 'NumpadComma': return 110;
      case 'NumpadDivide': return 111;
      case 'Semicolon': return 186;
      case 'Equal': return 187;
      case 'Comma': return 188;
      case 'Minus': return 189;
      case 'Period': return 190;
      case 'Slash': return 191;
      case 'Backquote': return 192;
      case 'BracketLeft': return 219;
      case 'Backslash': return 220;
      case 'BracketRight': return 221;
      case 'Quote': return 222;
      default: return 0;
    }
  }

  const shiftedOperators = new Map([['+', 107], ['*', 106], ['-', 109], ['/', 111]]);

  function forwardPendingShifts() {
    for (const shift of pendingShifts) {
      if (keyDown(16)) physicalKeys.set(shift, { code: 16, modifier: true });
    }
    pendingShifts.clear();
  }

  document.addEventListener('keydown', event => {
    if (!emulatorReady() || event.defaultPrevented) return;
    const interactive = event.target.closest?.('a, button, input, select, summary, textarea, [contenteditable]');
    if (interactive && !calculator.contains(interactive)) return;
    if (event.code === 'Tab' && event.shiftKey) {
      pendingShifts.clear();
      return;
    }
    if (interactive && ['Tab', 'Enter', 'Space'].includes(event.code)) return;
    if (event.altKey || event.metaKey) return;
    const operator = event.shiftKey && shiftedOperators.get(event.key);
    const code = operator || physicalKeyToVirtKey(event);
    if (!code) return;
    event.preventDefault();
    if (event.repeat) return;
    // A physical Shift can produce an operator or act as the HP left Shift.
    // Wait for the next key (or release) before sending it to the calculator.
    if (code === 16) {
      pendingShifts.add(event.code);
      return;
    }
    if (operator) pendingShifts.clear();
    else forwardPendingShifts();
    // Keep modifiers available for chords. Give ordinary keys a full scan
    // even when a short physical key press ends before the ROM reads it.
    if (code === 17) {
      if (keyDown(code)) physicalKeys.set(event.code, { code, modifier: true });
    } else {
      physicalKeys.set(event.code, queuePress(code, false));
    }
  }, true);

  document.addEventListener('keyup', event => {
    if (pendingShifts.delete(event.code)) {
      event.preventDefault();
      if (emulatorReady()) tap(keypad.querySelector('button[data-key="16"]'));
      return;
    }
    const press = physicalKeys.get(event.code);
    if (!press) return;
    event.preventDefault();
    physicalKeys.delete(event.code);
    if (press.modifier) {
      keyUp(press.code);
    } else {
      press.released = true;
      press.finish?.();
    }
  }, true);
})();
