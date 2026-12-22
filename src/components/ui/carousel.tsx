"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import type React from "react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

/*
 * shadcn/ui's carousel, with Embla's options, API and events (`opts`,
 * `setApi`, `api.on("select")`, `plugins`) over an engine written here, so
 * it needs no package of its own. The slides sit in a row that moves by a
 * transform and snaps to pages: buttons, arrow keys, drags and swipes move
 * it, `loop` makes the row endless, and `Autoplay` is a plugin for it.
 */

/** Where a page lines up in the view, or a function of the view's and the page's size. */
type CarouselAlign =
  | "start"
  | "center"
  | "end"
  | ((viewSize: number, snapSize: number, index: number) => number);

/** The carousel's options, by Embla's names. */
interface CarouselOptions {
  /**
   * Whether the carousel moves at all.
   * @default true
   */
  active?: boolean;
  /**
   * Where a page lines up in the view.
   * @default "center"
   */
  align?: CarouselAlign;
  /** The axis the slides move along, which `orientation` sets. */
  axis?: "x" | "y";
  /**
   * The empty space past either end: `trimSnaps` drops the pages that would
   * show it, `keepSnaps` keeps them all at the end, `false` scrolls into it.
   * @default "trimSnaps"
   */
  containScroll?: false | "trimSnaps" | "keepSnaps";
  /**
   * The reading direction. The carousel follows the direction it inherits,
   * from a `dir` on it or around it; this one is kept for Embla's code.
   */
  direction?: "ltr" | "rtl";
  /**
   * Lets a fling coast to a stop instead of snapping to a page.
   * @default false
   */
  dragFree?: boolean;
  /**
   * How far a drag goes, in pixels, before a click inside the slides stops
   * counting as one.
   * @default 10
   */
  dragThreshold?: number;
  /**
   * How long a move takes when the API or a button asks for it: higher is
   * slower and 0 jumps. Not milliseconds. Drags keep their own speed.
   * @default 25, or 0 when the reader prefers reduced motion
   */
  duration?: number;
  /**
   * An endless row: the first slide follows the last. It needs more slides
   * than fit in the view, and falls back to a plain row without them.
   * @default false
   */
  loop?: boolean;
  /**
   * Lets a hard fling pass several pages instead of one.
   * @default false
   */
  skipSnaps?: boolean;
  /**
   * How many slides a page holds, or `auto` for as many as fit in the view.
   * @default 1
   */
  slidesToScroll?: number | "auto";
  /**
   * The page it starts on, from 0.
   * @default 0
   */
  startIndex?: number;
  /**
   * Whether mouse drags and touch swipes move the slides.
   * @default true
   */
  watchDrag?: boolean;
  /**
   * Whether Tab into a slide out of view brings its page in.
   * @default true
   */
  watchFocus?: boolean;
  /**
   * Whether the carousel measures again when it or a slide changes size.
   * @default true
   */
  watchResize?: boolean;
  /**
   * Whether the carousel counts its slides again when some are added or
   * removed.
   * @default true
   */
  watchSlides?: boolean;
}

type CarouselEvent =
  | "init"
  | "reInit"
  | "destroy"
  | "select"
  | "scroll"
  | "settle"
  | "resize"
  | "slidesChanged"
  | "pointerDown"
  | "pointerUp"
  | "autoplay:play"
  | "autoplay:stop"
  | "autoplay:select"
  | "autoplay:timerset"
  | "autoplay:timerstopped";

type CarouselEventHandler = (
  api: CarouselInstance,
  event: CarouselEvent
) => void;

/** Behavior added to a carousel: started once it has measured its slides, stopped with it. */
interface CarouselPlugin {
  destroy?: () => void;
  init: (api: CarouselInstance) => void;
  name: string;
  /**
   * The options it was made with. Plugins with the same names and options
   * count as the same, as in Embla: `plugins={[Autoplay()]}` written inline
   * keeps the running one.
   */
  options?: unknown;
}

/** The carousel's API, by Embla's names. Pages are counted from 0. */
interface CarouselInstance {
  canScrollNext: () => boolean;
  canScrollPrev: () => boolean;
  /** Whether a click inside the slides is a click, not the end of a drag. */
  clickAllowed: () => boolean;
  /** The row of slides. */
  containerNode: () => HTMLElement;
  destroy: () => void;
  emit: (event: CarouselEvent) => CarouselInstance;
  off: (
    event: CarouselEvent,
    handler: CarouselEventHandler
  ) => CarouselInstance;
  on: (event: CarouselEvent, handler: CarouselEventHandler) => CarouselInstance;
  /** The running plugins, by name. */
  plugins: () => Record<string, CarouselPlugin>;
  previousScrollSnap: () => number;
  /** Measures again, with new options or plugins when given. */
  reInit: (options?: CarouselOptions, plugins?: CarouselPlugin[]) => void;
  /** The element that clips the row. */
  rootNode: () => HTMLElement;
  scrollNext: (jump?: boolean) => void;
  scrollPrev: (jump?: boolean) => void;
  /** How far along the row it is, from 0 to 1. */
  scrollProgress: () => number;
  /** One entry per page, its place along the row from 0 to 1. */
  scrollSnapList: () => number[];
  /** Goes to a page, or jumps there when `jump` is true. */
  scrollTo: (index: number, jump?: boolean) => void;
  selectedScrollSnap: () => number;
  slideNodes: () => HTMLElement[];
  /** The slides at least partly in view, by index. */
  slidesInView: () => number[];
  slidesNotInView: () => number[];
}

type CarouselApi = CarouselInstance | undefined;

// Embla's physics: a move is a spring stepped 60 times a second, and a
// drag's release speed, boosted, says how far a fling carries.
const STEP = 1000 / 60;
const FRICTION = 0.68;
const FLING = { mouse: 300, touch: 400 };
const FREE_FLING = { mouse: 500, touch: 600 };
/** How far back, in milliseconds, a release looks for the pointer's speed. */
const SPEED_WINDOW = 170;

