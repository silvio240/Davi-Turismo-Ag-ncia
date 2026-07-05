/* ============================================================
   DAVI ECOTURISMO — script.js
   Funcionalidades Premium | Lençóis Maranhenses
   ============================================================ */

"use strict";

/* ============================================================
   1. LOADER
   ============================================================ */
window.addEventListener("load", () => {
  setTimeout(() => {
    const loader = document.getElementById("loader");
    if (loader) loader.classList.add("hidden");
    initCounters();
    initAOS();
  }, 2200);
});

/* ============================================================
   2. CURSOR PERSONALIZADO
   ============================================================ */
const cursor = document.getElementById("cursor");
const cursorFollower = document.getElementById("cursorFollower");
let mouseX = 0,
  mouseY = 0;
let followerX = 0,
  followerY = 0;

document.addEventListener("mousemove", (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  if (cursor) {
    cursor.style.left = mouseX + "px";
    cursor.style.top = mouseY + "px";
  }
});

function animateCursor() {
  followerX += (mouseX - followerX) * 0.12;
  followerY += (mouseY - followerY) * 0.12;
  if (cursorFollower) {
    cursorFollower.style.left = followerX + "px";
    cursorFollower.style.top = followerY + "px";
  }
  requestAnimationFrame(animateCursor);
}
animateCursor();

// Hover effect
document
  .querySelectorAll("a, button, .passeio-card, .filtro-btn, .galeria-item")
  .forEach((el) => {
    el.addEventListener("mouseenter", () => {
      cursor?.classList.add("hover-active");
      cursorFollower?.classList.add("hover-active");
    });
    el.addEventListener("mouseleave", () => {
      cursor?.classList.remove("hover-active");
      cursorFollower?.classList.remove("hover-active");
    });
  });

/* ============================================================
   3. NAVBAR
   ============================================================ */
const navbar = document.getElementById("navbar");
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");

window.addEventListener("scroll", () => {
  navbar?.classList.toggle("scrolled", window.scrollY > 60);
  updateActiveLink();
  backToTopToggle();
});

navToggle?.addEventListener("click", () => {
  navToggle.classList.toggle("open");
  navLinks?.classList.toggle("open");
  document.body.style.overflow = navLinks?.classList.contains("open")
    ? "hidden"
    : "";
});

// Fechar menu ao clicar num link
navLinks?.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    navToggle?.classList.remove("open");
    navLinks?.classList.remove("open");
    document.body.style.overflow = "";
  });
});

function updateActiveLink() {
  const sections = document.querySelectorAll("section[id]");
  const scrollY = window.scrollY + 100;
  sections.forEach((sec) => {
    const top = sec.offsetTop;
    const height = sec.offsetHeight;
    const id = sec.getAttribute("id");
    const link = document.querySelector(`.nav-link[href="#${id}"]`);
    if (link)
      link.classList.toggle("active", scrollY >= top && scrollY < top + height);
  });
}

/* ============================================================
   4. HERO SLIDESHOW
   ============================================================ */
const heroSlides = document.querySelectorAll(".hero-slide");
const heroDotBtns = document.querySelectorAll(".hero-dots .dot");
let currentSlide = 0;
let slideInterval;

function goToSlide(index) {
  if (!heroSlides.length) return;
  heroSlides[currentSlide]?.classList.remove("active");
  heroDotBtns[currentSlide]?.classList.remove("active");
  currentSlide = (index + heroSlides.length) % heroSlides.length;
  heroSlides[currentSlide]?.classList.add("active");
  heroDotBtns[currentSlide]?.classList.add("active");
}

function startSlideshow() {
  if (!heroSlides.length) return;
  slideInterval = setInterval(() => goToSlide(currentSlide + 1), 5000);
}
if (heroSlides.length) startSlideshow();

heroDotBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    clearInterval(slideInterval);
    goToSlide(parseInt(btn.dataset.index, 10));
    startSlideshow();
  });
});

/* ============================================================
   5. PARTÍCULAS NO HERO
   ============================================================ */
