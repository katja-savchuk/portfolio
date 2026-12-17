const cases = document.querySelector(".cases");
const track = document.querySelector(".cases__track");

if (cases && track) {
  const mq = window.matchMedia("(max-width: 720px)");
  const originals = [...track.children];
  const count = originals.length;

  let setWidth = 0;
  let jumping = false;
  let carouselOn = false;
  let dragPending = false;
  let dragged = false;
  let suppressClick = false;
  let pointerId = null;
  let dragStartX = 0;
  let dragStartScroll = 0;

  const measure = () => {
    const first = track.children[count];
    const next = track.children[count * 2];
    if (!first || !next) {
      setWidth = 0;
      return;
    }
    setWidth = next.offsetLeft - first.offsetLeft;
  };

  const normalize = () => {
    if (!carouselOn || !setWidth || jumping) return;
    if (cases.scrollLeft < setWidth) {
      jumping = true;
      cases.scrollLeft += setWidth;
      jumping = false;
    } else if (cases.scrollLeft >= setWidth * 2) {
      jumping = true;
      cases.scrollLeft -= setWidth;
      jumping = false;
    }
  };

  const onPointerDown = (event) => {
    if (!carouselOn) return;
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    dragPending = true;
    dragged = false;
    pointerId = event.pointerId;
    dragStartX = event.clientX;
    dragStartScroll = cases.scrollLeft;
  };

  const onPointerMove = (event) => {
    if (!carouselOn || !dragPending || event.pointerId !== pointerId) return;
    const dx = event.clientX - dragStartX;
    if (!dragged) {
      if (Math.abs(dx) < 6) return;
      dragged = true;
      cases.classList.add("is-dragging");
      if (event.isTrusted) cases.setPointerCapture(event.pointerId);
    }
    cases.scrollLeft = dragStartScroll - dx;
  };

  const stopDragging = (event) => {
    if (!dragPending || event.pointerId !== pointerId) return;
    dragPending = false;
    if (dragged) suppressClick = true;
    dragged = false;
    cases.classList.remove("is-dragging");
  };

  const onClickCapture = (event) => {
    if (!suppressClick) return;
    suppressClick = false;
    event.preventDefault();
    event.stopPropagation();
  };

  const onDragStart = (event) => event.preventDefault();

  const onWheel = (event) => {
    if (!carouselOn) return;
    if (event.deltaX === 0 && event.deltaY === 0) return;
    event.preventDefault();
  };

  const onResize = () => {
    if (!carouselOn) return;
    const offset = setWidth ? cases.scrollLeft - setWidth : 0;
    measure();
    jumping = true;
    cases.scrollLeft = setWidth + (offset % setWidth);
    jumping = false;
  };

  const enableCarousel = () => {
    if (carouselOn) return;

    const before = document.createDocumentFragment();
    const after = document.createDocumentFragment();

    originals.forEach((node) => {
      const leading = node.cloneNode(true);
      const trailing = node.cloneNode(true);
      leading.setAttribute("aria-hidden", "true");
      trailing.setAttribute("aria-hidden", "true");
      before.appendChild(leading);
      after.appendChild(trailing);
    });

    track.replaceChildren();
    track.appendChild(before);
    originals.forEach((node) => track.appendChild(node));
    track.appendChild(after);

    measure();
    cases.scrollLeft = setWidth;
    carouselOn = true;
  };

  const disableCarousel = () => {
    if (!carouselOn && track.children.length === count) {
      track.replaceChildren(...originals);
      cases.scrollLeft = 0;
      cases.classList.remove("is-dragging");
      dragPending = false;
      dragged = false;
      return;
    }

    track.replaceChildren(...originals);
    cases.scrollLeft = 0;
    cases.classList.remove("is-dragging");
    dragPending = false;
    dragged = false;
    setWidth = 0;
    carouselOn = false;
  };

  const syncMode = () => {
    if (mq.matches) disableCarousel();
    else enableCarousel();
  };

  cases.addEventListener("scroll", normalize, { passive: true });
  window.addEventListener("resize", onResize);
  cases.addEventListener("pointerdown", onPointerDown);
  cases.addEventListener("pointermove", onPointerMove);
  cases.addEventListener("pointerup", stopDragging);
  cases.addEventListener("pointercancel", stopDragging);
  cases.addEventListener("click", onClickCapture, true);
  cases.addEventListener("dragstart", onDragStart);
  cases.addEventListener("wheel", onWheel, { passive: false });
  mq.addEventListener("change", syncMode);

  syncMode();
}