const mod = (value: number, size: number) => ((value % size) + size) % size;
const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);
const round = (value: number, digits: number) =>
  Number.parseFloat(value.toFixed(digits));

/** Where the slides are, along the axis, and the pages they make. */
interface Layout {
  /** Whether the first slide follows the last. */
  loop: boolean;
  /** The length of one turn of the row, when it loops. */
  loopSize: number;
  max: number;
  min: number;
  /** The page each slide is on. */
  pageOfSlide: number[];
  rtl: boolean;
  /** Each page's position along the row. */
  snaps: number[];
  /** Each slide's start, from the row's start edge. */
  starts: number[];
  /** Each slide's share of the row, up to the next one's start. */
  tiles: number[];
  vertical: boolean;
}

/**
 * A slide's offset and size along the axis, from the row's left or top
 * edge, without the transforms: `shift` is the one the slide has on screen.
 */
const boxOf = (
  slide: HTMLElement,
  container: HTMLElement,
  vertical: boolean,
  shift: number
) => {
  const size = vertical ? slide.offsetHeight : slide.offsetWidth;
  let offset: number;
  if (slide.offsetParent === container) {
    offset = vertical
      ? slide.offsetTop + container.clientTop
      : slide.offsetLeft + container.clientLeft;
  } else if (slide.offsetParent === container.offsetParent) {
    offset = vertical
      ? slide.offsetTop - container.offsetTop
      : slide.offsetLeft - container.offsetLeft;
  } else {
    const a = slide.getBoundingClientRect();
    const b = container.getBoundingClientRect();
    offset = vertical ? a.top - b.top - shift : a.left - b.left - shift;
  }
  return { offset, size };
};

/** The pages: each a run of slides, `slidesToScroll` at a time or as many as fit. */
const groupSlides = (
  starts: number[],
  ends: number[],
  viewSize: number,
  per: number | "auto"
) => {
  const groups: number[][] = [];
  for (let index = 0; index < starts.length; index += 1) {
    const group = groups.at(-1);
    const full =
      group &&
      (per === "auto"
        ? ends[index] - starts[group[0]] > viewSize + 2
        : group.length >= Math.max(1, Math.floor(per)));
    if (group && !full) {
      group.push(index);
    } else {
      groups.push([index]);
    }
  }
  return groups;
};

const alignOffset = (
  align: CarouselAlign,
  viewSize: number,
  size: number,
  index: number
) => {
  if (typeof align === "function") {
    return align(viewSize, size, index);
  }
  if (align === "center") {
    return (viewSize - size) / 2;
  }
  return align === "end" ? viewSize - size : 0;
};

interface Resolved {
  active: boolean;
  align: CarouselAlign;
  containScroll: false | "trimSnaps" | "keepSnaps";
  dragFree: boolean;
  dragThreshold: number;
  duration: number;
  loop: boolean;
  skipSnaps: boolean;
  slidesToScroll: number | "auto";
  startIndex: number;
  vertical: boolean;
  watchDrag: boolean;
  watchFocus: boolean;
  watchResize: boolean;
  watchSlides: boolean;
}

const prefersStill = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const resolveOptions = (options: CarouselOptions = {}): Resolved => ({
  active: options.active ?? true,
  align: options.align ?? "center",
  containScroll: options.containScroll ?? "trimSnaps",
  dragFree: options.dragFree ?? false,
  dragThreshold: options.dragThreshold ?? 10,
  duration: options.duration ?? (prefersStill() ? 0 : 25),
  loop: options.loop ?? false,
  skipSnaps: options.skipSnaps ?? false,
  slidesToScroll: options.slidesToScroll ?? 1,
  startIndex: options.startIndex ?? 0,
  vertical: options.axis === "y",
  watchDrag: options.watchDrag ?? true,
  watchFocus: options.watchFocus ?? true,
  watchResize: options.watchResize ?? true,
  watchSlides: options.watchSlides ?? true,
});

const measure = (
  container: HTMLElement,
  slides: HTMLElement[],
  options: Resolved,
  shifts: number[]
): Layout => {
  const { vertical } = options;
  const rtl = !vertical && getComputedStyle(container).direction === "rtl";
  const viewSize = vertical ? container.offsetHeight : container.offsetWidth;
  const boxes = slides.map((slide, index) => {
    const shift = shifts[index] ?? 0;
    const { offset, size } = boxOf(
      slide,
      container,
      vertical,
      rtl ? -shift : shift
    );
    return { size, start: rtl ? viewSize - offset - size : offset };
  });
  const starts = boxes.map((box) => box.start);
  const ends = boxes.map((box) => box.start + box.size);
  const count = boxes.length;
  const empty: Layout = {
    loop: false,
    loopSize: 0,
    max: 0,
    min: 0,
    pageOfSlide: boxes.map(() => 0),
    rtl,
    snaps: [0],
    starts,
    tiles: boxes.map((box) => box.size),
    vertical,
  };
  if (!(count && viewSize && options.active)) {
    return empty;
  }

  const groups = groupSlides(starts, ends, viewSize, options.slidesToScroll);
  const aligned = groups.map((group, index) => {
    const first = starts[group[0]];
    const size = ends[group.at(-1) ?? group[0]] - first;
    return round(first - alignOffset(options.align, viewSize, size, index), 3);
  });
  const groupOfSlide: number[] = [];
  groups.forEach((group, index) => {
    for (const slide of group) {
      groupOfSlide[slide] = index;
    }
  });

  // An endless row repeats every `loopSize`, the gap after the last slide
  // included; it needs room for the view and one slide more.
  const gap = count > 1 ? Math.max(0, starts[1] - ends[0]) : 0;
  const loopSize = Math.max(...ends) - starts[0] + gap;
  const tiles = starts.map((start, index) =>
    index < count - 1 ? starts[index + 1] - start : starts[0] + loopSize - start
  );
  if (options.loop && loopSize - Math.max(...tiles) >= viewSize - 1) {
    return {
      ...empty,
      loop: true,
      loopSize,
      max: Math.max(...aligned),
      min: Math.min(...aligned),
      pageOfSlide: groupOfSlide,
      snaps: aligned,
      tiles,
    };
  }

  // A plain row stops at its ends: the first page at the start, the last
  // where the last slide meets the view's end edge, and pages between
  // clamped to those, within a pixel.
  const endMargin = Number.parseFloat(
    getComputedStyle(slides[count - 1]).getPropertyValue(
      vertical ? "margin-bottom" : `margin-${rtl ? "left" : "right"}`
    )
  );
  const contentSize = Math.max(...ends) + (endMargin || 0);
  if (options.containScroll === false) {
    return {
      ...empty,
      max: Math.max(...aligned),
      min: Math.min(...aligned),
      pageOfSlide: groupOfSlide,
      snaps: aligned,
    };
  }
  const max = Math.max(0, round(contentSize - viewSize, 3));
  if (contentSize <= viewSize + 2) {
    return empty;
  }
  const bounded = aligned.map((snap, index) => {
    if (index === 0) {
      return 0;
    }
    if (index === aligned.length - 1) {
      return max;
    }
    const value = clamp(snap, 0, max);
    if (Math.abs(value) <= 1) {
      return 0;
    }
    return Math.abs(value - max) <= 1 ? max : value;
  });
  const from =
    options.containScroll === "keepSnaps" ? 0 : bounded.lastIndexOf(0);
  const to =
    options.containScroll === "keepSnaps"
      ? bounded.length
      : bounded.indexOf(max) + 1;
  return {
    ...empty,
    max,
    pageOfSlide: groupOfSlide.map((group) =>
      clamp(group - from, 0, to - from - 1)
    ),
    snaps: bounded.slice(from, to),
  };
};

