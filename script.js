const scrollMeter = document.querySelector(".scroll-meter");
const revealItems = document.querySelectorAll("[data-reveal]");
const featuredShowcase = document.querySelector("[data-featured-showcase]");
const featuredImage = document.querySelector("[data-featured-image]");
const featuredTitle = document.querySelector("[data-featured-title]");
const featuredIssuer = document.querySelector("[data-featured-issuer]");
const featuredDate = document.querySelector("[data-featured-date]");
const featuredLink = document.querySelector("[data-featured-link]");
const featuredPrevious = document.querySelector("[data-featured-previous]");
const featuredNext = document.querySelector("[data-featured-next]");
const filterButtons = document.querySelectorAll("[data-filter]");
const certificateCards = Array.from(document.querySelectorAll(".certificate-card"));
const previewModal = document.querySelector("[data-preview-modal]");
const modalImage = document.querySelector("[data-modal-image]");
const modalTitle = document.querySelector("[data-modal-title]");
const modalIssuer = document.querySelector("[data-modal-issuer]");
const modalDate = document.querySelector("[data-modal-date]");
const modalPrevious = document.querySelector("[data-modal-previous]");
const modalNext = document.querySelector("[data-modal-next]");
const modalCloseButtons = document.querySelectorAll("[data-preview-close]");

let activeIndex = 0;
let featuredIndex = 0;
let activeFilter = "all";
let modalIndex = 0;
let lastPreviewTrigger;

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.04 }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

function updateScrollUi() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
  scrollMeter.style.width = `${progress * 100}%`;
}

function cardMatchesFilter(card, filter) {
  return filter === "all" || card.dataset.categories.split(" ").includes(filter);
}

function visibleCards() {
  return certificateCards.filter((card) => cardMatchesFilter(card, activeFilter));
}

function setSelectedCard(card) {
  if (!card) {
    return;
  }

  activeIndex = certificateCards.indexOf(card);
  certificateCards.forEach((item) => item.classList.toggle("is-selected", item === card));
}

function selectCard(card) {
  if (!card || !featuredImage || !featuredTitle || !featuredIssuer || !featuredDate || !featuredLink) {
    return;
  }

  setSelectedCard(card);
  featuredIndex = certificateCards.indexOf(card);
  featuredImage.src = card.dataset.image;
  featuredImage.alt = `${card.dataset.title} certificate`;
  featuredTitle.textContent = card.dataset.title;
  featuredIssuer.textContent = card.dataset.issuer;
  featuredDate.textContent = card.dataset.date;
  featuredLink.href = card.dataset.source;
}

function previewCard(card) {
  openPreview(card);
}

function setModalCard(card) {
  if (!card || !modalImage || !modalTitle || !modalIssuer || !modalDate) {
    return;
  }

  modalIndex = certificateCards.indexOf(card);
  setSelectedCard(card);
  modalImage.src = card.dataset.image;
  modalImage.alt = `${card.dataset.title} certificate`;
  modalTitle.textContent = card.dataset.title;
  modalIssuer.textContent = card.dataset.issuer;
  modalDate.textContent = card.dataset.date;
}

function openPreview(card) {
  if (!previewModal) {
    return;
  }

  setModalCard(card);
  previewModal.hidden = false;
  previewModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("is-preview-open");
  modalCloseButtons[modalCloseButtons.length - 1]?.focus({ preventScroll: true });
}

function closePreview() {
  if (!previewModal || previewModal.hidden) {
    return;
  }

  previewModal.hidden = true;
  previewModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("is-preview-open");
  lastPreviewTrigger?.focus({ preventScroll: true });
}

function moveModal(direction) {
  const cards = visibleCards();

  if (!cards.length) {
    return;
  }

  const currentVisibleIndex = Math.max(0, cards.indexOf(certificateCards[modalIndex]));
  const nextVisibleIndex = (currentVisibleIndex + direction + cards.length) % cards.length;
  setModalCard(cards[nextVisibleIndex]);
}

function moveFeatured(direction) {
  const cards = visibleCards();

  if (!cards.length) {
    return;
  }

  const currentVisibleIndex = Math.max(0, cards.indexOf(certificateCards[featuredIndex]));
  const nextVisibleIndex = (currentVisibleIndex + direction + cards.length) % cards.length;
  selectCard(cards[nextVisibleIndex]);
}

function setFilter(filter) {
  activeFilter = filter;

  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === filter;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  certificateCards.forEach((card) => {
    card.classList.toggle("is-hidden", !cardMatchesFilter(card, filter));
  });

  const featuredCard = certificateCards[featuredIndex];
  if (!featuredCard || !cardMatchesFilter(featuredCard, filter)) {
    selectCard(visibleCards()[0]);
  } else {
    setSelectedCard(featuredCard);
  }
}

certificateCards.forEach((card) => {
  const previewButton = card.querySelector("[data-preview]");
  previewButton?.addEventListener("click", () => {
    lastPreviewTrigger = previewButton;
    previewCard(card);
  });
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => setFilter(button.dataset.filter));
});

modalPrevious?.addEventListener("click", () => moveModal(-1));
modalNext?.addEventListener("click", () => moveModal(1));
featuredPrevious?.addEventListener("click", () => moveFeatured(-1));
featuredNext?.addEventListener("click", () => moveFeatured(1));
modalCloseButtons.forEach((button) => button.addEventListener("click", closePreview));

featuredShowcase?.addEventListener("pointermove", (event) => {
  const rect = featuredShowcase.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - 0.5;
  const y = (event.clientY - rect.top) / rect.height - 0.5;

  featuredShowcase.style.setProperty("--tilt-x", (x * 4).toFixed(2));
  featuredShowcase.style.setProperty("--tilt-y", (y * 3).toFixed(2));
});

featuredShowcase?.addEventListener("pointerleave", () => {
  featuredShowcase.style.setProperty("--tilt-x", "0");
  featuredShowcase.style.setProperty("--tilt-y", "0");
});

window.addEventListener("scroll", updateScrollUi, { passive: true });
window.addEventListener("keydown", (event) => {
  if (!previewModal || previewModal.hidden) {
    return;
  }

  if (event.key === "Escape") {
    event.preventDefault();
    closePreview();
  }

  if (event.key === "ArrowLeft") {
    event.preventDefault();
    moveModal(-1);
  }

  if (event.key === "ArrowRight") {
    event.preventDefault();
    moveModal(1);
  }
});

selectCard(certificateCards[0]);
setFilter("all");
updateScrollUi();
