(() => {
  'use strict';

  const calculator = document.getElementById('calculator');
  const frame = calculator.parentElement;
  const controls = document.getElementById('calculatorZoom');
  const zoomIn = document.getElementById('calculatorZoomIn');
  const zoomOut = document.getElementById('calculatorZoomOut');
  const desktop = window.matchMedia('(min-width: 720px) and (hover: hover) and (pointer: fine)');
  const step = 10;
  let zoom = 100;
  let minimum = 90;

  function setZoom(percent) {
    zoom = Math.min(100, Math.max(minimum, percent));
    if (zoom < 100) {
      const scale = zoom / 100;
      frame.style.setProperty('--calculator-scale', scale);
      frame.style.setProperty('--calculator-height', `${calculator.offsetHeight * scale}px`);
    }
    frame.classList.toggle('calculator-frame--zoomed', zoom < 100);
    zoomIn.disabled = zoom === 100;
    zoomOut.disabled = zoom === minimum;
  }

  function updateFit() {
    const bounds = frame.getBoundingClientRect();
    const panelHeight = desktop.matches ? 0 : controls.getBoundingClientRect().bottom - bounds.bottom;
    const top = bounds.top + window.scrollY;
    const availableHeight = window.innerHeight - top - panelHeight - 16;
    // offsetHeight measures the unscaled calculator.
    const fit = Math.floor(100 * availableHeight / calculator.offsetHeight);
    minimum = Math.max(step, Math.min(100 - step, fit));
    // A taller viewport when mobile browser chrome hides should not zoom the calculator back in.
    if (!desktop.matches) minimum = Math.min(minimum, zoom);
    setZoom(zoom);
  }

  function changeZoom(percent) {
    if (desktop.matches) {
      setZoom(percent);
      return;
    }

    const controlsTop = controls.getBoundingClientRect().top;
    setZoom(percent);
    if (zoom === minimum) {
      window.scrollTo(0, 0);
    } else {
      // Keep the magnifiers under the user's finger between steps.
      window.scrollBy(0, controls.getBoundingClientRect().top - controlsTop);
    }
  }

  zoomIn.addEventListener('click', () => changeZoom(Math.ceil((zoom + 1) / step) * step));
  zoomOut.addEventListener('click', () => changeZoom(Math.floor((zoom - 1) / step) * step));
  desktop.addEventListener('change', updateFit);
  window.addEventListener('resize', updateFit);
  new ResizeObserver(updateFit).observe(calculator);
  controls.hidden = false;
  updateFit();
})();