/** Text fields and selects keep the pointer: a drag doesn't start on them. */
const DRAG_SKIP = new Set(["INPUT", "SELECT", "TEXTAREA"]);

const createCarousel = (
  root: HTMLElement,
  initialOptions: CarouselOptions | undefined,
  initialPlugins: CarouselPlugin[]
) => {
  const doc = root.ownerDocument;
  const view = doc.defaultView ?? window;
  let options = resolveOptions(initialOptions);
  let container = root.firstElementChild as HTMLElement;
  let slides = Array.from(container.children) as HTMLElement[];
  let shifts: number[] = [];
  let layout: Layout;
  let index = 0;
  let previous = 0;
  // The spring: where the row is, where it's going, and how fast.
  let location = 0;
  let before = 0;
  let target = 0;
  let velocity = 0;
  let { duration } = options;
  let friction = FRICTION;
  let frame = 0;
  let lastTime = 0;
  let lag = 0;
  let preventClick = false;
  let lastTab = Number.NEGATIVE_INFINITY;
  let destroyed = false;
  let plugins: CarouselPlugin[] = [];
  const sizes = new Map<Element, number>();
  const handlers = new Map<CarouselEvent, Set<CarouselEventHandler>>();
  const { touchAction } = root.style;

  interface Sample {
    at: number;
    point: number;
  }

  interface Drag {
    from: number;
    /** The last move. */
    latest: Sample;
    mouse: boolean;
    moved: boolean;
    pointer: number;
    /** The move a release measures its speed from, renewed every 170ms. */
    since: Sample;
    start: number;
    startCross: number;
  }
  let drag: Drag | null = null;

  const emit = (event: CarouselEvent) => {
    for (const handler of [...(handlers.get(event) ?? [])]) {
      handler(api, event);
    }
    return api;
  };

  const translate = (value: number) => {
    const at = round(value, 2);
    return layout.vertical
      ? `translate3d(0px,${at}px,0px)`
      : `translate3d(${at}px,0px,0px)`;
  };

  /** How far a slide moves, in whole turns of the row, to fill the view while it loops. */
  const loopShift = (slide: number, at: number) => {
    const end = layout.starts[slide] + layout.tiles[slide] - at;
    let placed = end % layout.loopSize;
    if (placed <= 0) {
      placed += layout.loopSize;
    }
    return round(placed - end, 3);
  };

  const render = (at: number) => {
    if (!options.active) {
      return;
    }
    container.style.transform = translate(
      layout.vertical || !layout.rtl ? -at : at
    );
    slides.forEach((slide, slideIndex) => {
      const shift = layout.loop ? loopShift(slideIndex, at) : 0;
      if (shift !== (shifts[slideIndex] ?? 0)) {
        shifts[slideIndex] = shift;
        slide.style.transform = shift
          ? translate(layout.vertical || !layout.rtl ? shift : -shift)
          : "";
      }
    });
  };

  /** Brings a looping row's position back within one turn, which moves nothing on screen. */
  const normalize = () => {
    if (!layout.loop) {
      return;
    }
    const turns = Math.floor((location - layout.snaps[0]) / layout.loopSize);
    if (turns) {
      location -= turns * layout.loopSize;
      target -= turns * layout.loopSize;
      before = location;
      render(location);
    }
  };

  const stop = () => {
    if (frame) {
      view.cancelAnimationFrame(frame);
      frame = 0;
    }
  };

  const settle = () => {
    stop();
    location = target;
    before = target;
    velocity = 0;
    render(location);
    normalize();
    emit("scroll");
    emit("settle");
  };

  const tick = (now: number) => {
    frame = 0;
    lag += Math.min(now - lastTime, 100);
    lastTime = now;
    let settled = false;
    while (lag >= STEP) {
      before = location;
      velocity = (velocity + (target - location) / duration) * friction;
      location += velocity;
      lag -= STEP;
      if (Math.abs(target - location) < 0.001) {
        settled = true;
        break;
      }
    }
    if (settled) {
      settle();
      return;
    }
    render(before + (location - before) * (lag / STEP));
    emit("scroll");
    frame = view.requestAnimationFrame(tick);
  };

  const moveTo = (to: number, jump: boolean) => {
    target = to;
    if (jump || !duration) {
      settle();
      return;
    }
    if (!frame) {
      lastTime = view.performance.now();
      lag = STEP;
      frame = view.requestAnimationFrame(tick);
    }
  };

  const select = (next: number) => {
    if (next !== index) {
      previous = index;
      index = next;
      emit("select");
    }
  };

  /** The pages' positions around `at`, in order: every turn of a looping row near it. */
  const positions = (at: number) => {
    if (!layout.loop) {
      return layout.snaps.map((position, page) => ({ page, position }));
    }
    const turn = Math.floor((at - layout.snaps[0]) / layout.loopSize);
    const list: { page: number; position: number }[] = [];
    for (let offset = -1; offset <= 2; offset += 1) {
      layout.snaps.forEach((snap, page) => {
        list.push({
          page,
          position: snap + (turn + offset) * layout.loopSize,
        });
      });
    }
    return list.sort((a, b) => a.position - b.position);
  };

  const nearest = (at: number) =>
    positions(at).reduce((best, entry) =>
      Math.abs(entry.position - at) < Math.abs(best.position - at)
        ? entry
        : best
    );

  /** Goes to a page: forward, back or the short way round a loop. */
  const scrollTo = (page: number, jump = false, way = 0) => {
    if (destroyed || !options.active) {
      return;
    }
    const count = layout.snaps.length;
    const next = layout.loop ? mod(page, count) : clamp(page, 0, count - 1);
    let to = layout.snaps[next];
    if (layout.loop) {
      let distance = mod(to - target, layout.loopSize);
      if (
        (way < 0 && distance > 0) ||
        (way === 0 && distance > layout.loopSize / 2)
      ) {
        distance -= layout.loopSize;
      }
      to = target + distance;
    }
    ({ duration } = options);
    friction = FRICTION;
    select(next);
    moveTo(to, jump);
  };

  const place = () => {
    stop();
    layout = measure(container, slides, options, shifts);
    for (const [slideIndex, slide] of slides.entries()) {
      if (!layout.loop && shifts[slideIndex]) {
        slide.style.transform = "";
      }
    }
    if (!layout.loop) {
      shifts = [];
    }
    index = clamp(index, 0, layout.snaps.length - 1);
    previous = clamp(previous, 0, layout.snaps.length - 1);
    location = layout.snaps[index];
    target = location;
    before = location;
    velocity = 0;
    ({ duration } = options);
    if (options.active) {
      render(location);
    } else {
      container.style.transform = "";
    }
    root.style.touchAction =
      options.watchDrag && options.active
        ? `${layout.vertical ? "pan-x" : "pan-y"} pinch-zoom`
        : touchAction;
  };

  const record = () => {
    sizes.clear();
    for (const node of [container, ...slides]) {
      sizes.set(node, layout.vertical ? node.offsetHeight : node.offsetWidth);
    }
  };

  const resizeObserver = new ResizeObserver((entries) => {
    if (destroyed || !options.watchResize) {
      return;
    }
    const changed = entries.some((entry) => {
      const node = entry.target as HTMLElement;
      const size = layout.vertical ? node.offsetHeight : node.offsetWidth;
      return Math.abs(size - (sizes.get(node) ?? -1)) >= 0.5;
    });
    if (changed) {
      reInit();
      emit("resize");
    }
  });

  const observe = () => {
    resizeObserver.disconnect();
    for (const node of [container, ...slides]) {
      resizeObserver.observe(node);
    }
    record();
  };

  const slidesObserver = new MutationObserver(() => {
    if (destroyed || !options.watchSlides) {
      return;
    }
    reInit();
    emit("slidesChanged");
  });

  // A reading direction set around the carousel after it started flips the
  // row, so it measures again.
  const directionObserver = new MutationObserver(() => {
    const rtl =
      !layout.vertical && getComputedStyle(container).direction === "rtl";
    if (!destroyed && rtl !== layout.rtl) {
      reInit();
    }
  });

  const pointOf = (event: PointerEvent, cross = false) =>
    layout.vertical === cross ? event.clientX : event.clientY;

  /** A pointer's move as a move of the row: forward is negative x, or positive x right to left. */
  const along = (distance: number) =>
    layout.vertical || !layout.rtl ? -distance : distance;

  const onPointerMove = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.pointer) {
      return;
    }
    const point = pointOf(event);
    const moved = point - drag.start;
    if (!(drag.moved || startMoving(event, drag, moved))) {
      return;
    }
    if (Math.abs(moved) > options.dragThreshold) {
      preventClick = true;
    }
    location = giveWay(drag.from + along(moved));
    target = location;
    before = location;
    render(location);
    emit("scroll");
    drag.latest = { at: event.timeStamp, point };
    if (event.timeStamp - drag.since.at > SPEED_WINDOW) {
      drag.since = drag.latest;
    }
  };

  /** Whether a pressed pointer has started to drag the row. */
  const startMoving = (
    event: PointerEvent,
    current: NonNullable<typeof drag>,
    moved: number
  ) => {
    const cross = Math.abs(pointOf(event, true) - current.startCross);
    if (Math.abs(moved) < 1 && cross < 1) {
      return false;
    }
    // A touch that starts across the row scrolls the page instead.
    if (!current.mouse && cross > Math.abs(moved)) {
      onPointerUp(event);
      return false;
    }
    current.moved = true;
    if (current.mouse) {
      doc.getSelection()?.removeAllRanges();
    }
    return true;
  };

  /** Past either end the row gives way less and less. */
  const giveWay = (to: number) => {
    if (layout.loop || (to >= layout.min && to <= layout.max)) {
      return to;
    }
    const edge = to < layout.min ? layout.min : layout.max;
    const over = to - edge;
    return edge + (over * 60) / (60 + Math.abs(over));
  };

  const onSelectStart = (event: Event) => {
    if (drag?.moved) {
      event.preventDefault();
    }
  };

  const unlisten = () => {
    view.removeEventListener("pointermove", onPointerMove);
    view.removeEventListener("pointerup", onPointerUp);
    view.removeEventListener("pointercancel", onPointerUp);
    doc.removeEventListener("selectstart", onSelectStart);
  };

  /** Where a release at `speed` sends the row, and on which page it lands. */
  const landing = (speed: number, mouse: boolean) => {
    if (options.dragFree) {
      // A free drag stops where it glides to, on whichever page is nearest.
      const glide =
        location + speed * (mouse ? FREE_FLING.mouse : FREE_FLING.touch);
      const position = layout.loop
        ? glide
        : clamp(glide, layout.min, layout.max);
      return { page: nearest(position).page, position };
    }
    const fling = speed * (mouse ? FLING.mouse : FLING.touch);
    const entry = nearest(location + fling);
    if (Math.abs(fling) < 20 || options.skipSnaps) {
      return entry;
    }
    // A fling goes one page on in its direction, past where it was let go.
    const list = positions(location);
    const ahead =
      fling > 0
        ? list.find((item) => item.position > location + 0.5)
        : list.reverse().find((item) => item.position < location - 0.5);
    return ahead ?? entry;
  };

  function onPointerUp(event: PointerEvent) {
    if (!drag || event.pointerId !== drag.pointer) {
      return;
    }
    const { latest, mouse, since } = drag;
    drag = null;
    unlisten();
    emit("pointerUp");
    // A release is a flick when the pointer still moved in its last 170ms,
    // faster than 0.1px a millisecond.
    const elapsed = event.timeStamp - since.at;
    const rate = elapsed > 0 ? (latest.point - since.point) / elapsed : 0;
    const flick =
      event.timeStamp - latest.at <= SPEED_WINDOW && Math.abs(rate) > 0.1;
    const speed = flick ? along(rate) : 0;
    const { page, position } = landing(speed, mouse);
    // A free drag glides out more slowly; without motion it lands at once.
    duration = options.dragFree && options.duration ? 43 : options.duration;
    friction = FRICTION;
    velocity = speed * STEP * 0.5;
    select(page);
    moveTo(position, false);
  }

  const onPointerDown = (event: PointerEvent) => {
    if (drag) {
      return;
    }
    preventClick = false;
    if (
      !(options.watchDrag && options.active) ||
      (event.pointerType === "mouse" && event.button !== 0) ||
      DRAG_SKIP.has((event.target as Element).nodeName)
    ) {
      return;
    }
    stop();
    target = location;
    velocity = 0;
    const start = pointOf(event);
    drag = {
      from: location,
      latest: { at: event.timeStamp, point: start },
      mouse: event.pointerType === "mouse",
      moved: false,
      pointer: event.pointerId,
      since: { at: event.timeStamp, point: start },
      start,
      startCross: pointOf(event, true),
    };
    view.addEventListener("pointermove", onPointerMove);
    view.addEventListener("pointerup", onPointerUp);
    view.addEventListener("pointercancel", onPointerUp);
    doc.addEventListener("selectstart", onSelectStart);
    emit("pointerDown");
  };

  // A drag that ends on a link or a button inside a slide isn't a click.
  const onClick = (event: MouseEvent) => {
    if (preventClick) {
      preventClick = false;
      event.preventDefault();
      event.stopPropagation();
    }
  };

  const onDragStart = (event: DragEvent) => {
    if (options.watchDrag) {
      event.preventDefault();
    }
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Tab") {
      lastTab = event.timeStamp;
    }
  };

  // Tab into a slide out of view scrolls the clip itself; the row moves
  // there instead, and the clip stays put.
  const bringIn = (node: EventTarget | null) => {
    const slide = slides.findIndex(
      (item) => node instanceof Node && item.contains(node)
    );
    root.scrollLeft = 0;
    root.scrollTop = 0;
    if (slide !== -1 && options.watchFocus) {
      scrollTo(layout.pageOfSlide[slide] ?? 0, true);
    }
  };

  const onFocusIn = (event: FocusEvent) => {
    if (event.timeStamp - lastTab < 100) {
      bringIn(event.target);
    }
  };

  const onScroll = () => {
    if (root.scrollLeft || root.scrollTop) {
      bringIn(doc.activeElement);
    }
  };

  function reInit(
    nextOptions?: CarouselOptions,
    nextPlugins?: CarouselPlugin[]
  ) {
    if (destroyed) {
      return;
    }
    if (nextOptions) {
      options = resolveOptions(nextOptions);
    }
    const nextContainer = root.firstElementChild as HTMLElement;
    if (nextContainer !== container) {
      container.style.transform = "";
      slidesObserver.disconnect();
      container = nextContainer;
      slidesObserver.observe(container, { childList: true });
    }
    const nextSlides = Array.from(container.children) as HTMLElement[];
    if (
      nextSlides.length !== slides.length ||
      nextSlides.some((slide, slideIndex) => slide !== slides[slideIndex])
    ) {
      for (const slide of slides) {
        slide.style.transform = "";
      }
      shifts = [];
      slides = nextSlides;
    }
    place();
    observe();
    if (nextPlugins) {
      for (const plugin of plugins) {
        plugin.destroy?.();
      }
      plugins = nextPlugins;
      for (const plugin of plugins) {
        plugin.init(api);
      }
    }
    emit("reInit");
  }

  const destroy = () => {
    if (destroyed) {
      return;
    }
    stop();
    unlisten();
    drag = null;
    resizeObserver.disconnect();
    slidesObserver.disconnect();
    directionObserver.disconnect();
    root.removeEventListener("pointerdown", onPointerDown);
    root.removeEventListener("click", onClick, true);
    root.removeEventListener("dragstart", onDragStart);
    root.removeEventListener("focusin", onFocusIn);
    root.removeEventListener("scroll", onScroll);
    doc.removeEventListener("keydown", onKeyDown, true);
    for (const plugin of plugins) {
      plugin.destroy?.();
    }
    plugins = [];
    container.style.transform = "";
    for (const slide of slides) {
      slide.style.transform = "";
    }
    root.style.touchAction = touchAction;
    emit("destroy");
    destroyed = true;
    handlers.clear();
  };

  const inView = () => {
    const box = root.getBoundingClientRect();
    return slides.map((slide) => {
      const rect = slide.getBoundingClientRect();
      return layout.vertical
        ? rect.bottom > box.top && rect.top < box.bottom
        : rect.right > box.left && rect.left < box.right;
    });
  };

  const span = () => layout.max - layout.min;

  const api: CarouselInstance = {
    canScrollNext: () =>
      layout.loop ? layout.snaps.length > 1 : index < layout.snaps.length - 1,
    canScrollPrev: () => (layout.loop ? layout.snaps.length > 1 : index > 0),
    clickAllowed: () => !(preventClick || drag?.moved),
    containerNode: () => container,
    destroy,
    emit,
    off: (event, handler) => {
      handlers.get(event)?.delete(handler);
      return api;
    },
    on: (event, handler) => {
      const set = handlers.get(event) ?? new Set();
      set.add(handler);
      handlers.set(event, set);
      return api;
    },
    plugins: () =>
      Object.fromEntries(plugins.map((plugin) => [plugin.name, plugin])),
    previousScrollSnap: () => previous,
    reInit,
    rootNode: () => root,
    scrollNext: (jump) => scrollTo(index + 1, jump, 1),
    scrollPrev: (jump) => scrollTo(index - 1, jump, -1),
    scrollProgress: () => {
      if (layout.loop) {
        return (
          mod(location - layout.snaps[0], layout.loopSize) / layout.loopSize
        );
      }
      return span() ? (location - layout.min) / span() : 0;
    },
    scrollSnapList: () =>
      layout.snaps.map((snap) => {
        if (layout.loop) {
          return mod(snap - layout.snaps[0], layout.loopSize) / layout.loopSize;
        }
        return span() ? (snap - layout.min) / span() : 0;
      }),
    scrollTo: (page, jump) => scrollTo(page, jump),
    selectedScrollSnap: () => index,
    slideNodes: () => slides,
    slidesInView: () =>
      inView().flatMap((visible, slide) => (visible ? [slide] : [])),
    slidesNotInView: () =>
      inView().flatMap((visible, slide) => (visible ? [] : [slide])),
  };

  index = options.startIndex;
  place();
  previous = index;
  observe();
  slidesObserver.observe(container, { childList: true });
  directionObserver.observe(doc.documentElement, {
    attributeFilter: ["dir"],
    attributes: true,
    subtree: true,
  });
  root.addEventListener("pointerdown", onPointerDown);
  root.addEventListener("click", onClick, true);
  root.addEventListener("dragstart", onDragStart);
  root.addEventListener("focusin", onFocusIn);
  root.addEventListener("scroll", onScroll);
  doc.addEventListener("keydown", onKeyDown, true);
  plugins = initialPlugins;
  for (const plugin of plugins) {
    plugin.init(api);
  }
  emit("init");
  return api;
};

