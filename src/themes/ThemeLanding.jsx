import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { decks } from "../data/decks.js";
import GoogleIcon from "../components/GoogleIcon.jsx";

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const transitionTime = (theme) =>
  reducedMotion() ? 0 : theme === "shape" ? 700 : 1100;

export default function ThemeLanding({
  theme,
  expanded,
  onExpand,
  onCollapse,
  onNavigate,
}) {
  const { t, i18n } = useTranslation();
  const root = useRef(null);
  const trigger = useRef(null);
  const list = useRef(null);
  const previous = useRef(expanded);
  const [introEntrance, setIntroEntrance] = useState(() => !expanded);
  const gestureLock = useRef(0);

  useLayoutEffect(() => {
    if (!["photo", "illustration", "scenery", "cutout"].includes(theme)) return;
    const intro = trigger.current;
    if (!intro) return;
    let frame;
    let lastHeight = -1;
    const updateHeight = () => {
      const height = intro.getBoundingClientRect().height;
      if (Math.abs(height - lastHeight) < 0.5) return;
      lastHeight = height;
      intro.style.setProperty("--intro-height", `${height}px`);
    };
    updateHeight();
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updateHeight);
    });
    observer.observe(intro, { box: "border-box" });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      intro.style.removeProperty("--intro-height");
    };
  }, [theme]);

  useLayoutEffect(() => {
    if (previous.current === expanded) return;
    setIntroEntrance(false);
    previous.current = expanded;
    const duration = transitionTime(theme);
    gestureLock.current = performance.now() + duration;
    const keepTop = () => {
      if (window.scrollY !== 0)
        window.scrollTo({ top: 0, behavior: "instant" });
    };
    keepTop();
    // Touch momentum and layout changes can scroll Safari after navigation.
    window.addEventListener("scroll", keepTop, { passive: true });
    const timer = window.setTimeout(() => {
      keepTop();
      window.removeEventListener("scroll", keepTop);
    }, duration);
    if (expanded && document.activeElement === trigger.current)
      list.current.focus({ preventScroll: true });
    if (!expanded && list.current.contains(document.activeElement))
      trigger.current.focus({ preventScroll: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", keepTop);
    };
  }, [expanded, theme]);

  useEffect(() => {
    let distance = 0,
      last = 0,
      direction = 0,
      touch = null;
    const ignored = (event) =>
      event.target.closest(
        "input, select, textarea, [role='dialog'], [data-no-gesture]",
      );
    const move = (forward) => {
      if (performance.now() < gestureLock.current || forward === expanded)
        return;
      gestureLock.current = performance.now() + transitionTime(theme);
      forward ? onExpand() : onCollapse();
    };
    const wheel = (event) => {
      if (
        ignored(event) ||
        event.ctrlKey ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
      )
        return;
      if (performance.now() < gestureLock.current) {
        event.preventDefault();
        return;
      }
      const forward = event.deltaY > 0;
      if (expanded ? forward || window.scrollY > 2 : !forward) return;
      event.preventDefault();
      const now = performance.now();
      if (now - last > 250 || direction !== Math.sign(event.deltaY))
        distance = 0;
      direction = Math.sign(event.deltaY);
      last = now;
      distance +=
        Math.abs(event.deltaY) *
        (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
      if (distance > 70) {
        distance = 0;
        move(forward);
      }
    };
    const start = (event) => {
      touch =
        !ignored(event) && event.touches.length === 1
          ? {
              x: event.touches[0].clientX,
              y: event.touches[0].clientY,
              top: window.scrollY <= 2,
            }
          : null;
    };
    const end = (event) => {
      const point = event.changedTouches[0];
      if (touch && point) {
        const dy = touch.y - point.clientY;
        if (
          Math.abs(dy) > 45 &&
          Math.abs(dy) > Math.abs(touch.x - point.clientX) &&
          (dy > 0 || (touch.top && window.scrollY <= 2))
        )
          move(dy > 0);
      }
      touch = null;
    };
    const touchmove = (event) => {
      if (ignored(event) || event.touches.length !== 1) return;
      if (performance.now() < gestureLock.current) {
        event.preventDefault();
        return;
      }
      if (!touch || expanded) return;
      const point = event.touches[0];
      const dy = touch.y - point.clientY;
      if (Math.abs(dy) <= Math.abs(touch.x - point.clientX)) return;
      event.preventDefault();
      if (dy > 45) move(true);
    };
    const cancel = () => {
      touch = null;
    };
    const node = root.current;
    const controller = new AbortController();
    for (const [type, handler] of Object.entries({
      wheel,
      touchstart: start,
      touchmove,
      touchend: end,
      touchcancel: cancel,
    })) {
      node.addEventListener(type, handler, {
        passive: type !== "wheel" && type !== "touchmove",
        signal: controller.signal,
      });
    }
    return () => controller.abort();
  }, [expanded, onExpand, onCollapse, theme]);

  const copy = (
    <div className="copy" lang={i18n.resolvedLanguage}>
      {theme === "shape" && <p className="event">MOCA</p>}
      {/* <h1>Cards for Every Moment</h1> */}
      <h1>{t("landing.title")}</h1>
      {/* <p className="subtitle">From your own interests to the stories we share.<br />Bring something new to your everyday.</p> */}
      <p className="subtitle">
        {t("landing.subtitleLine1")}
        <br />
        {t("landing.subtitleLine2")}
      </p>
    </div>
  );
  const hideCards = theme !== "shape" && !expanded;
  const cards = (
    <ul
      ref={list}
      className="list"
      id="theme-cards"
      tabIndex={-1}
      inert={hideCards}
      aria-hidden={hideCards}
    >
      {decks.map((deck) => {
        const target = deck.id === "liar" ? "liar-setup" : deck.id;
        return (
          <li className="card" key={deck.id}>
            <a
              className="deck-link"
              href={`?screen=${target}`}
              aria-label={t("landing.openDeck", { title: t(`decks.${deck.id}.title`) })}
              onClick={(event) => {
                if (
                  event.button !== 0 ||
                  event.metaKey ||
                  event.ctrlKey ||
                  event.shiftKey ||
                  event.altKey
                )
                  return;
                event.preventDefault();
                onNavigate(target);
              }}
            >
              <span className="icon" aria-hidden="true">
                <GoogleIcon name={deck.icon} />
              </span>
              <div className="deck-copy">
                <h2>{t(`decks.${deck.id}.title`)}</h2>
                <p>{t(`decks.${deck.id}.copy`)}</p>
              </div>
            </a>
          </li>
        );
      })}
    </ul>
  );
  return (
    <section
      ref={root}
      data-theme={theme}
      className={`theme-landing ${expanded ? "is-expanded" : ""} ${introEntrance ? "is-entering" : ""}`}
    >
      <div className="visual">
        <div
          className={`poster ${expanded ? "is-expanded has-entered" : ""}`}
        >
          <header
            className="intro"
            role={expanded ? undefined : "button"}
            tabIndex={expanded ? undefined : 0}
            ref={trigger}
            aria-label={expanded ? undefined : t("landing.expandCards")}
            aria-expanded={expanded}
            aria-controls="theme-cards"
            onClick={() => !expanded && onExpand()}
            onKeyDown={(event) => {
              if (
                !expanded &&
                (event.key === "Enter" || event.key === " ")
              ) {
                event.preventDefault();
                onExpand();
              }
            }}
          >
            {theme === "shape" ? (
              <div className="shapes" aria-hidden="true">
                {[0, 1, 2, 3].map((i) => (
                  <div className="shape" key={i} />
                ))}
              </div>
            ) : (
              <div className="logo" aria-label="MOCA">
                MOCA
              </div>
            )}
            {copy}
          </header>
          {cards}
        </div>
      </div>
      {expanded && (
        <footer className="landing-copyright">
          COPYRIGHT MOCA © 2026. ALL RIGHTS RESERVED.
        </footer>
      )}
    </section>
  );
}
