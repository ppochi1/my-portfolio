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

/* 4. Highlight the nav link of the section in view */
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

/* 5. Project filter */
const filterButtons = document.querySelectorAll(".filter");
const projectCards = document.querySelectorAll("#cards .card");

filterButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    const type = btn.dataset.filter;
    filterButtons.forEach(b => b.classList.toggle("is-active", b === btn));
    projectCards.forEach(card => { card.hidden = !(type === "all" || card.dataset.type === type); });
  });
});

/* 6. Contact form validation (opens the visitor's email app with the message) */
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
  window.location.href = `mailto:youremail@gmail.com?subject=${subject}&body=${body}`;
  status.textContent = "Opening your email app. Thank you for reaching out!";
  form.reset();
});