/** Options compared by value, so `opts={{ … }}` written inline keeps the carousel as it is. */
const optionsKey = (options: CarouselOptions | undefined) =>
  JSON.stringify(options ?? {}, (_key, value) =>
    typeof value === "function" ? String(value) : value
  );

/** Plugins compared by name and options, as Embla does, not by identity. */
const pluginsKey = (plugins: CarouselPlugin[]) =>
  JSON.stringify(
    plugins.map((plugin) => [plugin.name, plugin.options ?? null]),
    (_key, value) => (typeof value === "function" ? String(value) : value)
  );

/** The carousel's engine on a clip element: a ref for it, and its API once it has measured. */
const useCarouselEngine = (
  options: CarouselOptions,
  plugins: CarouselPlugin[] = []
) => {
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const [api, setEngine] = useState<CarouselInstance>();
  const latest = useRef({ options, plugins });
  latest.current = { options, plugins };
  const applied = useRef({
    key: optionsKey(options),
    plugins: pluginsKey(plugins),
  });
  const key = optionsKey(options);

  useEffect(() => {
    if (!root) {
      setEngine(undefined);
      return;
    }
    const engine = createCarousel(
      root,
      latest.current.options,
      latest.current.plugins
    );
    applied.current = {
      key: optionsKey(latest.current.options),
      plugins: pluginsKey(latest.current.plugins),
    };
    setEngine(engine);
    return () => engine.destroy();
  }, [root]);

  useEffect(() => {
    if (!api) {
      return;
    }
    const next = latest.current.plugins;
    const nextPlugins = pluginsKey(next);
    const samePlugins = nextPlugins === applied.current.plugins;
    if (key === applied.current.key && samePlugins) {
      return;
    }
    api.reInit(
      key === applied.current.key ? undefined : latest.current.options,
      samePlugins ? undefined : next
    );
    applied.current = { key, plugins: nextPlugins };
  });

  return [setRoot, api] as const;
};

