(() => {
  'use strict';

  const messagesByLanguage = {
    'en': {
      readSaved: 'The saved HP file could not be read.',
      runProgram: ' Press EVAL to run it.',
      installLibrary: ' Follow its README to install it. See ⓘ for the usual steps.',
      restore: ' Follow the author’s restore or setup steps.',
      useData: ' Use it on the stack or save it with STO.',
      importing: 'Importing...',
      unzip: 'Unzip this archive and import the HP binary file inside.',
      signature: 'Choose a compatible HP 48/49/50g binary file.',
      size: 'The file is larger than 512 KB.',
      imported: name => name + ' is on stack level 1.',
      saved: ' File and calculator memory saved in this browser.',
      saveFileFailed: ' The browser could not save a copy of the file.',
      saveMemoryFailed: ' The browser could not save the calculator memory.',
      memory: 'The calculator does not have enough free memory for this file.',
      busy: 'Wait for the calculator to finish, then try again.',
      rpn: 'On the calculator: MODE → Operating Mode → RPN → OK. Then press Retry import.',
      unsupported: 'This file is not a supported HP binary object. Extract ZIP downloads first.',
      readFailed: 'The HP file could not be read.',
      loadFailed: 'The calculator could not load. Refresh the page to try again.'
    },
    'pt-BR': {
      readSaved: 'Não foi possível ler o arquivo salvo.',
      runProgram: ' Pressione EVAL para rodar.',
      installLibrary: ' Siga o README para instalar a biblioteca. Use ⓘ para ver os passos básicos.',
      restore: ' Siga as instruções de restauração ou instalação do autor.',
      useData: ' Use o objeto na pilha ou salve com STO.',
      importing: 'Importando…',
      unzip: 'Descompacte o ZIP e importe o arquivo binário da HP.',
      signature: 'Escolha um arquivo binário compatível com a HP 48, 49 ou 50g.',
      size: 'O arquivo passa de 512 KB.',
      imported: name => name + ' está no nível 1 da pilha.',
      saved: ' Arquivo e memória da calculadora salvos neste navegador.',
      saveFileFailed: ' O navegador não conseguiu salvar uma cópia do arquivo.',
      saveMemoryFailed: ' O navegador não conseguiu salvar a memória da calculadora.',
      memory: 'A calculadora está sem memória livre para esse arquivo.',
      busy: 'Espere a calculadora terminar e tente de novo.',
      rpn: 'Na calculadora, vá a MODE → Operating Mode → RPN → OK. Depois, clique em Tentar de novo.',
      unsupported: 'Esse objeto binário não é compatível. Se for um ZIP, descompacte primeiro.',
      readFailed: 'Não foi possível ler o arquivo HP.',
      loadFailed: 'Não foi possível carregar a calculadora. Recarregue a página para tentar de novo.'
    },
    'es': {
      readSaved: 'No se pudo leer el archivo guardado.',
      runProgram: ' Pulsa EVAL para ejecutarlo.',
      installLibrary: ' Sigue las instrucciones del README para instalar la biblioteca. Pulsa ⓘ para ver los pasos básicos.',
      restore: ' Sigue las instrucciones de restauración o instalación del autor.',
      useData: ' Usa el objeto en la pila o guárdalo con STO.',
      importing: 'Importando…',
      unzip: 'Descomprime el ZIP e importa el archivo binario de HP que contiene.',
      signature: 'Selecciona un archivo binario compatible con HP 48, 49 o 50g.',
      size: 'El archivo supera los 512 KB.',
      imported: name => name + ' está en el nivel 1 de la pila.',
      saved: ' El archivo y la memoria de la calculadora se guardaron en este navegador.',
      saveFileFailed: ' El navegador no pudo guardar una copia del archivo.',
      saveMemoryFailed: ' El navegador no pudo guardar la memoria de la calculadora.',
      memory: 'La calculadora no tiene suficiente memoria libre para este archivo.',
      busy: 'Espera a que termine la calculadora y vuelve a intentarlo.',
      rpn: 'En la calculadora, ve a MODE → Operating Mode → RPN → OK. Después, pulsa Reintentar.',
      unsupported: 'Este objeto binario no es compatible. Si es un ZIP, descomprímelo primero.',
      readFailed: 'No se pudo leer el archivo HP.',
      loadFailed: 'No se pudo cargar la calculadora. Recarga la página para volver a intentarlo.'
    },
    'de': {
      readSaved: 'Die gespeicherte Datei konnte nicht gelesen werden.',
      runProgram: ' Mit EVAL startest du das Programm.',
      installLibrary: ' Installiere die Bibliothek nach Anleitung in der README-Datei. Unter ⓘ findest du die wichtigsten Schritte.',
      restore: ' Befolge die Hinweise des Autors zur Wiederherstellung oder Einrichtung.',
      useData: ' Verwende das Objekt auf dem Stack oder speichere es mit STO.',
      importing: 'Datei wird importiert …',
      unzip: 'Entpacke die ZIP-Datei und importiere die darin enthaltene HP-Binärdatei.',
      signature: 'Wähle eine Binärdatei für den HP 48, 49 oder 50g.',
      size: 'Die Datei ist größer als 512 KB.',
      imported: name => name + ' liegt auf Stack-Ebene 1.',
      saved: ' Die Datei und der Rechnerspeicher wurden in diesem Browser gespeichert.',
      saveFileFailed: ' Der Browser konnte keine Kopie der Datei speichern.',
      saveMemoryFailed: ' Der Browser konnte den Rechnerspeicher nicht speichern.',
      memory: 'Der freie Speicher des Rechners reicht für diese Datei nicht aus.',
      busy: 'Warte, bis der Rechner fertig ist, und versuche es erneut.',
      rpn: 'Wähle am Rechner MODE → Operating Mode → RPN → OK. Klicke danach auf Erneut versuchen.',
      unsupported: 'Dieses Binärobjekt wird nicht unterstützt. Entpacke eine ZIP-Datei zuerst.',
      readFailed: 'Die HP-Datei konnte nicht gelesen werden.',
      loadFailed: 'Der Rechner konnte nicht geladen werden. Lade die Seite neu und versuche es erneut.'
    }
  };
  const messages = messagesByLanguage[document.documentElement.lang] ?? messagesByLanguage.en;

  var persistQueue = Promise.resolve();
  var persistStarted = false;
  var persistenceReady = false;
  var autosaveTimer;
  var lastInteraction = -Infinity;
  const autosaveQuietTime = 400;

  function syncPersistentState(reason) {
    persistQueue = persistQueue.then(function() {
      if (!persistenceReady || Module._persist_state_now() !== 1) return false;

      return new Promise(function(resolve) {
        Module.FS.syncfs(false, function(err) {
          if (err) console.error('State sync failed:', err);
          else console.log('State synced:', reason);
          resolve(!err);
        });
      });
    }).catch(function(err) {
      console.error('State save failed:', err);
      return false;
    });

    return persistQueue;
  }

  function noteInteraction() {
    lastInteraction = performance.now();
  }

  function scheduleAutosave(reason) {
    clearTimeout(autosaveTimer);
    const lastInput = Math.max(lastInteraction, Module.lastKeyActivity ?? -Infinity);
    const remaining = autosaveQuietTime - (performance.now() - lastInput);
    if (remaining > 0) {
      autosaveTimer = setTimeout(scheduleAutosave, Math.ceil(remaining), reason);
      return;
    }
    syncPersistentState(reason);
  }

  var importButton = document.getElementById('importHpButton');
  var importFile = document.getElementById('importHpFile');
  var importStatus = document.getElementById('importHpStatus');
  var helpButton = document.getElementById('importHpHelpButton');
  var importHelp = document.getElementById('importHpHelp');
  var retryHpFile = document.getElementById('retryHpFile');
  var pendingHpImport;

  importButton.addEventListener('click', function() {
    importFile.click();
  });

  helpButton.addEventListener('click', function() {
    importHelp.hidden = !importHelp.hidden;
    helpButton.setAttribute('aria-expanded', String(!importHelp.hidden));
    if (!importHelp.hidden) importHelp.scrollIntoView({ block: 'nearest' });
  });

  retryHpFile.addEventListener('click', function() {
    if (pendingHpImport) importHpObject(pendingHpImport.file, pendingHpImport.remember);
  });

  var savedHpFiles = document.getElementById('savedHpFiles');
  var savedHpFile = document.getElementById('savedHpFile');
  var loadHpFile = document.getElementById('loadHpFile');
  var savedHpDirectory = '/persist/hp-files';

  function renderSavedHpFiles(selected = savedHpFile.value) {
    savedHpFile.replaceChildren();
    if (Module.FS.analyzePath(savedHpDirectory).exists) {
      Module.FS.readdir(savedHpDirectory).filter(function(name) {
        return name.startsWith('file-');
      }).sort().forEach(function(name) {
        savedHpFile.add(new Option(decodeURIComponent(name.slice(5)), name));
      });
    }
    if (Array.from(savedHpFile.options).some(function(option) { return option.value === selected; })) {
      savedHpFile.value = selected;
    }
    savedHpFiles.hidden = !savedHpFile.options.length;
  }

  function rememberHpFile(name, bytes) {
    var fs = Module.FS;
    if (!fs.analyzePath(savedHpDirectory).exists) fs.mkdir(savedHpDirectory);
    var label = name;
    var copy = 1;
    while (true) {
      var entry = 'file-' + encodeURIComponent(label);
      var path = savedHpDirectory + '/' + entry;
      if (!fs.analyzePath(path).exists) {
        fs.writeFile(path, bytes);
        return entry;
      }
      var previous = fs.readFile(path);
      if (previous.length === bytes.length && previous.every(function(value, i) { return value === bytes[i]; })) {
        return entry;
      }
      label = name + ' (' + ++copy + ')';
    }
  }

  importFile.addEventListener('change', function() {
    var file = importFile.files[0];
    importFile.value = '';
    if (file) importHpObject(file, true);
  });

  loadHpFile.addEventListener('click', function() {
    var option = savedHpFile.selectedOptions[0];
    if (!option || importButton.disabled) return;
    try {
      var bytes = Module.FS.readFile(savedHpDirectory + '/' + option.value);
      importHpObject(new File([bytes], option.text), false);
    } catch (err) {
      console.error('Saved HP file could not be read:', err);
      importStatus.textContent = messages.readSaved;
    }
  });

  function hpObjectNextStep(header) {
    // HP binary files store the five-nibble RPL type just after the eight-byte header.
    var type = header[8] | (header[9] << 8) | ((header[10] & 15) << 16);
    switch (type) {
      case 0x02d9d: // Program
      case 0x02dcc: // Code
        return messages.runProgram;
      case 0x02b40: // Library
        return messages.installLibrary;
      case 0x02b62: // Backup
      case 0x02a96: // Directory
        return messages.restore;
      default:
        return messages.useData;
    }
  }

  function setHpImportBusy(busy) {
    importButton.disabled = busy;
    loadHpFile.disabled = busy;
    savedHpFile.disabled = busy;
    retryHpFile.disabled = busy;
  }

  async function importHpObject(file, remember) {
    if (importButton.disabled) return;
    pendingHpImport = null;
    retryHpFile.hidden = true;

    var path = '/hp-import';
    var staged = false;
    setHpImportBusy(true);
    importStatus.textContent = messages.importing;
    try {
      var header = new Uint8Array(await file.slice(0, 11).arrayBuffer());
      var zipRecord = header[2] | (header[3] << 8);
      if (header[0] === 0x50 && header[1] === 0x4b && [0x0403, 0x0605, 0x0807].includes(zipRecord)) {
        importStatus.textContent = messages.unzip;
        return;
      }
      var signature = String.fromCharCode(...header.subarray(0, 7));
      if (header.length < 11 || (signature !== 'HPHP48-' && signature !== 'HPHP49-')) {
        importStatus.textContent = messages.signature;
        return;
      }
      if (file.size > 512 * 1024) {
        importStatus.textContent = messages.size;
        return;
      }

      var bytes = new Uint8Array(await file.arrayBuffer());
      Module.FS.writeFile(path, bytes);
      staged = true;

      var result = Module._web_import_object();
      var deadline = performance.now() + 1500;
      while (result === 3 && performance.now() < deadline) {
        await new Promise(function(resolve) { setTimeout(resolve, 50); });
        result = Module._web_import_object();
      }

      if (result === 0) {
        // Pulse the calculator's ON key to refresh the ROM's stack view.
        var onKey = 27;
        Module._web_key_down(onKey);
        await new Promise(function(resolve) { setTimeout(resolve, 200); });
        Module._web_key_up(onKey);
        var savedEntry;
        if (remember && persistenceReady) {
          try {
            savedEntry = rememberHpFile(file.name, bytes);
          } catch (err) {
            console.error('HP file could not be saved:', err);
          }
        }
        var copied = !remember || Boolean(savedEntry);
        var saved = await syncPersistentState('HP file import');
        if (saved && copied) renderSavedHpFiles(savedEntry);
        importStatus.textContent = messages.imported(file.name) + hpObjectNextStep(header) +
          (saved ? (copied ? messages.saved : messages.saveFileFailed) : messages.saveMemoryFailed);
        document.querySelector('.calculator').focus({ preventScroll: true });
      } else if (result === 2) {
        importStatus.textContent = messages.memory;
      } else if (result === 3) {
        importStatus.textContent = messages.busy;
      } else if (result === 5) {
        pendingHpImport = { file: file, remember: remember };
        retryHpFile.hidden = false;
        importStatus.textContent = messages.rpn;
      } else if (result === 1) {
        importStatus.textContent = messages.unsupported;
      } else {
        importStatus.textContent = messages.readFailed;
      }
    } catch (err) {
      console.error('HP file import failed:', err);
      importStatus.textContent = messages.readFailed;
    } finally {
      if (staged) Module.FS.unlink(path);
      setHpImportBusy(false);
    }
  }

  window.emu50gStartPersistence = function() {
    if (persistStarted) return;
    persistStarted = true;

    setTimeout(scheduleAutosave, 5000, 'startup');
    setInterval(scheduleAutosave, 15000, 'interval');
    window.addEventListener('scroll', noteInteraction, { passive: true });
    window.addEventListener('pointerdown', noteInteraction, { passive: true });
    window.addEventListener('keydown', noteInteraction, { passive: true });

    document.addEventListener('visibilitychange', function() {
      if (document.visibilityState === 'hidden') {
        clearTimeout(autosaveTimer);
        syncPersistentState('hidden');
      }
    });
    window.addEventListener('pagehide', function() {
      syncPersistentState('pagehide');
    });
  };

  const assetVersion = 'emu50g-cpu-slices-v1';
  const assetUrl = name => '/' + name + '?v=' + assetVersion;

  function showLoadError() {
    const loader = document.getElementById('loader');
    if (!loader) return;
    loader.querySelector('.loader-spinner').hidden = true;
    loader.querySelector('.loader-text').textContent = messages.loadFailed;
    loader.querySelector('.loader-subtext').hidden = true;
  }

  var Module = window.Module = {
    locateFile: function(path, prefix) {
      if (path === 'emu48.data' || path === 'emu48.wasm') {
        return assetUrl(path);
      }
      return prefix + path;
    },
    canvas: document.getElementById('canvas'),
    onAbort: showLoadError,
    preRun: [function(module) {
      var fs = module.FS || Module.FS;
      var idbfs = module.IDBFS || Module.IDBFS;

      if (!fs || !idbfs) {
        console.error('IDBFS is not available; calculator state will not persist.');
        return;
      }

      module.addRunDependency('idbfs');
      try {
        try { fs.mkdir('/persist'); } catch (e) {}
        fs.mount(idbfs, {}, '/persist');
        fs.syncfs(true, function(err) {
          if (err) console.error('Initial state sync failed:', err);
          persistenceReady = !err;
          module.removeRunDependency('idbfs');
        });
      } catch (e) {
        console.error('IDBFS mount failed:', e);
        module.removeRunDependency('idbfs');
      }
    }],
    onRuntimeInitialized: function() {
      var loader = document.getElementById('loader');
      if (loader) {
        loader.classList.add('hidden');
        setTimeout(function() { loader.remove(); }, 500);
      }
      importButton.disabled = typeof Module._web_import_object !== 'function';
      if (persistenceReady) renderSavedHpFiles();
      window.emu50gStartPersistence();
    }
  };

  async function preloadWasm() {
    try {
      const response = await fetch(assetUrl('emu48.wasm'));
      if (response.ok) Module.wasmBinary = await response.arrayBuffer();
    } catch (err) {
      // Let Emscripten retry the WASM request during startup.
      console.warn('Could not preload the emulator:', err);
    }
  }

  async function startEmulator() {
    if (typeof DecompressionStream === 'function') {
      // Download the other two assets in parallel while unpacking the data file.
      const wasm = preloadWasm();
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'script';
      link.href = assetUrl('emu48.js');
      document.head.append(link);
      try {
        const response = await fetch(assetUrl('emu48.data.gz'));
        if (!response.ok || !response.body) throw new Error('Compressed package unavailable');
        const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
        let data = await new Response(stream).arrayBuffer();
        Module.getPreloadedPackage = (_name, expectedSize) => {
          const packageData = data;
          data = null;
          return packageData?.byteLength === expectedSize ? packageData : null;
        };
      } catch (err) {
        // Emscripten will fetch the uncompressed data file itself.
        console.warn('Using the uncompressed emulator package:', err);
      }
      await wasm;
    }
    const script = document.createElement('script');
    script.src = assetUrl('emu48.js');
    script.onerror = showLoadError;
    document.head.append(script);
  }

  startEmulator();
})();
