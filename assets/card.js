/* Quince Hospitality — digital card behaviour
   Expects a global CARD object defined by the page:
   { name, slug, vcard }  (vcard = full vCard text, also served as static .vcf) */

(function () {
  "use strict";

  var canvas = document.getElementById("qr-canvas");
  if (!canvas || typeof qrcode === "undefined" || typeof CARD === "undefined") return;

  var pageUrl = location.origin + location.pathname;
  var currentMode = "link";

  var GOLD = "#9a6f1f";
  var INK = "#1c1a17";

  function buildQr(text, ecLevel) {
    var qr = qrcode(0, ecLevel); // type 0 = auto-detect version
    qr.addData(text);
    qr.make();
    return qr;
  }

  function renderQr(mode) {
    var withLogo = mode === "link";
    // Link QRs get high error correction so the centre monogram stays scannable;
    // vCard payloads are long, so use M and skip the monogram to keep density down.
    var qr = withLogo ? buildQr(pageUrl, "H") : buildQr(CARD.vcard, "M");
    var count = qr.getModuleCount();
    var scale = 16;
    var quiet = 2 * scale;
    var size = count * scale + quiet * 2;

    canvas.width = size;
    canvas.height = size;
    var ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, size, size);

    // Reserve a centre window for the monogram (link mode only).
    var holeStart = 0, holeEnd = -1;
    if (withLogo) {
      var holeModules = Math.floor(count * 0.24);
      if (holeModules % 2 !== count % 2) holeModules += 1;
      holeStart = (count - holeModules) / 2;
      holeEnd = holeStart + holeModules - 1;
    }

    function inHole(r, c) {
      return withLogo && r >= holeStart && r <= holeEnd && c >= holeStart && c <= holeEnd;
    }

    function isFinder(r, c) {
      return (r < 7 && c < 7) || (r < 7 && c >= count - 7) || (r >= count - 7 && c < 7);
    }

    // Data modules as dots for a softer, premium look.
    ctx.fillStyle = INK;
    for (var r = 0; r < count; r++) {
      for (var c = 0; c < count; c++) {
        if (!qr.isDark(r, c) || isFinder(r, c) || inHole(r, c)) continue;
        var x = quiet + c * scale;
        var y = quiet + r * scale;
        ctx.beginPath();
        ctx.arc(x + scale / 2, y + scale / 2, scale * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Finder patterns drawn as rounded squares, outer ring in ink, pupil in gold.
    [[0, 0], [count - 7, 0], [0, count - 7]].forEach(function (pos) {
      var fx = quiet + pos[1] * scale;
      var fy = quiet + pos[0] * scale;
      roundRect(ctx, fx, fy, 7 * scale, 7 * scale, scale * 2.2, INK);
      roundRect(ctx, fx + scale, fy + scale, 5 * scale, 5 * scale, scale * 1.5, "#ffffff");
      roundRect(ctx, fx + 2 * scale, fy + 2 * scale, 3 * scale, 3 * scale, scale * 1.1, GOLD);
    });

    if (withLogo) {
      var holePx = (holeEnd - holeStart + 1) * scale;
      var hx = quiet + holeStart * scale;
      var hy = quiet + holeStart * scale;
      roundRect(ctx, hx + scale * 0.2, hy + scale * 0.2, holePx - scale * 0.4, holePx - scale * 0.4, scale * 1.6, "#ffffff");
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = scale * 0.28;
      strokeRoundRect(ctx, hx + scale * 0.8, hy + scale * 0.8, holePx - scale * 1.6, holePx - scale * 1.6, scale * 1.3);
      ctx.fillStyle = GOLD;
      ctx.font = "600 " + holePx * 0.52 + "px 'Playfair Display', serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("Q", hx + holePx / 2, hy + holePx / 2 + holePx * 0.03);
    }
  }

  function roundRect(ctx, x, y, w, h, r, fill) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function strokeRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.stroke();
  }

  /* ----- tabs ----- */

  var tabLink = document.getElementById("tab-link");
  var tabVcard = document.getElementById("tab-vcard");
  var caption = document.getElementById("qr-caption");

  function setMode(mode) {
    currentMode = mode;
    tabLink.setAttribute("aria-selected", mode === "link");
    tabVcard.setAttribute("aria-selected", mode === "vcard");
    caption.textContent = mode === "link"
      ? "Scan to open this digital card"
      : "Scan to save the contact directly — no internet needed";
    renderQr(mode);
  }

  tabLink.addEventListener("click", function () { setMode("link"); });
  tabVcard.addEventListener("click", function () { setMode("vcard"); });

  /* ----- toast ----- */

  var toast = document.getElementById("toast");
  var toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 2400);
  }

  /* ----- QR download ----- */

  document.getElementById("btn-download-qr").addEventListener("click", function () {
    var a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = CARD.slug + "-quince-qr-" + currentMode + ".png";
    a.click();
    showToast("QR code downloaded");
  });

  /* ----- share / copy ----- */

  document.getElementById("btn-share").addEventListener("click", function () {
    if (navigator.share) {
      navigator.share({
        title: CARD.name + " — Quince Hospitality",
        text: "Digital business card of " + CARD.name,
        url: pageUrl
      }).catch(function () { /* user cancelled */ });
    } else {
      copyLink();
    }
  });

  document.getElementById("btn-copy").addEventListener("click", copyLink);

  function copyLink() {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(pageUrl).then(function () {
        showToast("Link copied to clipboard");
      }, fallbackCopy);
    } else {
      fallbackCopy();
    }
  }

  function fallbackCopy() {
    var input = document.createElement("input");
    input.value = pageUrl;
    document.body.appendChild(input);
    input.select();
    try { document.execCommand("copy"); showToast("Link copied to clipboard"); }
    catch (e) { showToast(pageUrl); }
    document.body.removeChild(input);
  }

  /* ----- initial render (after fonts load so the monogram uses the serif) ----- */

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { setMode("link"); });
  }
  setMode("link");
})();