interface AutoplayOptions {
  /**
   * Milliseconds between slides.
   * @default 4000
   */
  delay?: number;
  /**
   * Jumps to the next slide instead of scrolling there.
   * @default false
   */
  jump?: boolean;
  /**
   * Starts playing as soon as the carousel is ready.
   * @default true
   */
  playOnInit?: boolean;
  /**
   * Stops when keyboard focus moves into the slides.
   * @default true
   */
  stopOnFocusIn?: boolean;
  /**
   * Stops for good once someone drags the slides; when false, a drag
   * pauses it until the pointer lifts.
   * @default true
   */
  stopOnInteraction?: boolean;
  /**
   * Stops on the last page instead of going back to the first.
   * @default false
   */
  stopOnLastSnap?: boolean;
  /**
   * Stops while the pointer is over the slides.
   * @default false
   */
  stopOnMouseEnter?: boolean;
}

interface CarouselAutoplay extends CarouselPlugin {
  isPlaying: () => boolean;
  /** Starts it, or restarts its timer when it plays. */
  play: (jump?: boolean) => void;
  /** Restarts the timer when it plays. */
  reset: () => void;
  stop: () => void;
  /** Milliseconds until the next slide, or null when no timer runs. */
  timeUntilNext: () => number | null;
}

/**
 * A plugin that moves to the next slide every `delay` milliseconds, back to
 * the first after the last, as `embla-carousel-autoplay` does. It pauses
 * while the tab is hidden, and emits `autoplay:play` and `autoplay:stop`.
 */
