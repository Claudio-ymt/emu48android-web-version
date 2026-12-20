(() => {
  'use strict';

  const form = document.getElementById('replayForm');
  const editor = document.getElementById('replayEditor');
  const status = document.getElementById('replayStatus');
  const error = document.getElementById('replayError');
  const stepsList = document.getElementById('replaySteps');
  const runButton = document.getElementById('replayRun');
  const nextButton = document.getElementById('replayNext');
  const resetButton = document.getElementById('replayReset');
  const copyButton = document.getElementById('replayCopy');
  const share = document.getElementById('replayShare');
  const keypad = document.getElementById('replayKeypad');
  const operations = new Map([
    ['add', { key: 107, symbol: '+', label: 'Somar' }],
    ['sub', { key: 109, symbol: '−', label: 'Subtrair' }],
    ['mul', { key: 106, symbol: '×', label: 'Multiplicar' }],
    ['div', { key: 111, symbol: '÷', label: 'Dividir' }]
  ]);
  const keyLabels = new Map([
    [8, '←'], [9, 'ALPHA'], [13, 'ENTER'], [16, 'Shift branco'], [17, 'Shift laranja'],
    [32, 'SPC'], [38, '↑'], [39, '→'], [40, '↓'], [72, 'MODE'], [80, 'SYMB'],
    [83, 'SIN'], [84, 'COS'], [87, '+/−'], [106, '×'], [107, '+'], [109, '−'],
    [111, '÷'], [112, 'F1'], [113, 'F2'], [117, 'F6'], [190, '.']
  ]);
  const formatter = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 6, useGrouping: false });
  const resultFormatter = new Intl.NumberFormat('pt-BR', { maximumSignificantDigits: 12, useGrouping: false });
  const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
  const verificationError = 'A pilha da HP 50g não confirmou o resultado. Clique em Recomeçar para tentar novamente.';

  function readNumber(input) {
    const text = String(input).trim().replace(',', '.').replace(/^([+-]?)\./, (_, sign) => sign + '0.');
    if (!/^[+-]?\d{1,7}(?:\.\d{1,6})?$/.test(text)) {
      throw new Error('Use números decimais com até 7 dígitos inteiros e 6 casas decimais.');
    }
    return Number(text);
  }

  function readOperation(params) {
    const kind = params.get('kind') ?? 'real';
    const op = params.get('op') ?? 'add';
    if ((params.get('v') ?? '1') !== '1' ||
        !['real', 'complex', 'phasor'].includes(kind) || !operations.has(op)) {
      throw new Error('Esse link contém um tipo de cálculo ou uma operação desconhecida.');
    }
    const a = readNumber(params.get('a') ?? '12');
    const b = readNumber(params.get('b') ?? '7');
    const ai = kind === 'real' ? 0 : readNumber(params.get('ai') ?? '0');
    const bi = kind === 'real' ? 0 : readNumber(params.get('bi') ?? '0');
    if (kind === 'phasor' && (a < 0 || b < 0)) {
      throw new Error('O módulo de cada fasor deve ser maior ou igual a zero.');
    }
    if (op === 'div' && b === 0 && (kind !== 'complex' || bi === 0)) {
      throw new Error('Escolha um divisor diferente de zero.');
    }
    return { kind, op, a, b, ai, bi };
  }

  function operationUrl(operation) {
    const { kind, op, a, b, ai, bi } = operation;
    const url = new URL(location.pathname, location.origin);
    url.search = new URLSearchParams({ v: '1', kind, op, a, b });
    if (kind !== 'real') {
      url.searchParams.set('ai', ai);
      url.searchParams.set('bi', bi);
    }
    return url;
  }

  function numberKeys(number, approximate = false) {
    const digits = String(Math.abs(number));
    const text = approximate && !digits.includes('.') ? digits + '.' : digits;
    const keys = Array.from(text, char => char === '.' ? 190 : char.charCodeAt(0));
    if (number < 0) keys.push(87);
    return keys;
  }

  function describe(kind, re, im, format = formatter) {
    const first = format.format(re);
    const second = format.format(im);
    if (kind === 'phasor') return first + '∠' + second + '°';
    if (kind === 'complex') return '(' + first + (im < 0 ? ' − ' : ' + ') + format.format(Math.abs(im)) + 'i)';
    return first;
  }

  function makeSteps({ kind, op, a, b, ai, bi }) {
    const operator = operations.get(op);
    const steps = [];
    const add = (text, keys) => steps.push({ text, keys });
    const enter = (value, approximate = false) => [...numberKeys(value, approximate), 13];
    add('Colocar a HP 50g em modo RPN', [72, 113, 40, 13, 117]);

    if (kind === 'phasor') {
      add('Selecionar graus', [72, 40, 40, 113, 38, 13, 117]);
      for (const [name, magnitude, angle] of [['primeiro', a, ai], ['segundo', b, bi]]) {
        add('Calcular a parte real do ' + name + ' fasor com módulo × COS(ângulo)',
          [...enter(magnitude, true), ...enter(angle, true), 84, 106]);
        add('Calcular a parte imaginária com módulo × SIN(ângulo)',
          [...enter(magnitude, true), ...enter(angle, true), 83, 106]);
        const unit = [17, 49, 40, 40, 40, 117];
        if (name === 'primeiro') unit.push(117);
        add('Multiplicar a parte imaginária por i e obter a forma retangular numérica',
          [...unit, 106, 107, 17, 13]);
      }
    } else {
      for (const [name, first, second] of [['primeiro', a, ai], ['segundo', b, bi]]) {
        add('Inserir o ' + name + ' valor ' + describe(kind, first, second),
          kind === 'real' ? enter(first) : [16, 109, ...numberKeys(first), 17, 32, ...numberKeys(second), 13]);
      }
    }
    add(operator.label + ' os dois valores', [operator.key, 17, 13]);
    if (kind === 'phasor') {
      add('Duplicar o resultado e calcular o módulo com ABS', [13, 16, 111]);
      add('Trocar os níveis da pilha e calcular o ângulo com ARG', [39, 17, 111]);
    }
    return steps;
  }

  function expectedResult({ kind, op, a, b, ai, bi }) {
    // The reference only checks the replay. The displayed result comes from the HP stack.
    const radians = degrees => (degrees % 360) * Math.PI / 180;
    if (kind === 'phasor') {
      const [ac, bc] = [radians(ai), radians(bi)];
      [a, ai, b, bi] = [a * Math.cos(ac), a * Math.sin(ac), b * Math.cos(bc), b * Math.sin(bc)];
    }
    let real, imaginary;
    if (op === 'add') [real, imaginary] = [a + b, ai + bi];
    if (op === 'sub') [real, imaginary] = [a - b, ai - bi];
    if (op === 'mul') [real, imaginary] = [a * b - ai * bi, a * bi + ai * b];
    if (op === 'div') {
      const norm = b * b + bi * bi;
      [real, imaginary] = [(a * b + ai * bi) / norm, (ai * b - a * bi) / norm];
    }
    if (kind === 'phasor') return [Math.hypot(real, imaginary), Math.atan2(imaginary, real) * 180 / Math.PI];
    return [real, imaginary];
  }

  const close = (actual, expected) => Math.abs(actual - expected) <= 1e-8 * Math.max(1, Math.abs(expected));

  async function verifiedResult(operation) {
    const [expectedFirst, expectedSecond] = expectedResult(operation);
    const module = window.Module;
    const polar = operation.kind === 'phasor';
    const complex = operation.kind === 'complex';
    const deadline = performance.now() + 1800;
    do {
      if (module._web_replay_depth() === (polar ? 2 : 1)) {
        const first = module._web_replay_number(polar ? 2 : 1, 0);
        let second = (polar || complex) ? module._web_replay_number(1, complex ? 1 : 0) : 0;
        if (complex && !Number.isFinite(second) && close(0, expectedSecond)) second = 0;
        const secondMatches = polar
          ? expectedFirst === 0 || (first === 0 && close(first, expectedFirst)) ||
            close(((second - expectedSecond + 540) % 360) - 180, 0)
          : close(second, expectedSecond);
        if (Number.isFinite(second) && close(first, expectedFirst) && secondMatches) return [first, second];
      }
      await pause(150);
    } while (performance.now() < deadline);
    throw new Error(verificationError);
  }

  function updateFields() {
    const kind = form.elements.kind.value;
    const primary = kind === 'phasor' ? 'Módulo' : kind === 'complex' ? 'Parte real' : 'Número';
    const secondary = kind === 'phasor' ? 'Ângulo em graus' : 'Parte imaginária';
    for (const prefix of ['first', 'second']) {
      document.getElementById(prefix + 'Label').textContent = primary;
      document.getElementById(prefix + 'SecondaryLabel').textContent = secondary;
    }
    for (const label of form.querySelectorAll('[data-secondary]')) {
      label.hidden = kind === 'real';
      label.querySelector('input').required = kind !== 'real';
    }
  }

  function showError(message) {
    error.hidden = false;
    error.textContent = message;
  }

  const params = new URLSearchParams(location.search);
  for (const name of ['kind', 'op', 'a', 'b', 'ai', 'bi']) {
    if (params.has(name)) form.elements[name].value = params.get(name);
  }
  if (!form.elements.kind.value) form.elements.kind.value = 'real';
  if (!form.elements.op.value) form.elements.op.value = 'add';
  updateFields();
  form.elements.kind.addEventListener('change', updateFields);
  form.addEventListener('submit', event => {
    event.preventDefault();
    try {
      location.assign(operationUrl(readOperation(new FormData(form))));
    } catch (problem) {
      showError(problem.message);
    }
  });

  keypad.open = matchMedia('(min-width: 720px)').matches;
  let operation;
  try {
    operation = readOperation(params);
  } catch (problem) {
    showError(problem.message);
    editor.open = true;
  }

  const steps = operation ? makeSteps(operation) : [];
  if (operation) {
    const { kind, a, ai, b, bi, op } = operation;
    document.getElementById('replayExpression').textContent =
      describe(kind, a, ai) + ' ' + operations.get(op).symbol + ' ' + describe(kind, b, bi);
  }
  const stepItems = steps.map(step => {
    const li = document.createElement('li');
    li.textContent = step.text;
    const keys = document.createElement('kbd');
    keys.hidden = true;
    keys.textContent = step.keys.map(code => keyLabels.get(code) ?? String.fromCharCode(code)).join(' · ');
    li.append(document.createElement('br'), keys);
    stepsList.append(li);
    return { li, keys };
  });

  let index = 0;
  let running = false;
  let failed = false;

  function updateButtons() {
    runButton.disabled = running || failed || index >= steps.length;
    nextButton.disabled = runButton.disabled;
    resetButton.hidden = index === 0 && !failed;
    resetButton.disabled = running;
  }

  async function execute(all) {
    if (running || failed || index >= steps.length) return;
    running = true;
    updateButtons();
    const stop = all ? steps.length : index + 1;
    try {
      while (index < stop) {
        const step = steps[index];
        if (index > 0) {
          stepItems[index - 1].li.removeAttribute('aria-current');
          stepItems[index - 1].keys.hidden = true;
        }
        stepItems[index].li.setAttribute('aria-current', 'step');
        stepItems[index].keys.hidden = false;
        status.textContent = 'Passo ' + (index + 1) + ' de ' + steps.length + '. ' + step.text + '.';
        for (const code of step.keys) await window.emu50gReplayKey(code);
        await pause(170);
        ++index;
      }
      if (index === steps.length) {
        const [first, second] = await verifiedResult(operation);
        const displayed = operation.kind === 'phasor' && first === 0
          ? 'módulo zero (ângulo indefinido)'
          : describe(operation.kind, first, second, resultFormatter);
        status.textContent = operation.kind === 'phasor'
          ? 'Resultado em polar. A HP 50g retornou ' + displayed + '. Nível 2 é o módulo e nível 1 é o ângulo em graus.'
          : 'Cálculo concluído. A HP 50g retornou ' + displayed + ' no nível 1 da pilha.';
      } else {
        status.textContent = 'Passo ' + index + ' de ' + steps.length + ' concluído.';
      }
    } catch (problem) {
      failed = true;
      console.error('Replay interrupted', problem);
      showError(problem.message === verificationError
        ? problem.message : 'O emulador interrompeu a demonstração. Use Recomeçar para tentar novamente.');
    } finally {
      running = false;
      updateButtons();
    }
  }

  runButton.addEventListener('click', () => { execute(true); });
  nextButton.addEventListener('click', () => { execute(false); });
  resetButton.addEventListener('click', () => location.reload());
  copyButton.addEventListener('click', async () => {
    const url = operationUrl(operation).href;
    try {
      await navigator.clipboard.writeText(url);
      copyButton.textContent = 'Link copiado';
    } catch {
      share.hidden = false;
      const input = share.querySelector('input');
      input.value = url;
      input.select();
    }
  });

  if (!operation) {
    status.textContent = 'Escolha uma operação válida acima.';
    document.getElementById('loader').remove();
    return;
  }

  window.emu50gBoot({
    loadError: 'Não foi possível carregar a HP 50g. Recarregue a página para tentar novamente.',
    onReady() {
      setTimeout(() => {
        status.textContent = 'Pronto para reproduzir.';
        copyButton.disabled = false;
        updateButtons();
      }, 550);
    }
  });
})();
