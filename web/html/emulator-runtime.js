(() => {
  'use strict';

  const assetVersion = 'emu50g-replay-v1';
  const assetUrl = name => '/' + name + '?v=' + assetVersion;

  window.emu50gBoot = function({ preRun, onReady, loadError }) {
    const loader = document.getElementById('loader');

    function showLoadError() {
      if (!loader?.isConnected) return;
      loader.querySelector('.loader-spinner').hidden = true;
      loader.querySelector('.loader-text').textContent = loadError;
      loader.querySelector('.loader-subtext').hidden = true;
    }

    const Module = window.Module = {
      locateFile(path, prefix) {
        return path === 'emu48.data' || path === 'emu48.wasm' ? assetUrl(path) : prefix + path;
      },
      canvas: document.getElementById('canvas'),
      onAbort: showLoadError,
      preRun: preRun ? [preRun] : [],
      onRuntimeInitialized() {
        loader?.classList.add('hidden');
        setTimeout(() => loader?.remove(), 500);
        onReady?.(Module);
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
    return Module;
  };
})();