const Autoplay = (autoplayOptions: AutoplayOptions = {}): CarouselAutoplay => {
  const settings = {
    delay: 4000,
    jump: false,
    playOnInit: true,
    stopOnFocusIn: true,
    stopOnInteraction: true,
    stopOnLastSnap: false,
    stopOnMouseEnter: false,
    ...autoplayOptions,
  };
  let carousel: CarouselInstance | undefined;
  let playing = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let due = 0;
  let stepping = false;
  let cleanups: (() => void)[] = [];

  const clearTimer = () => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
      carousel?.emit("autoplay:timerstopped");
    }
  };

  const setTimer = () => {
    clearTimer();
    if (!(playing && carousel) || carousel.rootNode().ownerDocument.hidden) {
      return;
    }
    due = Date.now() + settings.delay;
    timer = setTimeout(next, settings.delay);
    carousel.emit("autoplay:timerset");
  };

  const stop = () => {
    clearTimer();
    if (playing) {
      playing = false;
      carousel?.emit("autoplay:stop");
    }
  };

  function next() {
    timer = undefined;
    if (!carousel) {
      return;
    }
    const last =
      carousel.selectedScrollSnap() + 1 ===
      carousel.scrollSnapList().length - 1;
    stepping = true;
    if (carousel.canScrollNext()) {
      carousel.scrollNext(settings.jump);
    } else {
      carousel.scrollTo(0, settings.jump);
    }
    stepping = false;
    carousel.emit("autoplay:select");
    if (settings.stopOnLastSnap && last) {
      stop();
    } else {
      setTimer();
    }
  }

  const play = (jump?: boolean) => {
    if (jump !== undefined) {
      settings.jump = jump;
    }
    if (!playing) {
      playing = true;
      carousel?.emit("autoplay:play");
    }
    setTimer();
  };

  return {
    destroy: () => {
      clearTimer();
      for (const cleanup of cleanups) {
        cleanup();
      }
      cleanups = [];
      playing = false;
      carousel = undefined;
    },
    init: (instance) => {
      carousel = instance;
      const root = instance.rootNode();
      const doc = root.ownerDocument;
      const listen = (
        target: EventTarget,
        type: string,
        handler: () => void
      ) => {
        target.addEventListener(type, handler);
        cleanups.push(() => target.removeEventListener(type, handler));
      };
      const on = (event: CarouselEvent, handler: () => void) => {
        instance.on(event, handler);
        cleanups.push(() => instance.off(event, handler));
      };
      on("pointerDown", () =>
        settings.stopOnInteraction ? stop() : clearTimer()
      );
      on("pointerUp", () => {
        if (playing) {
          setTimer();
        }
      });
      // Paging by hand starts the wait for the next slide again.
      on("select", () => {
        if (playing && !stepping) {
          setTimer();
        }
      });
      if (settings.stopOnFocusIn) {
        listen(root, "focusin", stop);
        if (!settings.stopOnInteraction) {
          listen(root, "focusout", () => play());
        }
      }
      if (settings.stopOnMouseEnter) {
        listen(root, "mouseenter", stop);
        if (!settings.stopOnInteraction) {
          listen(root, "mouseleave", () => play());
        }
      }
      listen(doc, "visibilitychange", () => {
        if (doc.hidden) {
          clearTimer();
        } else if (playing) {
          setTimer();
        }
      });
      if (settings.playOnInit) {
        play();
      }
    },
    isPlaying: () => playing,
    name: "autoplay",
    options: autoplayOptions,
    play,
    reset: () => {
      if (playing) {
        setTimer();
      }
    },
    stop,
    timeUntilNext: () =>
      timer === undefined ? null : Math.max(0, due - Date.now()),
  };
};

