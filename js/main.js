/* main.js: boot the app once all modules have registered */
(function () { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => App.start()); else App.start(); })();
