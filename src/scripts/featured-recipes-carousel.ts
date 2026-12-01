const AUTOPLAY_INTERVAL_MS = 5000;
const MANUAL_MOVE_DURATION_MS = 1000;

function bindCarousel(carousel: HTMLElement): void {
  if (carousel.dataset.carouselInitialized) return;

  const track = carousel.querySelector<HTMLUListElement>("[data-carousel-track]");
  const previous = carousel.querySelector<HTMLButtonElement>("[data-carousel-previous]");
  const next = carousel.querySelector<HTMLButtonElement>("[data-carousel-next]");
  const originalCards = Array.from(
    track?.querySelectorAll<HTMLLIElement>(':scope > [data-carousel-copy="original"]') ?? [],
  );

  if (!track || !previous || !next) return;

  carousel.dataset.carouselInitialized = "true";
  const cardCount = originalCards.length;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const updateControls = () => {
    previous.disabled = cardCount <= 1;
    next.disabled = cardCount <= 1;
  };

  if (cardCount <= 1) {
    updateControls();
    return;
  }

  let step = 0;
  let bandWidth = 0;
  let lastTrackWidth = -1;
  let basePosition = 0;
  let manualOffset = 0;
  let manualStart = 0;
  let manualTarget = 0;
  let manualStartedAt = 0;
  let manualAnimating = false;
  let cursorOverCard = false;
  let touchDragging = false;
  let previousFrame = 0;

  const wrapPosition = (position: number) => ((position % bandWidth) + bandWidth) % bandWidth;

  const currentManualOffset = (now: number) => {
    if (!manualAnimating) return manualOffset;
    const progress = Math.min((now - manualStartedAt) / MANUAL_MOVE_DURATION_MS, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    return manualStart + (manualTarget - manualStart) * eased;
  };

  const bindCardHover = (card: HTMLElement) => {
    card.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse" || event.pointerType === "pen") {
        cursorOverCard = true;
      }
    });
    card.addEventListener("pointerleave", (event) => {
      if (event.pointerType === "mouse" || event.pointerType === "pen") {
        cursorOverCard = false;
      }
    });
  };

  const createLoopCopy = (card: HTMLLIElement) => {
    const copy = card.cloneNode(true) as HTMLLIElement;
    copy.dataset.carouselCopy = "clone";
    copy.setAttribute("aria-hidden", "true");
    copy.querySelectorAll<HTMLElement>("a, button, [tabindex]").forEach((element) => {
      element.tabIndex = -1;
    });
    copy.querySelectorAll<HTMLImageElement>("img").forEach((image) => {
      image.loading = "lazy";
    });
    bindCardHover(copy);
    return copy;
  };

  const configureLoop = () => {
    const width = track.clientWidth;
    if (width === lastTrackWidth && bandWidth > 0) return;

    const currentPosition =
      bandWidth > 0
        ? wrapPosition(basePosition + currentManualOffset(performance.now())) / bandWidth
        : 0;

    track
      .querySelectorAll<HTMLElement>('[data-carousel-copy="clone"]')
      .forEach((copy) => copy.remove());

    const firstCard = originalCards[0];
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    step = firstCard.getBoundingClientRect().width + gap;
    bandWidth = step * cardCount;

    if (step <= 0 || bandWidth <= 0) return;

    const minimumWidth = width + bandWidth;
    while (track.scrollWidth < minimumWidth - 1) {
      originalCards.forEach((card) => track.append(createLoopCopy(card)));
    }

    basePosition = currentPosition * bandWidth;
    manualOffset = 0;
    manualStart = 0;
    manualTarget = 0;
    manualAnimating = false;
    track.scrollLeft = basePosition;
    lastTrackWidth = width;
    updateControls();
  };

  const move = (direction: -1 | 1) => {
    const now = performance.now();
    manualStart = currentManualOffset(now);
    manualTarget = manualStart + direction * step;
    manualStartedAt = now;

    if (reducedMotion.matches) {
      manualOffset = manualTarget;
      manualAnimating = false;
    } else {
      manualAnimating = true;
    }
  };

  const animate = (now: number) => {
    const elapsed = previousFrame === 0 ? 0 : Math.min(now - previousFrame, 50);
    previousFrame = now;

    if (!document.hidden && !cursorOverCard && !touchDragging && !reducedMotion.matches) {
      basePosition = wrapPosition(basePosition + (elapsed * step) / AUTOPLAY_INTERVAL_MS);
    }

    if (manualAnimating) {
      manualOffset = currentManualOffset(now);
      if (now - manualStartedAt >= MANUAL_MOVE_DURATION_MS) {
        manualOffset = manualTarget;
        manualAnimating = false;
      }
    }

    if (!touchDragging) {
      track.scrollLeft = wrapPosition(basePosition + manualOffset);
    }

    requestAnimationFrame(animate);
  };

  previous.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));

  track.addEventListener("keydown", (event) => {
    if (event.target !== track) return;

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      move(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      move(1);
    }
  });

  track.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "touch") touchDragging = true;
  });

  const finishTouchDrag = (event: PointerEvent) => {
    if (!touchDragging || event.pointerType !== "touch") return;
    touchDragging = false;
    if (bandWidth > 0) {
      basePosition = wrapPosition(track.scrollLeft - manualOffset);
    }
    previousFrame = 0;
  };

  document.addEventListener("pointerup", finishTouchDrag);
  document.addEventListener("pointercancel", finishTouchDrag);
  track.addEventListener("scroll", () => {
    if (touchDragging && bandWidth > 0) {
      basePosition = wrapPosition(track.scrollLeft - manualOffset);
    }
  });

  originalCards.forEach(bindCardHover);
  updateControls();
  configureLoop();
  new ResizeObserver(configureLoop).observe(track);
  document.addEventListener("visibilitychange", () => {
    previousFrame = 0;
  });
  requestAnimationFrame(animate);
}

export function bindFeaturedCarousels(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>("[data-featured-carousel]").forEach(bindCarousel);
}