interface CarouselProps {
  /** Options such as `loop`, `align` or `slidesToScroll`, by Embla's names. */
  opts?: CarouselOptions;
  orientation?: "horizontal" | "vertical";
  /** Plugins, such as `Autoplay`. */
  plugins?: CarouselPlugin[];
  /**
   * Called with the carousel's API once it has measured its slides, to
   * control the carousel from outside.
   */
  setApi?: (api: CarouselApi) => void;
}

type CarouselContextProps = {
  carouselRef: (node: HTMLDivElement | null) => void;
  api: CarouselApi;
  scrollPrev: () => void;
  scrollNext: () => void;
  canScrollPrev: boolean;
  canScrollNext: boolean;
} & CarouselProps;

const CarouselContext = createContext<CarouselContextProps | null>(null);

function useCarousel() {
  const context = useContext(CarouselContext);

  if (!context) {
    throw new Error("useCarousel must be used within a <Carousel />");
  }

  return context;
}

// Text fields, range inputs and selects inside a slide keep their own arrow keys.
const isFieldTarget = (target: EventTarget) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "SELECT" ||
    target.tagName === "TEXTAREA");

function Carousel({
  orientation = "horizontal",
  opts,
  setApi,
  plugins,
  className,
  children,
  onKeyDown,
  ...props
}: React.ComponentProps<"div"> & CarouselProps) {
  const [carouselRef, api] = useCarouselEngine(
    {
      ...opts,
      axis: orientation === "horizontal" ? "x" : "y",
    },
    plugins
  );
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const onSelect = useCallback((carouselApi: CarouselApi) => {
    if (!carouselApi) {
      return;
    }
    setCanScrollPrev(carouselApi.canScrollPrev());
    setCanScrollNext(carouselApi.canScrollNext());
  }, []);

  const scrollPrev = useCallback(() => {
    api?.scrollPrev();
  }, [api]);

  const scrollNext = useCallback(() => {
    api?.scrollNext();
  }, [api]);

  // The keys follow the track: up and down when it is vertical, and mirrored
  // when it runs right to left.
  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      // A widget inside a slide that handled the key (a slider, a menu) wins.
      if (event.defaultPrevented || isFieldTarget(event.target)) {
        return;
      }
      const isRtl = getComputedStyle(event.currentTarget).direction === "rtl";
      let prevKey = isRtl ? "ArrowRight" : "ArrowLeft";
      let nextKey = isRtl ? "ArrowLeft" : "ArrowRight";
      if (orientation === "vertical") {
        prevKey = "ArrowUp";
        nextKey = "ArrowDown";
      }
      if (event.key === prevKey) {
        event.preventDefault();
        scrollPrev();
      } else if (event.key === nextKey) {
        event.preventDefault();
        scrollNext();
      }
    },
    [onKeyDown, orientation, scrollPrev, scrollNext]
  );

  useEffect(() => {
    if (!(api && setApi)) {
      return;
    }
    setApi(api);
  }, [api, setApi]);

  useEffect(() => {
    if (!api) {
      return;
    }
    onSelect(api);
    api.on("reInit", onSelect);
    api.on("select", onSelect);

    return () => {
      api.off("reInit", onSelect);
      api.off("select", onSelect);
    };
  }, [api, onSelect]);

  return (
    <CarouselContext.Provider
      value={{
        api,
        canScrollNext,
        canScrollPrev,
        carouselRef,
        opts,
        orientation:
          orientation || (opts?.axis === "y" ? "vertical" : "horizontal"),
        scrollNext,
        scrollPrev,
      }}
    >
      {/* biome-ignore lint/a11y/noNoninteractiveElementInteractions: the arrow keys move the slides while focus is anywhere inside. */}
      <section
        aria-label="Carousel"
        aria-roledescription="carousel"
        className={cn("relative", className)}
        data-slot="carousel"
        onKeyDown={handleKeyDown}
        {...props}
      >
        {children}
      </section>
    </CarouselContext.Provider>
  );
}