function createParticles() {
  const container = document.getElementById("heroParticles");
  if (!container) return;
  for (let i = 0; i < 22; i++) {
    const p = document.createElement("div");
    p.classList.add("hero-particle");
    const size = Math.random() * 4 + 2;
    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${Math.random() * 100}%;
      bottom: ${Math.random() * -20}%;
      animation-duration: ${Math.random() * 12 + 10}s;
      animation-delay: ${Math.random() * 8}s;
      opacity: ${Math.random() * 0.5 + 0.2};
    `;
    container.appendChild(p);
  }
}
createParticles();

/* ============================================================
   6. CONTADORES
   ============================================================ */
function initCounters() {
  const counters = document.querySelectorAll(".counter");
  counters.forEach((counter) => {
    const target = parseInt(counter.dataset.target);
    const duration = 2000;
    const step = target / (duration / 16);
    let current = 0;
    const update = () => {
      current = Math.min(current + step, target);
      counter.textContent = Math.floor(current);
      if (current < target) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
  });
}

/* ============================================================
   7. SELEÇÃO DE PASSEIOS
   ============================================================ */
let passeiosSelecionados = new Map(); // key: nome, value: preco

function togglePasseio(btn) {
  const card = btn.closest(".passeio-card");
  const nome = card.dataset.passeio;
  const preco = parseFloat(card.dataset.preco) || 0;

  // Toggle seleção
  if (card.classList.contains("selecionado")) {
    card.classList.remove("selecionado");
    passeiosSelecionados.delete(nome);
    btn.querySelector("span").textContent = "Selecionar Passeio";
  } else {
    card.classList.add("selecionado");
    passeiosSelecionados.set(nome, preco);
    btn.querySelector("span").textContent = "Selecionado ✓";

    // Efeito ripple
    createRipple(btn);

    // Partícula de confirmação
    showCheckmark(card);
  }

  // Sync com checkboxes do formulário
  syncFormCheckboxes();
  updateSelectionBar();
}

function createRipple(element) {
  const ripple = document.createElement("span");
  ripple.style.cssText = `
    position:absolute;width:10px;height:10px;background:rgba(255,255,255,0.5);
    border-radius:50%;transform:scale(0);top:50%;left:50%;
    margin-top:-5px;margin-left:-5px;
    animation:rippleAnim 0.6s ease-out forwards;pointer-events:none;
  `;
  if (!document.getElementById("rippleStyle")) {
    const style = document.createElement("style");
    style.id = "rippleStyle";
    style.textContent = `@keyframes rippleAnim{to{transform:scale(20);opacity:0}}`;
    document.head.appendChild(style);
  }
  element.style.position = "relative";
  element.style.overflow = "hidden";
  element.appendChild(ripple);
  setTimeout(() => ripple.remove(), 700);
}

function showCheckmark(card) {
  let check = card.querySelector(".passeio-selected-check");
  if (!check) {
    check = document.createElement("div");
    check.className = "passeio-selected-check";
    check.innerHTML = '<i class="fas fa-check"></i>';
    card.appendChild(check);
  }
}

function updateSelectionBar() {
  const bar = document.getElementById("selectionBar");
  const count = document.getElementById("selectionCount");
  const total = document.getElementById("selectionTotal");
  if (!bar || !count || !total) return;

  const n = passeiosSelecionados.size;
  const t = Array.from(passeiosSelecionados.values()).reduce(
    (a, b) => a + b,
    0,
  );

  bar.classList.toggle("visible", n > 0);
  count.textContent = `${n} passeio${n !== 1 ? "s" : ""} selecionado${n !== 1 ? "s" : ""}`;
  total.textContent = t > 0 ? `R$ ${t.toLocaleString("pt-BR")}` : "Consultar";
}

function syncFormCheckboxes() {
  const checkboxes = document.querySelectorAll('input[name="passeios_form"]');
  checkboxes.forEach((cb) => {
    const val = cb.value.split(" —")[0]; // pega só o nome
    const found = [...passeiosSelecionados.keys()].some(
      (k) => k.includes(val) || val.includes(k),
    );
    cb.checked = found;
  });
}

// Escuta mudanças nos checkboxes do form e sincroniza com os cards
document.querySelectorAll('input[name="passeios_form"]').forEach((cb) => {
  cb.addEventListener("change", () => {
    // Não faz nada extra, usuário pode marcar diretamente no form
  });
});

/* ============================================================
   8. GALERIA — FILTROS
   ============================================================ */
document.querySelectorAll(".filtro-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document
      .querySelectorAll(".filtro-btn")
      .forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const filtro = btn.dataset.filtro;
    document.querySelectorAll(".galeria-item").forEach((item) => {
      const match = filtro === "todos" || item.dataset.categoria === filtro;
      item.style.transition = "opacity 0.4s ease, transform 0.4s ease";
      if (match) {
        item.classList.remove("hidden");
        item.style.opacity = "0";
        item.style.transform = "scale(0.92)";
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            item.style.opacity = "1";
            item.style.transform = "scale(1)";
          });
        });
      } else {
        item.style.opacity = "0";
        item.style.transform = "scale(0.92)";
        setTimeout(() => item.classList.add("hidden"), 400);
      }
    });
  });
});

/* ============================================================
   9. LIGHTBOX
   ============================================================ */
let lightboxImages = [];
let currentLightboxIndex = 0;

function buildLightboxImages() {
  lightboxImages = [];
  document.querySelectorAll(".galeria-item:not(.hidden)").forEach((item) => {
    const img = item.querySelector("img");
    const caption = item.querySelector(".galeria-item-overlay span");
    if (img)
      lightboxImages.push({
        src: img.src,
        caption: caption?.textContent || "",
      });
  });
}

function openLightbox(btn) {
  buildLightboxImages();
  const item = btn.closest(".galeria-item");
  const img = item.querySelector("img");
  const idx = lightboxImages.findIndex((i) => i.src === img.src);
  currentLightboxIndex = idx >= 0 ? idx : 0;
  setLightboxSlide(currentLightboxIndex);
  document.getElementById("lightbox")?.classList.add("open");
  document.body.style.overflow = "hidden";
}

function setLightboxSlide(index) {
  const lb = lightboxImages[index];
  if (!lb) return;
  const lbImg = document.getElementById("lightboxImg");
  const lbCap = document.getElementById("lightboxCaption");
  if (lbImg) lbImg.src = lb.src;
  if (lbCap) lbCap.textContent = lb.caption;
}

function lightboxNav(dir) {
  currentLightboxIndex =
    (currentLightboxIndex + dir + lightboxImages.length) %
    lightboxImages.length;
  setLightboxSlide(currentLightboxIndex);
}

function closeLightbox() {
  document.getElementById("lightbox")?.classList.remove("open");
  document.body.style.overflow = "";
}

// Fechar com ESC ou clique fora
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeLightbox();
    closeVideo();
  }
  if (e.key === "ArrowLeft") lightboxNav(-1);
  if (e.key === "ArrowRight") lightboxNav(1);
});
document.getElementById("lightbox")?.addEventListener("click", (e) => {
  if (e.target === document.getElementById("lightbox")) closeLightbox();
});

/* ============================================================
   10. VÍDEOS
   ============================================================ */
function openVideo(src) {
  const modal = document.getElementById("videoModal");
  const player = document.getElementById("videoPlayer");
  if (!modal || !player) return;
  player.src = src;
  modal.classList.add("open");
  player.play().catch(() => {});
  document.body.style.overflow = "hidden";
}

function closeVideo() {
  const modal = document.getElementById("videoModal");
  const player = document.getElementById("videoPlayer");
  if (!modal || !player) return;
  player.pause();
  player.src = "";
  modal.classList.remove("open");
  document.body.style.overflow = "";
}

document.getElementById("videoModal")?.addEventListener("click", (e) => {
  if (e.target === document.getElementById("videoModal")) closeVideo();
});

/* ============================================================
   11. FAQ ACCORDION
   ============================================================ */
document.querySelectorAll(".faq-question").forEach((btn) => {
  btn.addEventListener("click", () => {
    const item = btn.closest(".faq-item");
    const isOpen = item.classList.contains("open");

    // Fechar todos
    document
      .querySelectorAll(".faq-item")
      .forEach((i) => i.classList.remove("open"));

    // Abrir este (se estava fechado)
    if (!isOpen) item.classList.add("open");
  });
});

/* ============================================================
   12. AVALIAÇÕES — CAROUSEL
   ============================================================ */
const track = document.getElementById("avaliacoesTrack");
const cards = track?.querySelectorAll(".avaliacao-card");
const avalDots = document.getElementById("avalDots");
const avalPrev = document.getElementById("avalPrev");
const avalNext = document.getElementById("avalNext");
let avalIndex = 0;
let avalAutoPlay;
let cardWidth = 0;
let visibleCards = 1;

function getVisibleCards() {
  if (window.innerWidth >= 1024) return 3;
  if (window.innerWidth >= 640) return 2;
  return 1;
}

function buildAvalDots() {
  if (!avalDots || !cards) return;
  avalDots.innerHTML = "";
  const total = Math.ceil(cards.length / getVisibleCards());
  for (let i = 0; i < total; i++) {
    const dot = document.createElement("button");
    dot.classList.add("aval-dot");
    if (i === 0) dot.classList.add("active");
    dot.addEventListener("click", () => goAval(i));
    avalDots.appendChild(dot);
  }
}

function goAval(index) {
  if (!track || !cards) return;
  visibleCards = getVisibleCards();
  const total = Math.ceil(cards.length / visibleCards);
  avalIndex = (index + total) % total;
  cardWidth = cards[0].offsetWidth + 24;
  track.style.transform = `translateX(-${avalIndex * visibleCards * cardWidth}px)`;
  avalDots
    ?.querySelectorAll(".aval-dot")
    .forEach((d, i) => d.classList.toggle("active", i === avalIndex));
}

avalPrev?.addEventListener("click", () => {
  clearInterval(avalAutoPlay);
  goAval(avalIndex - 1);
  startAvalAutoPlay();
});
avalNext?.addEventListener("click", () => {
  clearInterval(avalAutoPlay);
  goAval(avalIndex + 1);
  startAvalAutoPlay();
});

function startAvalAutoPlay() {
  avalAutoPlay = setInterval(() => goAval(avalIndex + 1), 5000);
}

window.addEventListener("resize", () => {
  buildAvalDots();
  goAval(0);
});
buildAvalDots();
startAvalAutoPlay();

/* ============================================================
   13. MÁSCARA TELEFONE
   ============================================================ */
const whatsappInput = document.getElementById("whatsapp");
whatsappInput?.addEventListener("input", (e) => {
  let v = e.target.value.replace(/\D/g, "").substring(0, 11);
  if (v.length > 6) {
    v = `(${v.substring(0, 2)}) ${v.substring(2, 7)}-${v.substring(7)}`;
  } else if (v.length > 2) {
    v = `(${v.substring(0, 2)}) ${v.substring(2)}`;
  } else if (v.length > 0) {
    v = `(${v}`;
  }
  e.target.value = v;
});

/* ============================================================
   14. FORMULÁRIO → WHATSAPP (CORRIGIDO)
   ============================================================ */

document.getElementById("reservaForm")?.addEventListener("submit", (e) => {
  e.preventDefault();

  console.log("✅ FORMULÁRIO ENVIADO");

  const nome = document.getElementById("nome")?.value.trim();
  const wa = document.getElementById("whatsapp")?.value.trim();
  const pessoas = document.getElementById("pessoas")?.value.trim();
  const data = document.getElementById("data")?.value;
  const obs = document.getElementById("obs")?.value.trim();

  // Validação básica
  if (!nome || !wa || !pessoas || !data) {
    shakeForm();

    showToast(
      "Por favor, preencha todos os campos obrigatórios.",
      "error"
    );

    return;
  }

  // Passeios selecionados nos cards
  const passeiosCards = Array.from(passeiosSelecionados.entries()).map(
    ([nomePasseio, preco]) =>
      preco > 0
        ? `• ${nomePasseio} — R$ ${preco}`
        : `• ${nomePasseio} — Consultar`
  );

  // Passeios selecionados no formulário
  const checkboxes = document.querySelectorAll(
    'input[name="passeios_form"]:checked'
  );

  const passeiosForm = Array.from(checkboxes)
    .map((cb) => `• ${cb.value}`)
    .filter(
      (p) =>
        !passeiosCards.some((c) =>
          c.includes(p.replace("• ", "").split(" —")[0])
        )
    );

  // Junta tudo
  const allPasseios = [...passeiosCards, ...passeiosForm];

  // Nenhum passeio selecionado
  if (allPasseios.length === 0) {
    showToast(
      "Selecione pelo menos um passeio.",
      "error"
    );

    return;
  }

  // Formatar data
  let dataFormatada = data;

  if (data.includes("-")) {
    const [year, month, day] = data.split("-");
    dataFormatada = `${day}/${month}/${year}`;
  }

  // Soma total
  const total = Array.from(passeiosSelecionados.values()).reduce(
    (acc, valor) => acc + valor,
    0
  );

  const totalStr =
    total > 0
      ? `\n💰 *Total estimado:* R$ ${total.toLocaleString("pt-BR")}`
      : "";

  // Mensagem WhatsApp
  const mensagem = `Olá! 👋 Gostaria de fazer uma reserva na *Davi Ecoturismo*.

🗺️ *Passeios desejados:*
${allPasseios.join("\n")}${totalStr}

👥 *Quantidade de pessoas:* ${pessoas}

📅 *Data desejada:* ${dataFormatada}

👤 *Nome:* ${nome}

📱 *Telefone:* ${wa}

${obs ? `💬 *Observações:* ${obs}` : ""}

_Mensagem enviada pelo site daviecoturismo.com.br_`;

  // Número WhatsApp
  const waNumber = "55889888745468";

  // Link final
  const waLink = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    mensagem
  )}`;

  console.log("📲 LINK GERADO:", waLink);

  // Toast
  showToast(
    "Redirecionando para o WhatsApp...",
    "success"
  );

  // Pequeno delay
  setTimeout(() => {
    try {

      // ANDROID / IPHONE / DESKTOP
      const newWindow = window.open(
        waLink,
        "_blank"
      );

      // Fallback caso popup seja bloqueado
      if (!newWindow || newWindow.closed || typeof newWindow.closed === "undefined") {
        window.location.href = waLink;
      }

    } catch (err) {

      console.error("❌ ERRO WHATSAPP:", err);

      showToast(
        "Erro ao abrir o WhatsApp.",
        "error"
      );
    }
  }, 300);
});

function shakeForm() {
  const form = document.getElementById("reservaForm");
  form.style.animation = "none";
  form.offsetHeight; // reflow
  form.style.animation = "shakeForm 0.5s ease";
  if (!document.getElementById("shakeStyle")) {
    const s = document.createElement("style");
    s.id = "shakeStyle";
    s.textContent = `@keyframes shakeForm{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}`;
    document.head.appendChild(s);
  }
}

/* ============================================================
   15. TOAST NOTIFICATION
   ============================================================ */
function showToast(msg, type = "info") {
  const existing = document.querySelector(".toast");
  existing?.remove();

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `
    <i class="fas fa-${type === "success" ? "check-circle" : type === "error" ? "exclamation-circle" : "info-circle"}"></i>
    <span>${msg}</span>
  `;
  toast.style.cssText = `
    position:fixed;bottom:110px;left:50%;transform:translateX(-50%) translateY(20px);
    background:${type === "success" ? "#128C7E" : type === "error" ? "#e74c3c" : var_turquesa()};
    color:#fff;padding:14px 24px;border-radius:100px;
    display:flex;align-items:center;gap:10px;
    font-family:var(--font-body);font-size:0.9rem;font-weight:600;
    box-shadow:0 8px 32px rgba(0,0,0,0.25);z-index:9999;
    transition:all 0.35s cubic-bezier(0.34,1.56,0.64,1);
  `;
  document.body.appendChild(toast);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      toast.style.transform = "translateX(-50%) translateY(0)";
      toast.style.opacity = "1";
    });
  });
  setTimeout(() => {
    toast.style.transform = "translateX(-50%) translateY(20px)";
    toast.style.opacity = "0";
    setTimeout(() => toast.remove(), 400);
  }, 3500);
}

