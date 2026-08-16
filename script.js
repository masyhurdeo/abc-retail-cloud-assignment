const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const header = document.querySelector(".site-header");
const backToTop = document.querySelector("#back-to-top");
const filters = document.querySelectorAll(".filter");
const products = document.querySelectorAll(".product-card");
const filterStatus = document.querySelector("#filter-status");
const enquiryButtons = document.querySelectorAll(".product-bottom button");
const form = document.querySelector("#enquiry-form");
const message = document.querySelector("#message");
const characterCount = document.querySelector("#character-count");
const successMessage = document.querySelector("#form-success");

function closeMenu() {
  navLinks.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.querySelector(".sr-only").textContent = "Open navigation";
  document.body.classList.remove("menu-open");
}

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  const opening = !isOpen;
  menuToggle.setAttribute("aria-expanded", String(opening));
  menuToggle.querySelector(".sr-only").textContent = opening ? "Close navigation" : "Open navigation";
  navLinks.classList.toggle("open", opening);
  document.body.classList.toggle("menu-open", opening);
  if (opening) {
    const firstLink = navLinks.querySelector("a");
    if (firstLink) firstLink.focus();
  }
});

navLinks.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menuToggle.focus();
  }
});

window.addEventListener("scroll", () => {
  header.classList.toggle("sticky", window.scrollY > 34);
  backToTop.classList.toggle("visible", window.scrollY > 520);
});

backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

filters.forEach((button) => {
  button.addEventListener("click", () => {
    const category = button.dataset.filter;
    filters.forEach((filter) => {
      filter.classList.toggle("active", filter === button);
      filter.setAttribute("aria-pressed", String(filter === button));
    });
    let visibleCount = 0;

    products.forEach((product) => {
      const shouldShow = category === "all" || product.dataset.category === category;
      product.classList.toggle("hidden", !shouldShow);
      if (shouldShow) visibleCount += 1;
    });

    filterStatus.textContent = `Showing ${visibleCount} ${visibleCount === 1 ? "product" : "products"}`;
  });
});

enquiryButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const productName = button.closest(".product-card").querySelector("h3").textContent;
    document.querySelector("#topic").value = "Product information";
    message.value = `I would like to know more about the ${productName}.`;
    characterCount.textContent = `${message.value.length} / 300`;
    document.querySelector("#contact").scrollIntoView({ behavior: "smooth" });
  });
});

message.addEventListener("input", () => {
  if (message.value.length > 300) message.value = message.value.slice(0, 300);
  characterCount.textContent = `${message.value.length} / 300`;
});

const validators = {
  name: (value) => value.trim().length >= 2 ? "" : "Enter at least 2 characters.",
  email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? "" : "Enter a valid email address.",
  topic: (value) => value ? "" : "Choose an enquiry topic.",
  message: (value) => value.trim().length >= 10 ? "" : "Enter at least 10 characters."
};

function validateField(field) {
  const error = validators[field.id](field.value);
  field.setAttribute("aria-invalid", String(Boolean(error)));
  document.querySelector(`#${field.id}-error`).textContent = error;
  return !error;
}

form.querySelectorAll("input, select, textarea").forEach((field) => {
  field.addEventListener("blur", () => validateField(field));
  field.addEventListener("input", () => {
    if (field.getAttribute("aria-invalid") === "true") validateField(field);
    successMessage.classList.remove("show");
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const fields = [...form.querySelectorAll("input, select, textarea")];
  const isValid = fields.map(validateField).every(Boolean);

  if (!isValid) {
    const firstInvalid = fields.find((field) => field.getAttribute("aria-invalid") === "true");
    if (firstInvalid) {
      firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
      firstInvalid.focus();
    }
    return;
  }

  // Clear any residual validation state from a previous failed attempt
  fields.forEach((field) => {
    field.removeAttribute("aria-invalid");
    const errorEl = document.querySelector(`#${field.id}-error`);
    if (errorEl) errorEl.textContent = "";
  });

  form.reset();
  characterCount.textContent = "0 / 300";

  successMessage.classList.add("show");
  // Defer focus until after display:none -> display:block repaint
  requestAnimationFrame(() => { successMessage.focus(); });
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

const revealElements = document.querySelectorAll(".reveal");

if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  revealElements.forEach((element) => element.classList.add("visible"));
} else {
  revealElements.forEach((element) => observer.observe(element));
}
