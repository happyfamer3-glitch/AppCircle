(function () {
  var s = document.currentScript;
  var HOST = s && s.getAttribute("data-app");
  if (!HOST) return;
  var BASE = "https://vmmogjypzhmcjkvtpgdt.supabase.co";
  var KEY = "sb_publishable_ldLKrhekOWeAbzTgh6-7xQ_OZH-lK4S";

  var target = document.getElementById(s.getAttribute("data-target") || "appcircle-slot");
  if (!target) { target = document.createElement("div"); s.parentNode.insertBefore(target, s); }

  function rpc(name, body) {
    return fetch(BASE + "/rest/v1/rpc/" + name, {
      method: "POST", keepalive: true,
      headers: { "Content-Type": "application/json", apikey: KEY, Authorization: "Bearer " + KEY },
      body: JSON.stringify(body)
    }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }
  function safe(u) {
    try { var x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : null; } catch (e) { return null; }
  }
  function el(tag, text, cls) {
    var e = document.createElement(tag);
    if (text) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  }

  rpc("get_partner_app", { host: HOST }).then(function (d) {
    var p = d && d[0];
    var url = p && safe(p.store_url);
    if (!url) return;

    var root = target.attachShadow ? target.attachShadow({ mode: "open" }) : target;
    var style = el("style");
    style.textContent =
      ".c{display:flex;gap:12px;align-items:center;justify-content:space-between;padding:12px 14px;" +
      "border:1px solid #cfd9d3;border-radius:12px;background:#fff;color:#14231f;" +
      "font:15px/1.4 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}" +
      ".t small{display:block;color:#5b6b66}" +
      ".b{background:#0f6b5c;color:#fff;text-decoration:none;font-weight:600;padding:9px 14px;border-radius:9px;white-space:nowrap}" +
      ".v{font-size:11px;color:#5b6b66;margin-top:4px}" +
      "@media(prefers-color-scheme:dark){.c{background:#16241f;color:#e9f1ed;border-color:#2a3b35}" +
      ".t small,.v{color:#9bb0a8}.b{background:#3cc5aa;color:#07130f}}";

    var card = el("div", null, "c");
    var info = el("div", null, "t");
    info.appendChild(el("strong", p.name));
    if (p.tagline) info.appendChild(el("small", p.tagline));
    info.appendChild(el("div", "Via AppCircle", "v"));

    var go = el("a", "Découvrir", "b");
    go.href = url; go.target = "_blank"; go.rel = "noopener sponsored";
    go.addEventListener("click", function () {
      rpc("record_event", { kind: "click", host: HOST, promoted: p.id });
    });

    card.appendChild(info); card.appendChild(go);
    root.appendChild(style); root.appendChild(card);

    var counted = false;
    function impression() {
      if (counted) return; counted = true;
      rpc("record_event", { kind: "impression", host: HOST, promoted: p.id });
    }
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { impression(); io.disconnect(); }
      }, { threshold: 0.5 });
      io.observe(card);
    } else { impression(); }
  });
})();