function var_turquesa() {
  return "#0BB5C8";
}

/* ============================================================
   16. BACK TO TOP
   ============================================================ */
function backToTopToggle() {
  const btn = document.getElementById("backToTop");
  btn?.classList.toggle("visible", window.scrollY > 400);
}
document.getElementById("backToTop")?.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

/* ============================================================
   17. AOS — ANIMATE ON SCROLL (manual)
   ============================================================ */
function initAOS() {
  const elements = document.querySelectorAll("[data-aos]");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = parseInt(entry.target.dataset.aosDelay || 0);
          setTimeout(() => {
            entry.target.classList.add("aos-animate");
          }, delay);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
  );
  elements.forEach((el) => observer.observe(el));
}

/* ============================================================
   18. PARALLAX SUAVE NO HERO
   ============================================================ */
window.addEventListener("scroll", () => {
  const scrollY = window.scrollY;
  const heroContent = document.querySelector(".hero-content");
  if (heroContent && scrollY < window.innerHeight) {
    heroContent.style.transform = `translateY(${scrollY * 0.25}px)`;
    heroContent.style.opacity = `${1 - scrollY / (window.innerHeight * 0.8)}`;
  }
});

/* ============================================================
   19. LAZY LOADING com placeholder
   ============================================================ */
document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
  img.addEventListener("error", () => {
    // Placeholder elegante se imagem não existir
    img.style.cssText = `
      background: linear-gradient(135deg, #0BB5C8 0%, #5BBFB5 50%, #D4993A 100%);
      min-height: 200px;
    `;
    img.removeAttribute("src");
  });
});

