(function () {
  var script = document.currentScript;
  var uiVersion = script && new URL(script.src).searchParams.get('v');
  document.addEventListener('submit', function (event) {
    if (event.target.id !== 'loginForm') return;
    event.preventDefault();
    event.stopImmediatePropagation();
    var account = document.getElementById('account').value.trim();
    var password = document.getElementById('password').value;
    if (!account || !password) return;
    var mode = new URLSearchParams(location.search).get('mode') === 'service' ? 'service' : 'lite';
    var session = { mode: mode, account: account, name: account, loginAt: Date.now() };
    try { localStorage.setItem('geo_html_session', JSON.stringify(session)); } catch (error) {}
    var query = new URLSearchParams({ tab: 'analysis', demo: mode, account: account });
    if (uiVersion) query.set('ui', uiVersion);
    location.replace(mode + '-report.html?' + query + '#overview');
  }, true);
})();
