(function () {
  var root = document.documentElement;
  var button = document.getElementById("theme-toggle");
  var nav = document.getElementById("site-nav");
  var navButton = document.getElementById("nav-toggle");
  var meta = document.querySelector('meta[name="theme-color"]');

  function validTheme(theme) {
    return theme === "light" || theme === "dark" ? theme : "dark";
  }

  function paint(theme) {
    theme = validTheme(theme);
    root.dataset.theme = theme;
    try { localStorage.setItem("lapis-theme", theme); } catch (error) {}
    if (button) {
      button.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
      button.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
    }
    if (meta) meta.setAttribute("content", theme === "light" ? "#f6f5f2" : "#0c0e13");
  }

  if (button) {
    button.addEventListener("click", function () {
      paint(root.dataset.theme === "light" ? "dark" : "light");
    });
    paint(validTheme(root.dataset.theme));
  }

  if (nav && navButton) {
    navButton.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      navButton.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("is-open");
        navButton.setAttribute("aria-expanded", "false");
      });
    });
  }

  document.querySelectorAll("pre").forEach(function (pre) {
    var bar = document.createElement("div");
    bar.className = "codebar";
    var label = document.createElement("span");
    label.textContent = pre.getAttribute("data-label") || "shell";
    var copy = document.createElement("button");
    copy.type = "button";
    copy.className = "copy";
    copy.textContent = "Copy";
    copy.addEventListener("click", function () {
      var code = pre.querySelector("code");
      var text = (code ? code.innerText : pre.innerText).replace(/\n$/, "");
      var done = function (ok) {
        copy.textContent = ok ? "Copied" : "Select";
        setTimeout(function () { copy.textContent = "Copy"; }, 1400);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      } else {
        done(false);
      }
    });
    bar.appendChild(label);
    bar.appendChild(copy);
    pre.parentNode.insertBefore(bar, pre);
  });

  var tocLinks = document.querySelectorAll(".toc a");
  if (tocLinks.length && "IntersectionObserver" in window) {
    var byId = {};
    tocLinks.forEach(function (link) {
      var id = (link.getAttribute("href") || "").slice(1);
      if (id) byId[id] = link;
    });
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        tocLinks.forEach(function (link) { link.removeAttribute("aria-current"); });
        var current = byId[entry.target.id];
        if (current) current.setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-20% 0px -65% 0px", threshold: 0.01 });
    Object.keys(byId).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) observer.observe(section);
    });
  }
})();
