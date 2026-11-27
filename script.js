// Pasadena – skrypty strony (bez frameworka)
(function () {
  "use strict";

  /* ---------- Menu mobilne ---------- */
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("nav");
  if (toggle && nav) {
    const close = () => { toggle.setAttribute("aria-expanded", "false"); nav.classList.remove("is-open"); };
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("is-open", !open);
    });
    nav.addEventListener("click", (e) => { if (e.target.closest("a")) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  }

  /* ---------- Menu: karty przewijane strzałkami, zakładki skaczą do pierwszej karty danego menu ---------- */
  document.querySelectorAll("[data-menu-book]").forEach((book) => {
    const viewport = book.querySelector(".menu-viewport");
    const track = book.querySelector(".menu-track");
    const cards = Array.from(track.children);
    const prev = book.querySelector(".menu-prev");
    const next = book.querySelector(".menu-next");
    const pageOut = book.querySelector("[data-page]");
    const tabs = Array.from(book.querySelectorAll("[data-goto]"));
    let index = 0;

    const fit = () => { viewport.style.height = cards[index].offsetHeight + "px"; };
    const go = (i) => {
      index = Math.max(0, Math.min(cards.length - 1, i));
      track.style.transform = "translateX(" + (-100 * index) + "%)";
      cards.forEach((card, n) => { card.inert = n !== index; card.setAttribute("aria-hidden", String(n !== index)); });
      prev.disabled = index === 0;
      next.disabled = index === cards.length - 1;
      pageOut.textContent = index + 1;
      const tab = cards[index].dataset.tab;
      tabs.forEach((t) => t.setAttribute("aria-pressed", String(t.dataset.goto === tab)));
      fit();
    };

    // po zmianie strony wróć do początku karty, jeśli jest nad ekranem (długie karty na telefonie)
    const keepInView = () => { const top = book.getBoundingClientRect().top; if (top < 0) book.scrollIntoView({ block: "start" }); };
    prev.addEventListener("click", () => { go(index - 1); keepInView(); });
    next.addEventListener("click", () => { go(index + 1); keepInView(); });
    tabs.forEach((t) => t.addEventListener("click", () => go(cards.findIndex((c) => c.dataset.tab === t.dataset.goto))));
    book.addEventListener("keydown", (e) => {
      if (e.target.closest("input, textarea")) return;
      if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1); }
    });

    // przesunięcie palcem na telefonie
    let startX = null, startY = 0;
    viewport.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; startY = e.touches[0].clientY; }, { passive: true });
    viewport.addEventListener("touchend", (e) => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX, dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(index + (dx < 0 ? 1 : -1));
      startX = null;
    });

    window.addEventListener("resize", fit);
    if (document.fonts) document.fonts.ready.then(fit);
    go(0);
  });

  /* ---------- Formularz zapytania o przyjęcie ---------- */
  const form = document.getElementById("event-form");
  if (form) {
    const status = form.querySelector(".form-status");
    const hint = document.getElementById("contact-hint");
    const date = form.elements.data;
    // najwcześniej jutro
    const t = new Date(); t.setDate(t.getDate() + 1);
    date.min = t.toISOString().slice(0, 10);

    form.addEventListener("input", (e) => e.target.removeAttribute("aria-invalid"));

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      status.className = "form-status";
      let firstBad = null;
      const mark = (el, bad) => {
        el.toggleAttribute("aria-invalid", bad);
        if (bad) el.setAttribute("aria-invalid", "true");
        if (bad && !firstBad) firstBad = el;
      };
      ["okazja", "data", "goscie", "imie"].forEach((n) => mark(form.elements[n], !form.elements[n].checkValidity() || !form.elements[n].value.trim()));
      const tel = form.elements.telefon, mail = form.elements.email;
      const hasContact = tel.value.trim() || (mail.value.trim() && mail.checkValidity());
      mark(tel, !hasContact);
      mark(mail, !hasContact || !mail.checkValidity());
      hint.classList.toggle("is-error", !hasContact);

      if (firstBad) {
        status.textContent = "Uzupełnij zaznaczone pola.";
        status.classList.add("is-error");
        firstBad.focus();
        return;
      }

      // TODO: zastąpić wysyłką na serwer / do usługi formularzy. Na razie: gotowa wiadomość e-mail.
      const v = (n) => form.elements[n].value.trim();
      const body = [
        "Okazja: " + v("okazja"),
        "Data: " + v("data"),
        "Liczba gości: " + v("goscie"),
        "Imię i nazwisko: " + v("imie"),
        "Telefon: " + (v("telefon") || "-"),
        "E-mail: " + (v("email") || "-"),
        "",
        "Uwagi: " + (v("uwagi") || "-"),
      ].join("\n");
      const subject = "Zapytanie o przyjęcie – " + v("okazja") + ", " + v("data");
      window.location.href = "mailto:" + form.dataset.mailto +
        "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      status.textContent = "Otwieramy program pocztowy z gotową wiadomością. Jeśli się nie otworzył, zadzwoń: 530 770 007.";
      status.classList.add("is-ok");
    });
  }

  /* ---------- Delikatne pojawianie się sekcji ---------- */
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const els = document.querySelectorAll(".section-head, .menu-book, .room, .about-grid > *, .contact-grid > *");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach((el) => { el.classList.add("reveal"); io.observe(el); });
  }

  /* ---------- Przycisk „na górę” ---------- */
  const toTop = document.querySelector(".to-top");
  if (toTop) {
    const toggleTop = () => toTop.classList.toggle("is-visible", window.scrollY > window.innerHeight * 0.8);
    window.addEventListener("scroll", toggleTop, { passive: true });
    toggleTop();
    toTop.addEventListener("click", (e) => {
      e.preventDefault();
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
  }

  /* ---------- Rok w stopce ---------- */
  const y = document.querySelector("[data-year]");
  if (y) y.textContent = new Date().getFullYear();
})();
