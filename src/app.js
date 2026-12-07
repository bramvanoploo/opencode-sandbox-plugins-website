(function () {
  var themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var current = document.documentElement.getAttribute("data-theme") || "dark";
      var next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("ocsp_theme", next);
      } catch (e) {}
    });
  }

  var langSelect = document.getElementById("lang-select");
  if (langSelect) {
    langSelect.addEventListener("change", function () {
      var opt = langSelect.options[langSelect.selectedIndex];
      var code = opt && opt.value;
      var href = opt && opt.getAttribute("data-href");
      if (code) {
        try {
          localStorage.setItem("ocsp_lang", code);
        } catch (e) {}
      }
      if (href) {
        window.location.href = href + (window.location.hash || "");
      }
    });
  }

  document.querySelectorAll("[data-set-lang]").forEach(function (link) {
    link.addEventListener("click", function () {
      var code = link.getAttribute("data-set-lang");
      if (code) {
        try {
          localStorage.setItem("ocsp_lang", code);
        } catch (e) {}
      }
    });
  });

  document.querySelectorAll(".copy-btn").forEach(function (btn) {
    var labelSpan = btn.querySelector("span");
    var originalText = labelSpan ? labelSpan.textContent : btn.textContent;
    var copiedText = btn.getAttribute("data-copied-label") || "Copied!";
    var timer = null;

    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy") || "";
      if (!text) return;

      var markCopied = function () {
        btn.classList.add("is-copied");
        if (labelSpan) labelSpan.textContent = copiedText;
        clearTimeout(timer);
        timer = setTimeout(function () {
          btn.classList.remove("is-copied");
          if (labelSpan) labelSpan.textContent = originalText;
        }, 1600);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(markCopied).catch(function () {});
      } else {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand("copy");
          markCopied();
        } catch (e) {}
        document.body.removeChild(ta);
      }
    });
  });

  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightbox-img");
  var lightboxClose = document.getElementById("lightbox-close");

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    if (lightboxImg) lightboxImg.src = "";
    document.body.style.overflow = "";
  }

  document.querySelectorAll(".shot-trigger").forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      if (!lightbox || !lightboxImg) return;
      lightboxImg.src = trigger.getAttribute("data-lightbox-src") || "";
      lightboxImg.alt = trigger.getAttribute("data-lightbox-alt") || "";
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
      if (lightboxClose) lightboxClose.focus();
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }
  if (lightbox) {
    lightbox.addEventListener("click", function (ev) {
      if (ev.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") closeLightbox();
  });
})();
