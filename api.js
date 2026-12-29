/* Lets the page run on GitHub Pages and talk to your Apps Script server. */
var API_URL = 'PASTE_YOUR_WEB_APP_URL_HERE'; // ends with /exec

(function () {
  // Mobile screen size and tab title (Apps Script used to add these)
  var meta = document.createElement('meta');
  meta.name = 'viewport';
  meta.content = 'width=device-width, initial-scale=1';
  document.head.appendChild(meta);
  document.title = 'Factory Bills';

  // Stand-in for google.script.run, so the page code stays unchanged
  function runner(ok, fail) {
    return new Proxy({}, {
      get: function (_, name) {
        if (name === 'withSuccessHandler') return function (f) { return runner(f, fail); };
        if (name === 'withFailureHandler') return function (f) { return runner(ok, f); };
        return function () {
          var args = Array.prototype.slice.call(arguments);
          fetch(API_URL, { method: 'POST', body: JSON.stringify({ fn: name, args: args }) })
            .then(function (r) { return r.json(); })
            .then(function (res) {
              if (res.ok) ok(res.data); else fail(new Error(res.error));
            }, function () {
              fail(new Error('Cannot reach the server. Check your internet and try again.'));
            });
        };
      }
    });
  }
  window.google = { script: { run: runner(function () {}, function () {}) } };
})();
