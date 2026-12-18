"use strict";

/* Small helper: localStorage can fail (private mode), so never let it break the page */
const store = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* ignore */ } }
};

/* 1. Footer year */
document.getElementById("year").textContent = new Date().getFullYear();

/* 2. Mobile menu */
const menu = document.getElementById("menu");
const menuToggle = document.getElementById("menuToggle");

function setMenu(open) {
  menu.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
menuToggle.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

/* 3. Light / dark theme (remembers the choice) */
const root = document.documentElement;
const themeToggle = document.getElementById("themeToggle");

function applyTheme(theme) {
  const dark = theme === "dark";
  if (dark) root.setAttribute("data-theme", "dark"); else root.removeAttribute("data-theme");
  themeToggle.setAttribute("aria-pressed", String(dark));
  themeToggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
}
applyTheme(store.get("theme") || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
themeToggle.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
  store.set("theme", next);
});

/* 4. Typing effect for the hero role */
const typingText = document.getElementById("typingText");
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const phrases = ["BSIT Student", "Web & Visual Design"];
  let phraseIndex = 0;
  let characterIndex = 0;
  let deleting = false;

  function typeNextCharacter() {
    const phrase = phrases[phraseIndex];
    characterIndex += deleting ? -1 : 1;
    typingText.textContent = phrase.slice(0, characterIndex);

    let delay = deleting ? 55 : 100;
    if (!deleting && characterIndex === phrase.length) {
      deleting = true;
      delay = 1300;
    } else if (deleting && characterIndex === 0) {
      deleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      delay = 300;
    }

    window.setTimeout(typeNextCharacter, delay);
  }

  typeNextCharacter();
}

/* 5. Highlight the nav link of the section in view */
const links = [...menu.querySelectorAll("a")];
const sections = links.map(a => document.querySelector(a.getAttribute("href")));
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      links.forEach(a => a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id));
    }
  });
}, { rootMargin: "-45% 0px -50% 0px" });
sections.forEach(s => s && observer.observe(s));

/* 6. Project filter */
const filterButtons = document.querySelectorAll(".filter");
const projectCards = document.querySelectorAll("#cards .card");

filterButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    const type = btn.dataset.filter;
    filterButtons.forEach(b => b.classList.toggle("is-active", b === btn));
    projectCards.forEach(card => { card.hidden = !(type === "all" || card.dataset.type === type); });
  });
});

/* 7. Project details modal */
const projectModal = document.getElementById("projectModal");
const projectModalTitle = document.getElementById("projectModalTitle");
const projectModalType = document.getElementById("projectModalType");
const projectModalDescription = document.getElementById("projectModalDescription");

document.querySelectorAll(".project-details").forEach(button => {
  button.addEventListener("click", () => {
    const card = button.closest(".card");
    projectModalTitle.textContent = card.querySelector("h3").textContent;
    projectModalType.textContent = card.dataset.type === "web" ? "Web project" : "Visual design project";
    projectModalDescription.textContent = card.querySelector(".card__body p").textContent;
    projectModal.showModal();
  });
});

document.querySelector(".project-modal__close").addEventListener("click", () => projectModal.close());
projectModal.addEventListener("click", event => {
  if (event.target === projectModal) projectModal.close();
});

/* Certificate preview modal */
const certificateModal = document.getElementById("certificateModal");
const certificateModalTitle = document.getElementById("certificateModalTitle");
const certificatePreview = document.getElementById("certificatePreview");

document.querySelectorAll(".cert .link").forEach(link => {
  link.addEventListener("click", event => {
    event.preventDefault();
    certificateModalTitle.textContent = link.closest(".cert").querySelector("h3").textContent;
    certificatePreview.src = link.href;
    certificatePreview.alt = `${certificateModalTitle.textContent} full-size preview`;
    certificateModal.showModal();
  });
});

document.querySelector(".certificate-modal__close").addEventListener("click", () => certificateModal.close());
certificateModal.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    event.preventDefault();
    certificateModal.close();
  }
});
certificateModal.addEventListener("click", event => {
  if (event.target === certificateModal) certificateModal.close();
});

/* 8. Contact form validation (opens the visitor's email app with the message) */
const form = document.getElementById("contactForm");
const status = document.getElementById("formStatus");
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function showError(field, message) {
  form.querySelector(`.error[data-for="${field.id}"]`).textContent = message;
  field.setAttribute("aria-invalid", message ? "true" : "false");
}

function validate() {
  let ok = true;
  const { name, email, message } = form.elements;

  if (name.value.trim().length < 2) { showError(name, "Please enter your name."); ok = false; } else showError(name, "");
  if (!EMAIL_PATTERN.test(email.value.trim())) { showError(email, "Please enter a valid email address."); ok = false; } else showError(email, "");
  if (message.value.trim().length < 10) { showError(message, "Your message should be at least 10 characters."); ok = false; } else showError(message, "");
  return ok;
}

form.addEventListener("submit", e => {
  e.preventDefault();
  status.textContent = "";
  if (!validate()) return;

  const { name, email, message } = form.elements;
  const subject = encodeURIComponent(`Portfolio message from ${name.value.trim()}`);
  const body = encodeURIComponent(`${message.value.trim()}\n\nFrom: ${name.value.trim()} (${email.value.trim()})`);
  window.location.href = `mailto:akoshepaul123@gmail.com?subject=${subject}&body=${body}`;
  status.textContent = "Opening your email app. Thank you for reaching out!";
  form.reset();
});