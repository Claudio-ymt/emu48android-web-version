(() => {
  'use strict';

  if (location.hostname !== 'emu50g.com') return;

  const property = 'G-C690G5Z4SC';
  window.dataLayer = window.dataLayer || [];
  window.gtag = function() { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', property);

  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + property;
  document.head.append(tag);
})();
