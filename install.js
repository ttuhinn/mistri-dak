/* Mistri Dak: install button. Android and desktop Chrome get the real install prompt; iPhone gets the Add to Home Screen steps. */
(function () {
  "use strict";
  var standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  if (standalone) return;
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var deferred = null, closed = false, btn = null;

  // A real PNG icon for the iPhone home screen
  var old = document.querySelector('link[rel="apple-touch-icon"]'); if (old) old.remove();
  var l = document.createElement("link"); l.rel = "apple-touch-icon"; l.href = "icon-192.png"; document.head.appendChild(l);

  var css = document.createElement("style");
  css.textContent = ".md-install{position:fixed;right:16px;bottom:84px;z-index:40;display:flex;align-items:center;gap:10px;background:#142D4E;color:#fff;border:0;border-radius:999px;padding:10px 10px 10px 16px;font:600 14px Onest,system-ui,sans-serif;box-shadow:0 8px 24px rgba(20,45,78,.28);cursor:pointer}" +
    ".md-install i{font-style:normal;width:24px;height:24px;border-radius:50%;background:rgba(255,255,255,.16);display:grid;place-items:center;font-size:12px}" +
    ".md-sheet{position:fixed;inset:0;background:rgba(20,45,78,.45);z-index:60;display:flex;align-items:flex-end;justify-content:center}" +
    ".md-sheet>div{background:#fff;color:#142D4E;width:100%;max-width:420px;border-radius:24px 24px 0 0;padding:22px 24px 28px;font:14px/1.5 Onest,system-ui,sans-serif}" +
    ".md-sheet h3{font-size:20px;margin:0 0 10px}.md-sheet ol{margin:0 0 16px;padding-left:20px}.md-sheet li{margin:6px 0}" +
    ".md-sheet button{width:100%;height:48px;border:0;border-radius:16px;background:#142D4E;color:#fff;font:600 15px Onest,system-ui,sans-serif}";
  document.head.appendChild(css);

  function onScreen() { var p = document.getElementById("phone"); var s = p && p.dataset.screen; return s === "home" || s === "profile"; }
  function update() { if (btn) btn.style.display = !closed && onScreen() ? "flex" : "none"; }
  function make() {
    if (btn) return update();
    btn = document.createElement("button"); btn.type = "button"; btn.className = "md-install";
    btn.innerHTML = '<span>&#11015; Install app</span><i data-x aria-label="Hide">&#10005;</i>';
    btn.addEventListener("click", function (e) {
      if (e.target.hasAttribute("data-x")) { closed = true; update(); return; }
      install();
    });
    document.body.appendChild(btn); update();
  }
  function install() {
    if (deferred) {
      deferred.prompt();
      deferred.userChoice.then(function (r) { if (r.outcome === "accepted") { closed = true; update(); } deferred = null; });
      return;
    }
    steps();
  }
  function steps() {
    var sh = document.createElement("div"); sh.className = "md-sheet";
    sh.innerHTML = "<div><h3>Install Mistri Dak</h3>" + (isIOS
      ? "<ol><li>Open this page in <b>Safari</b>.</li><li>Tap the <b>Share</b> button (the square with an arrow).</li><li>Tap <b>Add to Home Screen</b>, then <b>Add</b>.</li></ol>"
      : "<ol><li>Open this page in <b>Chrome</b>.</li><li>Tap the <b>&#8942;</b> menu at the top right.</li><li>Tap <b>Install app</b> or <b>Add to Home screen</b>, then <b>Install</b>.</li></ol>") +
      "<button type='button'>Got it</button></div>";
    sh.addEventListener("click", function (e) { if (e.target === sh || e.target.tagName === "BUTTON") sh.remove(); });
    document.body.appendChild(sh);
  }
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; make(); });
  window.addEventListener("appinstalled", function () { closed = true; update(); });
  var phone = document.getElementById("phone");
  if (phone) new MutationObserver(update).observe(phone, { attributes: true, attributeFilter: ["data-screen"] });
  setTimeout(make, isIOS ? 800 : 2500);
})();