/* ============================================================
   20. EFEITO TILT NOS CARDS DE PASSEIO
   ============================================================ */
document.querySelectorAll(".passeio-card").forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const rotX = ((y - cy) / cy) * -6;
    const rotY = ((x - cx) / cx) * 6;
    card.style.transform = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-10px)`;
  });
  card.addEventListener("mouseleave", () => {
    card.style.transform = "";
  });
});

/* ============================================================
   21. DATA MÍNIMA NO FORMULÁRIO
   ============================================================ */
const dataInput = document.getElementById("data");
if (dataInput) {
  const today = new Date();
  today.setDate(today.getDate() + 1); // mínimo amanhã
  dataInput.min = today.toISOString().split("T")[0];
}

/* ============================================================
   22. SMOOTH SCROLL para âncoras
   ============================================================ */
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (e) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (target) {
      e.preventDefault();
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
    }
  });
});

/* ============================================================
   23. SINCRONIZAÇÃO BIDIRECIONAL: form ↔ cards
   ============================================================ */
// Quando o usuário marca um checkbox no form, atualiza os cards
document.querySelectorAll('input[name="passeios_form"]').forEach((cb) => {
  cb.addEventListener("change", () => {
    const nomePasseio = cb.value.split(" —")[0];
    const card = [...document.querySelectorAll(".passeio-card")].find(
      (c) =>
        c.dataset.passeio === nomePasseio ||
        c.dataset.passeio.includes(nomePasseio),
    );

    if (card) {
      const btn = card.querySelector(".btn-select-passeio");
      const jaEsta = card.classList.contains("selecionado");
      if (cb.checked && !jaEsta) {
        togglePasseio(btn);
      } else if (!cb.checked && jaEsta) {
        togglePasseio(btn);
      }
    }
  });
});

console.log(
  "%c🌊 Davi Ecoturismo | Lençóis Maranhenses",
  "color:#0BB5C8;font-size:18px;font-weight:bold;",
);
console.log(
  "%cSite desenvolvido com 💙 e muito cuidado.",
  "color:#D4993A;font-size:12px;",
);