const marquee = document.querySelector(".case-marquee__viewport");
const marqueeTrack = document.querySelector(".case-marquee__track");

if (marquee && marqueeTrack) {
  const originals = [...marqueeTrack.children];
  const count = originals.length;

  const before = document.createDocumentFragment();
  const after = document.createDocumentFragment();

  originals.forEach((node) => {
    const leading = node.cloneNode(true);
    const trailing = node.cloneNode(true);
    leading.setAttribute("aria-hidden", "true");
    trailing.setAttribute("aria-hidden", "true");
    before.appendChild(leading);
    after.appendChild(trailing);
  });

  marqueeTrack.insertBefore(before, marqueeTrack.firstChild);
  marqueeTrack.appendChild(after);

  let setWidth = 0;

  const measure = () => {
    const first = marqueeTrack.children[count];
    const next = marqueeTrack.children[count * 2];
    setWidth = next.offsetLeft - first.offsetLeft;
  };

  let jumping = false;

  const normalize = () => {
    if (!setWidth || jumping) return;
    if (marquee.scrollLeft < setWidth) {
      jumping = true;
      marquee.scrollLeft += setWidth;
      jumping = false;
    } else if (marquee.scrollLeft >= setWidth * 2) {
      jumping = true;
      marquee.scrollLeft -= setWidth;
      jumping = false;
    }
  };

  measure();
  marquee.scrollLeft = setWidth;

  marquee.addEventListener("scroll", normalize, { passive: true });

  window.addEventListener("resize", () => {
    const offset = setWidth ? marquee.scrollLeft - setWidth : 0;
    measure();
    jumping = true;
    marquee.scrollLeft = setWidth + (offset % setWidth);
    jumping = false;
  });

  marquee.addEventListener(
    "wheel",
    (event) => {
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      if (event.deltaY === 0) return;
      event.preventDefault();
      marquee.scrollLeft += event.deltaY;
    },
    { passive: false }
  );
}

const stackStage = document.querySelector(".case-stack__stage");

if (stackStage) {
  const cards = [...stackStage.querySelectorAll("[data-stack-card]")];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const transitionMs = 900;
  const periodMs = 2000;
  let busy = false;
  let timer = 0;

  const paint = () => {
    cards.forEach((card, index) => {
      card.classList.remove("is-front", "is-back", "is-incoming", "is-hidden");
      if (index === 0) card.classList.add("is-front");
      else if (index === 1) card.classList.add("is-back");
      else card.classList.add("is-hidden");
    });
  };

  paint();

  const advance = () => {
    if (busy || cards.length < 3) return;
    busy = true;

    const front = cards[0];
    const back = cards[1];
    const incoming = cards[2];

    incoming.classList.remove("is-hidden");
    incoming.classList.add("is-incoming");
    void incoming.offsetWidth;

    incoming.classList.remove("is-incoming");
    incoming.classList.add("is-front");
    front.classList.remove("is-front");
    front.classList.add("is-back");
    back.classList.remove("is-back");
    back.classList.add("is-hidden");

    window.setTimeout(() => {
      // [A front, B back, C in, ...rest] → [C, A, ...rest, B]
      const a = cards.shift();
      const b = cards.shift();
      const c = cards.shift();
      cards.unshift(c, a);
      cards.push(b);
      paint();
      busy = false;
    }, reduceMotion ? 0 : transitionMs);
  };

  if (!reduceMotion) {
    timer = window.setInterval(advance, periodMs);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      window.clearInterval(timer);
      timer = 0;
    } else if (!reduceMotion && !timer) {
      timer = window.setInterval(advance, periodMs);
    }
  });
}
