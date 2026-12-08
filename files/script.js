/* =========================================================
   PORTOFOLIO PRIBADI - script.js
   JavaScript murni (tanpa library)
   ========================================================= */

(() => {
  "use strict";

  /* ---------- PENGATURAN: ubah bagian ini sesuai data Anda ---------- */
  const CONFIG = {
    // Nomor WhatsApp tanpa tanda + dan tanpa angka 0 di depan (format internasional)
    whatsappNumber: "6282231991808",
    // Teks yang berganti pada efek mengetik di beranda
    typingPhrases: [
      "Mahasiswa Sistem Informasi",
      "Web Developer Pemula",
      "Pembelajar yang Antusias",
    ],
  };

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  /* ---------- 1. Tahun otomatis di footer ---------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- 2. Gambar pengganti jika file foto belum ada ---------- */
  function placeholderImage(label, width, height) {
    const fontSize = Math.round(height * 0.08);
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
      `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0" stop-color="#1a2d6b"/><stop offset="1" stop-color="#0a1128"/></linearGradient></defs>` +
      `<rect width="100%" height="100%" fill="url(#g)"/>` +
      `<text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" ` +
      `font-family="Arial, sans-serif" font-size="${fontSize}" font-weight="700" fill="#7fa8ff">${label}</text>` +
      `</svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  $$("img[data-placeholder]").forEach((img) => {
    const width = Number(img.getAttribute("width")) || 800;
    const height = Number(img.getAttribute("height")) || 600;
    const usePlaceholder = () => {
      img.src = placeholderImage(img.dataset.placeholder, width, height);
    };
    img.addEventListener("error", usePlaceholder, { once: true });
    // Jika gambar sudah gagal dimuat sebelum script ini berjalan
    if (img.complete && img.naturalWidth === 0) usePlaceholder();
  });

  /* ---------- 3. Efek mengetik ---------- */
  function initTyping() {
    const target = $("#typed");
    if (!target || CONFIG.typingPhrases.length === 0) return;

    if (prefersReducedMotion) {
      target.textContent = CONFIG.typingPhrases[0];
      return;
    }

    let phraseIndex = 0;
    let charIndex = 0;
    let deleting = false;

    const tick = () => {
      const phrase = CONFIG.typingPhrases[phraseIndex];
      target.textContent = phrase.slice(0, charIndex);

      let delay;
      if (!deleting) {
        if (charIndex < phrase.length) {
          charIndex++;
          delay = 80;
        } else {
          deleting = true;
          delay = 1600; // jeda setelah kalimat selesai
        }
      } else if (charIndex > 0) {
        charIndex--;
        delay = 40;
      } else {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % CONFIG.typingPhrases.length;
        delay = 400;
      }
      setTimeout(tick, delay);
    };

    target.textContent = "";
    setTimeout(tick, 700);
  }

  /* ---------- 4. Navbar: menu mobile, bayangan saat scroll ---------- */
  const header = $("#header");
  const navToggle = $("#navToggle");
  const navMenu = $("#navMenu");
  const toTop = $("#toTop");

  function setMenu(open) {
    navMenu.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
    document.body.classList.toggle("menu-open", open);
  }

  navToggle.addEventListener("click", () => {
    setMenu(!navMenu.classList.contains("is-open"));
  });

  $$(".nav-link", navMenu).forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navMenu.classList.contains("is-open")) {
      setMenu(false);
      navToggle.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (navMenu.classList.contains("is-open") && !header.contains(event.target)) {
      setMenu(false);
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 860) setMenu(false);
  });

  // Perubahan tampilan berdasarkan posisi scroll (dibatasi dengan requestAnimationFrame)
  let scrollTicking = false;
  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 20);
    toTop.classList.toggle("is-visible", y > 600);
    scrollTicking = false;
  }
  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(onScroll);
        scrollTicking = true;
      }
    },
    { passive: true }
  );
  onScroll();

  toTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  });

  /* ---------- 5. Menu aktif sesuai bagian yang sedang dilihat ---------- */
  const navLinks = $$(".nav-link");
  const sections = $$("main section[id]");

  function setActiveLink(id) {
    navLinks.forEach((link) => {
      const active = link.getAttribute("href") === "#" + id;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveLink(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* ---------- 6. Animasi muncul saat digulir (termasuk progress bar) ---------- */
  const revealItems = $$(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  /* ---------- 7. Toast (pesan singkat) ---------- */
  const toast = $("#toast");
  let toastTimer;
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 3500);
  }

  /* ---------- 8. Formulir kontak: validasi lalu kirim ke WhatsApp ---------- */
  const form = $("#contactForm");
  const fields = {
    name: { input: $("#fName"), error: $("#errName") },
    email: { input: $("#fEmail"), error: $("#errEmail") },
    message: { input: $("#fMessage"), error: $("#errMessage") },
  };

  function setError(key, message) {
    const { input, error } = fields[key];
    error.textContent = message;
    if (message) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  }

  function validate() {
    const name = fields.name.input.value.trim();
    const email = fields.email.input.value.trim();
    const message = fields.message.input.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    let firstInvalid = null;

    setError("name", "");
    setError("email", "");
    setError("message", "");

    if (name.length < 2) {
      setError("name", "Isi nama minimal 2 huruf.");
      firstInvalid = firstInvalid || fields.name.input;
    }
    if (!emailPattern.test(email)) {
      setError("email", "Isi email dengan format nama@email.com.");
      firstInvalid = firstInvalid || fields.email.input;
    }
    if (message.length < 10) {
      setError("message", "Tulis pesan minimal 10 karakter.");
      firstInvalid = firstInvalid || fields.message.input;
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return null;
    }
    return { name, email, message };
  }

  Object.keys(fields).forEach((key) => {
    fields[key].input.addEventListener("input", () => setError(key, ""));
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = validate();
    if (!data) return;

    const text = `Halo, saya ${data.name} (${data.email}).\n\n${data.message}`;
    const url = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;

    window.open(url, "_blank", "noopener");
    showToast("Membuka WhatsApp. Tekan kirim di sana untuk mengirim pesan.");
    form.reset();
  });

  /* ---------- Jalankan ---------- */
  initTyping();
})();
