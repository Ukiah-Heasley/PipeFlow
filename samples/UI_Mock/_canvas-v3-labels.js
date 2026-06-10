/** Symmetrical pill halos — sized from text bbox, consistent padding every theme */
(function () {
  const PAD_X = 9;
  const HEIGHT = 18;

  function sizeLabelHalos(root) {
    root.querySelectorAll(".e-lbl-wrap").forEach(function (wrap) {
      var text = wrap.querySelector("text");
      var halo = wrap.querySelector(".e-lbl-halo");
      if (!text || !halo) return;

      var w = HEIGHT + PAD_X * 2;
      try {
        var bb = text.getBBox();
        w = Math.max(Math.ceil(bb.width) + PAD_X * 2, HEIGHT + 4);
      } catch (e) {
        var fallback = parseFloat(wrap.getAttribute("data-w"));
        if (!isNaN(fallback)) w = fallback;
      }

      var h = HEIGHT;
      var rx = h / 2;
      halo.setAttribute("x", String(-(w / 2)));
      halo.setAttribute("y", String(-(h / 2)));
      halo.setAttribute("width", String(w));
      halo.setAttribute("height", String(h));
      halo.setAttribute("rx", String(rx));
      halo.setAttribute("ry", String(rx));
    });
  }

  function init() {
    sizeLabelHalos(document);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.PipeFlowSizeLabelHalos = sizeLabelHalos;

  var themeSelect = document.getElementById("themeSelect");
  if (themeSelect) {
    themeSelect.addEventListener("change", function () {
      document.documentElement.setAttribute("data-theme", themeSelect.value);
      requestAnimationFrame(init);
    });
  }
})();