function CarouselContent({ className, ...props }: React.ComponentProps<"div">) {
  const { carouselRef, orientation } = useCarousel();

  return (
    <div
      className="overflow-hidden"
      data-slot="carousel-content"
      ref={carouselRef}
    >
      <div
        className={cn(
          "flex",
          orientation === "horizontal" ? "-ms-4" : "-mt-4 flex-col",
          className
        )}
        {...props}
      />
    </div>
  );
}

function CarouselItem({
  className,
  ref,
  ...props
}: React.ComponentProps<"div">) {
  const { api, orientation } = useCarousel();
  const itemRef = useRef<HTMLDivElement | null>(null);
  const [position, setPosition] = useState<string>();

  // Each slide is named by its place in the track, such as "2 of 5", which
  // the carousel knows once it has measured the slides and again after a
  // change.
  useEffect(() => {
    if (!api) {
      return;
    }
    const updatePosition = () => {
      const slides = api.slideNodes();
      const index = itemRef.current ? slides.indexOf(itemRef.current) : -1;
      setPosition(
        index === -1 ? undefined : `${index + 1} of ${slides.length}`
      );
    };
    updatePosition();
    api.on("reInit", updatePosition);

    return () => {
      api.off("reInit", updatePosition);
    };
  }, [api]);

  const setRef = (node: HTMLDivElement | null) => {
    itemRef.current = node;
    if (typeof ref === "function") {
      ref(node);
    } else if (ref) {
      ref.current = node;
    }
  };

  return (
    // biome-ignore lint/a11y/useSemanticElements: a slide is a group in the WAI-ARIA carousel pattern; a <fieldset> would add form semantics.
    <div
      aria-label={position}
      aria-roledescription="slide"
      className={cn(
        "min-w-0 shrink-0 grow-0 basis-full",
        orientation === "horizontal" ? "ps-4" : "pt-4",
        className
      )}
      data-slot="carousel-item"
      ref={setRef}
      role="group"
      {...props}
    />
  );
}

function CarouselPrevious({
  className,
  variant = "outline",
  size = "icon-sm",
  ...props
}: React.ComponentProps<typeof Button>) {
  const { orientation, scrollPrev, canScrollPrev } = useCarousel();

  return (
    <Button
      className={cn(
        "rounded-full absolute touch-manipulation",
        orientation === "horizontal"
          ? "inset-y-0 -start-12 my-auto"
          : "-top-12 left-1/2 -translate-x-1/2 rotate-90",
        className
      )}
      data-slot="carousel-previous"
      disabled={!canScrollPrev}
      onClick={scrollPrev}
      size={size}
      variant={variant}
      {...props}
    >
      <ChevronLeftIcon
        aria-hidden="true"
        // A vertical carousel turns the button instead: up and down don't flip.
        className={cn(
          "",
          orientation === "horizontal" && "rtl:rotate-180"
        )}
      />
      <span className="sr-only">Previous slide</span>
    </Button>
  );
}

function CarouselNext({
  className,
  variant = "outline",
  size = "icon-sm",
  ...props
}: React.ComponentProps<typeof Button>) {
  const { orientation, scrollNext, canScrollNext } = useCarousel();

  return (
    <Button
      className={cn(
        "rounded-full absolute touch-manipulation",
        orientation === "horizontal"
          ? "inset-y-0 -end-12 my-auto"
          : "-bottom-12 left-1/2 -translate-x-1/2 rotate-90",
        className
      )}
      data-slot="carousel-next"
      disabled={!canScrollNext}
      onClick={scrollNext}
      size={size}
      variant={variant}
      {...props}
    >
      <ChevronRightIcon
        aria-hidden="true"
        className={cn(
          "",
          orientation === "horizontal" && "rtl:rotate-180"
        )}
      />
      <span className="sr-only">Next slide</span>
    </Button>
  );
}

export {
  Autoplay,
  type AutoplayOptions,
  Carousel,
  type CarouselApi,
  type CarouselAutoplay,
  CarouselContent,
  type CarouselEvent,
  type CarouselInstance,
  CarouselItem,
  CarouselNext,
  type CarouselOptions,
  type CarouselPlugin,
  CarouselPrevious,
  useCarousel,
};
