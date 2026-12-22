/* Northline — site interactions */
(function () {
  "use strict";
  const reduceMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- skip navigation ---------- */
  const mainContent = document.querySelector("main, .app-main");
  if (mainContent && !mainContent.id) mainContent.id = "main";
  if (!document.querySelector(".skip-link")) {
    const skipLink = document.createElement("a");
    skipLink.className = "skip-link";
    skipLink.href = "#main";
    skipLink.textContent = "Skip to content";
    const nav = document.querySelector("header.site-nav");
    const app = document.querySelector(".app");
    if (nav) nav.before(skipLink);
    else if (app) app.before(skipLink);
  }

  /* ---------- departures ticker ---------- */
  const ticker = document.querySelector(".ticker");
  if (ticker && !ticker.querySelector(".ticker-track")) {
    const source = ticker.querySelector(".container");
    if (source) {
      const tickerTrack = document.createElement("div");
      tickerTrack.className = "ticker-track";
      const firstSet = document.createElement("div");
      firstSet.className = "ticker-set";
      while (source.firstChild) firstSet.append(source.firstChild);
      const secondSet = firstSet.cloneNode(true);
      secondSet.classList.add("ticker-set");
      secondSet.setAttribute("aria-hidden", "true");
      tickerTrack.append(firstSet, secondSet);
      ticker.replaceChildren(tickerTrack);
    }
  }

  /* ---------- data counters ---------- */
  const counters = document.querySelectorAll(".data-strip b");
  function displayCount(value, el) {
    const decimals = Number(el.dataset.decimals || 0);
    const formatted = el.dataset.format === "comma" || decimals > 0
      ? value.toLocaleString("en-US", { minimumFractionDigits:decimals, maximumFractionDigits:decimals })
      : String(Math.round(value));
    return `${formatted}${el.dataset.suffix || ""}`;
  }
  counters.forEach((counter) => {
    if (!counter.hasAttribute("data-count")) {
      const initial = counter.textContent.trim();
      const target = Number(initial.replace(/,/g, "").replace(/%$/, ""));
      if (!Number.isFinite(target)) return;
      counter.dataset.count = String(target);
      if (initial.includes(",")) counter.dataset.format = "comma";
      if (initial.endsWith("%")) {
        counter.dataset.decimals = "2";
        counter.dataset.suffix = "%";
      }
    }
    const target = Number(counter.dataset.count);
    const finalText = displayCount(target, counter);
    if (reduceMotion || !("IntersectionObserver" in window)) {
      counter.textContent = finalText;
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(counter);
        const start = performance.now();
        const step = (now) => {
          const progress = Math.min((now - start) / 1300, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          counter.textContent = displayCount(target * eased, counter);
          if (progress < 1) requestAnimationFrame(step);
          else counter.textContent = finalText;
        };
        counter.textContent = displayCount(0, counter);
        requestAnimationFrame(step);
      });
    });
    observer.observe(counter);
  });

  /* ---------- live board status ---------- */
  const boardMeta = [...document.querySelectorAll(".sec-meta")]
    .find((el) => el.textContent.trim().startsWith("UPDATED "));
  if (boardMeta) {
    const secondsMatch = boardMeta.textContent.match(/^UPDATED\s+(\d+)\s+SEC AGO(.*)$/);
    if (secondsMatch) {
      boardMeta.innerHTML = `<span class="live-dot" aria-hidden="true"></span>UPDATED <span id="board-updated">${secondsMatch[1]}</span> SEC AGO${secondsMatch[2]}`;
      const secondsEl = document.getElementById("board-updated");
      if (secondsEl && !reduceMotion) {
        let seconds = Number(secondsMatch[1]);
        setInterval(() => {
          seconds = (seconds + 1) % 31;
          secondsEl.textContent = String(seconds);
        }, 1000);
      }
    }
  }

  /* ---------- dashboard clock ---------- */
  const dashDate = document.querySelector(".app-head .mono");
  if (dashDate) {
    const clock = document.createElement("span");
    clock.id = "dash-clock";
    dashDate.append(document.createTextNode(" · "), clock);
    const updateClock = () => { clock.textContent = new Date().toTimeString().slice(0, 8); };
    updateClock();
    if (!reduceMotion) setInterval(updateClock, 1000);
  }

  /* ---------- toast ---------- */
  const toastEl = document.getElementById("toast");
  let toastTimer;
  window.showToast = function (msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3200);
  };

  /* ---------- mobile nav ---------- */
  const menuBtn = document.querySelector(".menu-btn");
  const navLinks = document.querySelector(".nav-links");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    navLinks.addEventListener("click", (e) => {
      if (e.target.closest("a")) navLinks.classList.remove("open");
    });
  }

  /* ---------- reveal on scroll ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  /* ---------- modals ---------- */
  const backdrops = document.querySelectorAll(".modal-backdrop");
  function openModal(id) {
    const bd = document.querySelector(`.modal-backdrop[data-modal-id="${id}"]`);
    if (!bd) return;
    bd.classList.add("open");
    const first = bd.querySelector("input, select, textarea");
    if (first) setTimeout(() => first.focus(), 60);
  }
  function closeModal(bd) {
    bd.classList.remove("open");
    // reset forms + hide success state after close
    setTimeout(() => {
      const form = bd.querySelector("form");
      if (form) form.reset();
      const body = bd.querySelector(".modal-body");
      const success = bd.querySelector(".form-success");
      if (body && success) { body.style.display = ""; success.style.display = "none"; }
    }, 250);
  }
  document.addEventListener("click", (e) => {
    const opener = e.target.closest("[data-modal]");
    if (opener) {
      e.preventDefault();
      openModal(opener.getAttribute("data-modal"));
      return;
    }
    const closer = e.target.closest("[data-close]");
    if (closer) { closeModal(closer.closest(".modal-backdrop")); return; }
    if (e.target.classList && e.target.classList.contains("modal-backdrop")) closeModal(e.target);
    const toastLink = e.target.closest("[data-toast]");
    if (toastLink) {
      e.preventDefault();
      showToast(toastLink.getAttribute("data-toast"));
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".modal-backdrop.open").forEach(closeModal);
      if (navLinks) navLinks.classList.remove("open");
    }
  });
  document.querySelectorAll("form[data-form]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const kind = form.getAttribute("data-form");
      const bd = form.closest(".modal-backdrop");
      if (kind === "shipment") {
        const id = form.querySelector("[name=id]").value;
        const origin = form.querySelector("[name=origin]").value;
        const dest = form.querySelector("[name=dest]").value;
        const vessel = form.querySelector("[name=vessel]").value;
        const eta = form.querySelector("[name=eta]").value;
        const status = form.querySelector("[name=status]").value;
        const tbody = document.querySelector("#shipments-body");
        if (tbody) {
          const chipMap = { "ON TIME": "ok", "IN TRANSIT": "grey", "CUSTOMS HOLD": "bad", "DELAYED": "warn" };
          const tr = document.createElement("tr");
          tr.className = "row-flash";
          tr.dataset.status = status.toLowerCase();
          tr.innerHTML = `<td class="mono-id">${id}</td><td class="mono">${origin} → ${dest}</td>` +
            `<td>${vessel}</td><td class="mono">${eta}</td>` +
            `<td><span class="chip ${chipMap[status] || "grey"}">${status}</span></td>`;
          tbody.prepend(tr);
          applyDashFilters();
        }
        showToast(`${id} added to the board.`);
        closeModal(bd);
        return;
      }
      const body = bd.querySelector(".modal-body");
      const success = bd.querySelector(".form-success");
      if (body && success) {
        body.style.display = "none";
        success.style.display = "block";
      }
      setTimeout(() => closeModal(bd), 2200);
    });
  });

  /* ---------- pricing toggle ---------- */
  const billingBtns = document.querySelectorAll(".billing-toggle button");
  if (billingBtns.length) {
    billingBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        billingBtns.forEach((b) => b.classList.remove("on"));
        btn.classList.add("on");
        const annual = btn.dataset.billing === "annual";
        document.querySelectorAll("[data-monthly]").forEach((cell) => {
          cell.innerHTML = annual ? cell.dataset.annual : cell.dataset.monthly;
          cell.classList.remove("price-flip");
          void cell.offsetWidth;
          cell.classList.add("price-flip");
        });
        const cap = document.getElementById("billing-caption");
        if (cap) cap.textContent = annual
          ? "BILLED ANNUALLY · MONTHLY AVAILABLE · ALL PRICES EXCL. TAX"
          : "BILLED MONTHLY · SWITCH TO ANNUAL AND SAVE 20%";
      });
    });
  }

  /* ---------- resources: search + category filter ---------- */
  const resSearch = document.getElementById("res-search");
  const resChips = document.querySelectorAll(".fchip[data-cat]");
  const storyRows = document.querySelectorAll(".idx-row.story");
  function applyResFilters() {
    const q = (resSearch ? resSearch.value : "").trim().toLowerCase();
    const active = document.querySelector(".fchip.on[data-cat]");
    const cat = active ? active.dataset.cat : "all";
    storyRows.forEach((row) => {
      const matchesCat = cat === "all" || row.dataset.cat === cat;
      const matchesQ = !q || row.textContent.toLowerCase().includes(q);
      row.style.display = matchesCat && matchesQ ? "" : "none";
    });
    const none = document.getElementById("no-results");
    if (none) {
      const visible = [...storyRows].some((r) => r.style.display !== "none");
      none.style.display = visible ? "none" : "block";
    }
  }
  if (resSearch) resSearch.addEventListener("input", applyResFilters);
  resChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      resChips.forEach((c) => c.classList.remove("on"));
      chip.classList.add("on");
      applyResFilters();
    });
  });

  /* ---------- newsletter ---------- */
  const nlForm = document.getElementById("nl-form");
  if (nlForm) {
    nlForm.addEventListener("submit", (e) => {
      e.preventDefault();
      showToast("You're on the list — first Brief lands Monday.");
      nlForm.reset();
    });
  }

  /* ---------- dashboard ---------- */
  const dashBody = document.querySelector("#shipments-body");
  if (dashBody) {
    const dashSearch = document.getElementById("dash-search");
    let dashFilter = "all";
    function applyDashFilters() {
      const q = (dashSearch ? dashSearch.value : "").trim().toLowerCase();
      let shown = 0;
      dashBody.querySelectorAll("tr").forEach((tr) => {
        const okFilter = dashFilter === "all" || tr.dataset.status === dashFilter;
        const okQ = !q || tr.textContent.toLowerCase().includes(q);
        tr.style.display = okFilter && okQ ? "" : "none";
        if (okFilter && okQ) shown++;
      });
      const line = document.getElementById("showing-line");
      if (line) line.textContent = `SHOWING ${shown} OF ${dashBody.querySelectorAll("tr").length} SHIPMENTS`;
    }
    window.applyDashFilters = applyDashFilters;
    if (dashSearch) dashSearch.addEventListener("input", applyDashFilters);

    document.querySelectorAll(".filters .fchip").forEach((chip) => {
      chip.addEventListener("click", () => {
        document.querySelectorAll(".filters .fchip").forEach((c) => c.classList.remove("on"));
        chip.classList.add("on");
        dashFilter = chip.dataset.filter;
        applyDashFilters();
      });
    });

    document.querySelectorAll(".side-item[data-side]").forEach((item) => {
      item.addEventListener("click", () => {
        document.querySelectorAll(".side-item").forEach((i) => i.classList.remove("active"));
        item.classList.add("active");
        const action = item.dataset.side;
        if (action === "customs") {
          dashFilter = "customs hold";
          document.querySelectorAll(".filters .fchip").forEach((c) =>
            c.classList.toggle("on", c.dataset.filter === "customs hold"));
          applyDashFilters();
        } else if (action === "overview" || action === "shipments") {
          dashFilter = "all";
          document.querySelectorAll(".filters .fchip").forEach((c) =>
            c.classList.toggle("on", c.dataset.filter === "all"));
          applyDashFilters();
        } else {
          showToast(`${item.textContent.trim()} view ships with the full build.`);
        }
      });
    });

    // exception actions
    const excCountEl = document.getElementById("exc-count");
    const excTitleEl = document.getElementById("exc-title");
    document.querySelectorAll(".exc-item .mini-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".exc-item");
        if (item && !item.classList.contains("leaving")) {
          item.classList.add("leaving");
          setTimeout(() => { item.style.display = "none"; }, 260);
        }
        const remaining = document.querySelectorAll(".exc-item:not(.leaving)").length;
        if (excCountEl) excCountEl.textContent = remaining;
        if (excTitleEl) excTitleEl.textContent = `EXCEPTIONS — ACTION NEEDED (${remaining})`;
        showToast(`${btn.dataset.done || "Handled"}.`);
      });
    });

    // live event feed
    const eventList = document.getElementById("event-list");
    const pool = [
      ["<b>NL-8847</b> departed RTM, Berth 2", "in transit"],
      ["<b>MV Bavel</b> ETA confirmed, LOS — Mon 06:30", "on time"],
      ["<b>NL-8842</b> pilot assigned, Hamburg", "delayed"],
      ["<b>NL-8845</b> broker updated — certificate on its way", "customs"],
      ["<b>MV Sirocco</b> bunkered, SIN — no delay", "on time"],
    ];
    let poolIdx = 0;
    if (eventList) {
      setInterval(() => {
        if (document.hidden) return;
        const now = new Date();
        const t = now.toTimeString().slice(0, 8);
        const [msg] = pool[poolIdx++ % pool.length];
        const div = document.createElement("div");
        div.className = "event fresh";
        div.innerHTML = `<span class="mono">${t}</span><p>${msg}</p>`;
        eventList.prepend(div);
        while (eventList.children.length > 6) eventList.lastElementChild.remove();
      }, 25000);
    }
    applyDashFilters();
  }
})();
