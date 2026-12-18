(() => {
  'use strict';

  const skinPicker = document.querySelector('.skin-picker');
  const skinLinks = skinPicker.querySelectorAll('[data-skin-choice]');

  function showSelectedSkin() {
    const url = new URL(location.href);
    const selected = url.searchParams.get('skin') === 'skeuomorphic' ? 'skeuomorphic' : 'classic';
    document.documentElement.dataset.skin = selected;
    for (const link of skinLinks) {
      const linkUrl = new URL(url);
      linkUrl.searchParams.set('skin', link.dataset.skinChoice);
      link.href = linkUrl.href;
      if (link.dataset.skinChoice === selected) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  }

  skinPicker.addEventListener('click', event => {
    const link = event.target.closest('[data-skin-choice]');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (link.getAttribute('aria-current') === 'true') return;
    history.pushState(null, '', link.href);
    showSelectedSkin();
  });
  window.addEventListener('popstate', showSelectedSkin);
  showSelectedSkin();

  const keypad = document.getElementById('calculatorKeys');
  const screen = document.getElementById('screenKeys');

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

  function keyButton([code, label, left, right, alpha, variant, accessibleName]) {
    const key = document.createElement('button');
    key.type = 'button';
    key.className = 'calc-key';
    if (variant) key.classList.add('calc-key--' + variant);
    const shift = variant === 'shift-left' || variant === 'shift-right';
    if (!left && !right && !shift) key.classList.add('calc-key--plain');
    key.dataset.key = code;
    key.setAttribute('aria-label', accessibleName || label);

    if (left || right || shift) {
      const legends = document.createElement('span');
      legends.className = 'key-legends';
      legends.setAttribute('aria-hidden', 'true');
      for (const [position, text] of [['left', left], ['right', right]]) {
        if (!text) continue;
        const legend = document.createElement('span');
        legend.className = 'key-legend-' + position;
        legend.textContent = text;
        legends.append(legend);
      }
      key.append(legends);
    }

    const face = document.createElement('span');
    face.className = 'key-face';
    face.textContent = label;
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
    key.setAttribute('aria-label', 'Display ' + label);
    screen.append(key);
  }

  const calculator = keypad.closest('.calculator');
  const nativeKeys = new Map();
  const pointers = new Map();
  const physicalKeys = new Map();
  const pulseQueue = [];
  let pulseActive = false;
  let pulseTimer;

  const minPress = 90;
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
      Module._web_key_down(code);
      displayNative(code, true);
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
      Module._web_key_up(code);
      displayNative(code, false);
    }
  }

  function playPulse() {
    const key = pulseQueue.shift();
    if (!key) {
      pulseActive = false;
      return;
    }
    pulseActive = true;
    const code = Number(key.dataset.key);
    const pressed = keyDown(code);
    key.toggleAttribute('data-native', pressed);
    pulseTimer = setTimeout(() => {
      if (pressed) keyUp(code);
      if (!nativeKeys.has(code) || !keypad.contains(key)) key.removeAttribute('data-native');
      pulseTimer = setTimeout(playPulse, 45);
    }, minPress);
  }

  function tap(key) {
    pulseQueue.push(key);
    if (!pulseActive) playPulse();
  }

  function stopContact(event, canceled) {
    const press = pointers.get(event.pointerId);
    if (!press) return;
    pointers.delete(event.pointerId);
    clearTimeout(press.timer);
    press.key.removeAttribute('data-contact');
    if (press.held) keyUp(press.code);
    else if (!canceled) tap(press.key);
  }

  calculator.addEventListener('pointerdown', event => {
    const key = event.target.closest('button[data-key]');
    if (!key || event.button !== 0 || !emulatorReady()) return;
    // Keep mouse clicks from moving focus off the calculator's keyboard input.
    if (event.pointerType === 'mouse') event.preventDefault();
    key.setPointerCapture(event.pointerId);
    key.setAttribute('data-contact', '');
    const press = {
      key, code: Number(key.dataset.key), x: event.clientX, y: event.clientY, held: false
    };
    pointers.set(event.pointerId, press);
    press.timer = setTimeout(() => { press.held = keyDown(press.code); }, holdDelay);
  });

  calculator.addEventListener('pointermove', event => {
    const press = pointers.get(event.pointerId);
    if (press && Math.hypot(event.clientX - press.x, event.clientY - press.y) > swipeDistance) {
      stopContact(event, true);
    }
  });
  calculator.addEventListener('pointerup', event => stopContact(event, false));
  calculator.addEventListener('pointercancel', event => stopContact(event, true));
  calculator.addEventListener('lostpointercapture', event => stopContact(event, true));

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
    for (const press of pointers.values()) clearTimeout(press.timer);
    pointers.clear();
    physicalKeys.clear();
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

  document.addEventListener('keydown', event => {
    if (!emulatorReady() || event.defaultPrevented) return;
    const interactive = event.target.closest?.('a, button, input, select, summary, textarea, [contenteditable]');
    if (interactive && !calculator.contains(interactive)) return;
    if (interactive && ['Tab', 'Enter', 'Space'].includes(event.code)) return;
    if (event.code === 'Tab' && event.shiftKey) return;
    if (event.altKey || event.metaKey) return;
    const code = physicalKeyToVirtKey(event);
    if (!code) return;
    event.preventDefault();
    if (!event.repeat && keyDown(code)) physicalKeys.set(event.code, code);
  }, true);

  document.addEventListener('keyup', event => {
    const code = physicalKeys.get(event.code);
    if (code === undefined) return;
    event.preventDefault();
    physicalKeys.delete(event.code);
    keyUp(code);
  }, true);
})();
