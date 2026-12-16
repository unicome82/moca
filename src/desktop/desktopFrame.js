// On a desktop browser, show the app at phone size: the page becomes a dark
// backdrop and the app itself runs in a rounded, phone-sized iframe. The app
// keeps its own window (scroll, viewport width, sticky header) exactly as on
// a phone, so nothing inside it needs to know about the desktop.

const FRAME_WIDTH = 390;
const FRAME_HEIGHT = 844;

const isTopLevel = () => {
  try {
    return window.self === window.top;
  } catch {
    return false;
  }
};

// The app running inside the desktop frame (same origin).
export const isInDesktopFrame = () => {
  if (isTopLevel()) return false;
  try {
    return Boolean(window.parent.document.querySelector(".desktop-frame"));
  } catch {
    return false;
  }
};

export const shouldUseDesktopFrame = () =>
  isTopLevel() &&
  window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 600px)").matches &&
  !window.matchMedia("(display-mode: standalone)").matches;

// Keep the address bar in step with the screen shown in the frame.
export const mirrorUrlToParent = () => {
  if (!isInDesktopFrame()) return;
  const { pathname, search, hash } = window.location;
  window.parent.history.replaceState({}, "", `${pathname}${search}${hash}`);
};

export function mountDesktopFrame() {
  const style = document.createElement("style");
  style.textContent = `
    html, body { margin: 0; height: 100%; background: #0b0b0c; overflow: hidden; }
    #root { display: none; }
    .desktop-frame {
      position: fixed; inset: 0;
      display: flex; align-items: center; justify-content: center;
      padding: 24px;
      background: radial-gradient(ellipse at center, rgba(255,255,255,0.06), rgba(0,0,0,0) 60%), #0b0b0c;
    }
    .desktop-frame iframe {
      display: block;
      width: ${FRAME_WIDTH}px;
      height: min(${FRAME_HEIGHT}px, calc(100vh - 48px));
      border: 0;
      border-radius: 44px;
      background: #f8f7f3;
      box-shadow: 0 0 0 1px rgba(255,255,255,0.08), 0 30px 80px rgba(0,0,0,0.6);
    }
  `;
  document.head.appendChild(style);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", "#0b0b0c");

  const wrap = document.createElement("div");
  wrap.className = "desktop-frame";
  const frame = document.createElement("iframe");
  frame.title = document.title;
  frame.src = window.location.href;
  wrap.appendChild(frame);
  document.body.appendChild(wrap);
}
