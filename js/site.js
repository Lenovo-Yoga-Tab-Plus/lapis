(function () {
  var root = document.documentElement;
  var button = document.getElementById("theme-toggle");
  var nav = document.getElementById("site-nav");
  var navButton = document.getElementById("nav-toggle");
  var meta = document.querySelector('meta[name="theme-color"]');
  var header = document.querySelector(".header");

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
    if (meta) meta.setAttribute("content", theme === "light" ? "#faf9f6" : "#151515");
  }

  if (button) {
    button.addEventListener("click", function () {
      paint(root.dataset.theme === "light" ? "dark" : "light");
    });
    paint(validTheme(root.dataset.theme));
  }

  if (nav && navButton) {
    function closeNav() {
      nav.classList.remove("is-open");
      navButton.setAttribute("aria-expanded", "false");
    }
    navButton.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      navButton.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        closeNav();
        navButton.focus();
      }
    });
  }

  // Reading progress indicator on header
  if (header) {
    var progress = document.createElement("div");
    progress.className = "progress";
    progress.setAttribute("aria-hidden", "true");
    header.appendChild(progress);
    var ticking = false;
    function updateProgress() {
      ticking = false;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      progress.style.width = pct.toFixed(1) + "%";
    }
    window.addEventListener("scroll", function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateProgress);
      }
    }, { passive: true });
    updateProgress();
  }

  // Copy button bar for every <pre>
  function copyText(text, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { fallbackCopy(text, done); });
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, done) {
    try {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(area);
      done(ok);
    } catch (error) {
      done(false);
    }
  }

  function attachCodebar(pre) {
    if (pre.previousElementSibling && pre.previousElementSibling.classList.contains("codebar")) return;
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
      copyText(text, function (ok) {
        copy.textContent = ok ? "Copied" : "Select";
        copy.classList.toggle("is-copied", ok);
        setTimeout(function () {
          copy.textContent = "Copy";
          copy.classList.remove("is-copied");
        }, 1500);
      });
    });
    bar.appendChild(label);
    bar.appendChild(copy);
    pre.parentNode.insertBefore(bar, pre);
  }

  document.querySelectorAll("pre").forEach(attachCodebar);

  // Subtle anchor links on h2 headings with ids
  document.querySelectorAll("section[id] h2, .article h2[id]").forEach(function (heading) {
    var id = heading.id || (heading.closest("section[id]") && heading.closest("section[id]").id);
    if (!id || heading.querySelector(".anchor-link")) return;
    var link = document.createElement("a");
    link.className = "anchor-link";
    link.href = "#" + id;
    link.textContent = "#";
    link.setAttribute("aria-label", "Link to " + heading.textContent.trim());
    heading.appendChild(link);
  });

  // Table of contents active highlight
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

  // Interactive support-matrix filter
  document.querySelectorAll("[data-status-table]").forEach(function (container) {
    var table = container.querySelector("table");
    if (!table) return;
    var rows = Array.prototype.slice.call(table.querySelectorAll("tbody tr"));
    var counts = { all: 0, ok: 0, beta: 0, gap: 0 };
    var currentGroup = "";
    rows.forEach(function (row) {
      var groupCell = row.querySelector("td.group");
      if (groupCell) currentGroup = groupCell.textContent.trim();
      row.dataset.group = currentGroup;
      row.dataset.search = (currentGroup + " " + row.cells[row.cells.length - 2].textContent)
        .toLowerCase().replace(/[^a-z0-9]/g, "");
      var badge = row.querySelector(".state");
      var state = "gap";
      if (badge) {
        if (badge.classList.contains("ok")) state = "ok";
        else if (badge.classList.contains("beta")) state = "beta";
      }
      row.dataset.state = state;
      counts.all += 1;
      counts[state] += 1;
    });

    var bar = document.createElement("div");
    bar.className = "filter-bar";
    var pills = document.createElement("div");
    pills.className = "filter-pills";
    pills.setAttribute("role", "group");
    pills.setAttribute("aria-label", "Filter hardware status");

    var search = document.createElement("input");
    search.type = "search";
    search.className = "filter-search";
    search.placeholder = "Search hardware";
    search.setAttribute("aria-label", "Search hardware by name or group");
    var selected = "all";
    search.addEventListener("input", function () { applyFilter(selected); });
    var summary = document.createElement("span");
    summary.setAttribute("role", "status");
    summary.className = "filter-summary";
    summary.textContent = counts.ok + " working · " + counts.beta + " beta · " + counts.gap + " not exposed";

    var defs = [
      ["all", "All (" + counts.all + ")"],
      ["ok", "Working (" + counts.ok + ")"],
      ["beta", "Beta (" + counts.beta + ")"],
      ["gap", "Not exposed (" + counts.gap + ")"]
    ];

    function applyFilter(filter) {
      pills.querySelectorAll(".filter-pill").forEach(function (p) {
        p.setAttribute("aria-pressed", p.dataset.filter === filter ? "true" : "false");
      });
      selected = filter;
      var query = search.value.toLowerCase().replace(/[^a-z0-9]/g, "");
      var matches = 0;
      var visiblePerGroup = {};
      rows.forEach(function (row) {
        var show = (filter === "all" || row.dataset.state === filter) &&
          row.dataset.search.includes(query);
        if (show) matches++;
        row.classList.toggle("is-hidden", !show);
        if (show) visiblePerGroup[row.dataset.group] = (visiblePerGroup[row.dataset.group] || 0) + 1;
      });
      summary.textContent = matches ? matches + " of " + rows.length + " features" : "No matches. Try another search or filter.";
      // Rebuild rowspan visibility cleanly on group cells
      var placed = {};
      rows.forEach(function (row) {
        var existing = row.querySelector("td.group");
        if (existing) existing.remove();
        if (row.classList.contains("is-hidden")) return;
        var g = row.dataset.group;
        if (!placed[g]) {
          placed[g] = true;
          var td = document.createElement("td");
          td.className = "group";
          td.textContent = g;
          if (visiblePerGroup[g] > 1) td.rowSpan = visiblePerGroup[g];
          row.insertBefore(td, row.firstChild);
        }
      });
    }

    defs.forEach(function (def) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter-pill";
      btn.dataset.filter = def[0];
      btn.textContent = def[1];
      btn.setAttribute("aria-pressed", def[0] === "all" ? "true" : "false");
      btn.addEventListener("click", function () { applyFilter(def[0]); });
      pills.appendChild(btn);
    });

    bar.appendChild(pills);
    bar.appendChild(search);
    bar.appendChild(summary);
    container.insertBefore(bar, container.firstChild);
  });

  var picker = document.querySelector(".screen-picker");
  if (picker) {
    var controls = picker.querySelectorAll("button");
    var screens = document.querySelectorAll("#screen .bezel img");
    controls.forEach(function (control, index) {
      control.addEventListener("click", function () {
        screens.forEach(function (screen, i) {
          screen.hidden = i !== index;
          controls[i].setAttribute("aria-pressed", String(i === index));
        });
      });
    });
    picker.hidden = false;
  }

  // Screenshot & product photo lightbox
  var shots = Array.prototype.slice.call(document.querySelectorAll(".shot img"));
  if (shots.length && typeof HTMLDialogElement !== "undefined") {
    var dialog = document.createElement("dialog");
    dialog.className = "lightbox";
    dialog.innerHTML =
      '<div class="lightbox-bar">' +
        '<p class="lightbox-caption"></p>' +
        '<div class="lightbox-controls">' +
          '<button type="button" class="lightbox-btn" data-lb="prev" aria-label="Previous image">Prev</button>' +
          '<button type="button" class="lightbox-btn" data-lb="next" aria-label="Next image">Next</button>' +
          '<button type="button" class="lightbox-btn" data-lb="close" aria-label="Close viewer">Close</button>' +
        '</div>' +
      '</div>' +
      '<img alt="">';
    document.body.appendChild(dialog);

    var lbImg = dialog.querySelector("img");
    var lbCap = dialog.querySelector(".lightbox-caption");
    var lbPrev = dialog.querySelector('[data-lb="prev"]');
    var lbNext = dialog.querySelector('[data-lb="next"]');
    var lbClose = dialog.querySelector('[data-lb="close"]');
    var currentIndex = 0;

    function showShot(index) {
      currentIndex = (index + shots.length) % shots.length;
      var img = shots[currentIndex];
      var fig = img.closest("figure");
      var cap = fig && fig.querySelector("figcaption");
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt || "";
      lbCap.textContent = (cap ? cap.textContent.trim() : img.alt) + " (" + (currentIndex + 1) + "/" + shots.length + ")";
      lbPrev.hidden = shots.length < 2;
      lbNext.hidden = shots.length < 2;
    }

    shots.forEach(function (img, idx) {
      img.setAttribute("data-zoomable", "true");
      img.setAttribute("tabindex", "0");
      img.setAttribute("role", "button");
      img.addEventListener("click", function () {
        showShot(idx);
        dialog.showModal();
      });
      img.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          showShot(idx);
          dialog.showModal();
        }
      });
    });

    lbPrev.addEventListener("click", function () { showShot(currentIndex - 1); });
    lbNext.addEventListener("click", function () { showShot(currentIndex + 1); });
    lbClose.addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") showShot(currentIndex - 1);
      else if (event.key === "ArrowRight") showShot(currentIndex + 1);
    });
  }

  // Interactive multiboot 4096-byte sector calculator (guide.html)
  var calc = document.getElementById("sector-calc");
  if (calc) {
    var startEl = document.getElementById("calc-start");
    var endEl = document.getElementById("calc-end");
    var sizeEl = document.getElementById("calc-gib");
    var nameEl = document.getElementById("calc-name");
    var guidEl = document.getElementById("calc-guid");
    var statusEl = document.getElementById("calc-status");
    var cmdEl = document.getElementById("calc-cmd");

    var RESERVED = [
      "userdata", "linuxboot", "lenovocust", "pstoredump",
      "boot", "boot_a", "boot_b",
      "dtbo", "dtbo_a", "dtbo_b",
      "vbmeta", "vbmeta_a", "vbmeta_b",
      "vbmeta_system", "vbmeta_system_a", "vbmeta_system_b",
      "persist", "fsg", "fsc", "modemst1", "modemst2", "metadata", "super",
      "xbl", "xbl_a", "xbl_b",
      "abl", "abl_a", "abl_b",
      "misc", "frp", "ddr", "devinfo", "logfs", "splash"
    ];
    var RESERVED_PREFIXES = [
      "vendor_boot", "init_boot", "recovery", "tz", "hyp", "aop",
      "uefi", "keymaster", "devcfg", "modem", "dsp"
    ];
    function isReservedName(name) {
      if (RESERVED.indexOf(name) !== -1) return true;
      for (var i = 0; i < RESERVED_PREFIXES.length; i++) {
        if (name.indexOf(RESERVED_PREFIXES[i]) === 0) return true;
      }
      return false;
    }
    var SECTORS_PER_GIB = 262144; // 1 GiB / 4096 B

    var confirmEl = document.getElementById("calc-confirm");
    var copyButton = cmdEl.closest("pre").previousElementSibling.querySelector(".copy");

    function integer(input) {
      var value = input.value.trim();
      return /^[0-9]+$/.test(value) && Number.isSafeInteger(Number(value)) ? Number(value) : NaN;
    }

    function recompute(event) {
      cmdEl.textContent = "";
      if (copyButton) copyButton.disabled = true;
      if (!event || event.target !== confirmEl) confirmEl.checked = false;
      var uStart = integer(startEl);
      var uEnd = integer(endEl);
      var linuxGiB = integer(sizeEl);
      var name = nameEl.value.trim();
      var guid = guidEl.value.trim();

      if (!Number.isFinite(uStart) || !Number.isFinite(uEnd) || uStart <= 0 || uEnd <= uStart) {
        statusEl.className = "calc-status is-error";
        statusEl.textContent = "Enter valid positive start and end sectors (end must exceed start).";
        return;
      }
      if (!Number.isFinite(linuxGiB) || linuxGiB < 16 || linuxGiB > 512) {
        statusEl.className = "calc-status is-error";
        statusEl.textContent = "Linux root should be between 16 and 512 GiB.";
        return;
      }
      if (!/^[a-z][a-z0-9_]{0,19}$/.test(name) || isReservedName(name)) {
        statusEl.className = "calc-status is-error";
        statusEl.textContent = "Pick a short lowercase name using letters, digits, or underscores only (no hyphens) and not a reserved partition name (for example: linux, fedora, or eos).";
        return;
      }

      var linuxSectors = linuxGiB * SECTORS_PER_GIB;
      var bootSectors = SECTORS_PER_GIB; // 1 GiB
      var linuxEnd = uEnd;
      var linuxStart = linuxEnd - linuxSectors + 1;
      var bootEnd = linuxStart - 1;
      var bootStart = bootEnd - bootSectors + 1;
      var newUserEnd = bootStart - 1;
      var remainGiB = ((newUserEnd - uStart + 1) / SECTORS_PER_GIB);

      if (newUserEnd <= uStart || remainGiB < 32) {
        statusEl.className = "calc-status is-error";
        statusEl.textContent = "Not enough space: Android userdata would have only " + Math.max(0, remainGiB).toFixed(1) + " GiB left (keep at least 32 GiB).";
        return;
      }

      statusEl.className = "calc-status";
      statusEl.textContent =
        "Valid layout · userdata keeps " + remainGiB.toFixed(1) + " GiB (" + uStart + ".." + newUserEnd +
        "), linuxboot is 1 GiB (" + bootStart + ".." + bootEnd + "), " + name + " is " + linuxGiB + " GiB (" + linuxStart + ".." + linuxEnd + ").";

      if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(guid) ||
          /^0(?:0|-)*$/.test(guid)) {
        statusEl.className = "calc-status is-error";
        statusEl.textContent = "Enter the full partition 16 type GUID from this tablet.";
        return;
      }
      if (!confirmEl.checked) {
        statusEl.textContent += " Check the values above to enable the command.";
        return;
      }
      if (copyButton) copyButton.disabled = false;
      cmdEl.textContent =
        "sgdisk \\\n" +
        "  -d 16 \\\n" +
        "  -n 16:" + uStart + ":" + newUserEnd + " -c 16:userdata -t 16:" + guid + " \\\n" +
        "  -n 17:" + linuxStart + ":" + linuxEnd + " -c 17:" + name + " -t 17:8300 \\\n" +
        "  -n 18:" + bootStart + ":" + bootEnd + " -c 18:linuxboot -t 18:8300 \\\n" +
        "  /dev/sda\n" +
        "sgdisk -p /dev/sda\n" +
        "sgdisk -i 16 /dev/sda\n" +
        "blockdev --rereadpt /dev/sda";
    }

    [startEl, endEl, sizeEl, nameEl, guidEl, confirmEl].forEach(function (input) {
      input.addEventListener("input", recompute);
    });
    recompute();
  }
})();
