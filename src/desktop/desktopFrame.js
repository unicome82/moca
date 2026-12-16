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
    html, body { margin: 0; height: 100%; background: var(--app-surface, #f8f7f3); overflow: hidden; }
    #root { display: none; }
    .desktop-frame {
      position: fixed; inset: 0;
      display: flex; align-items: center; justify-content: center;
      padding: 24px;
      background: rgba(0, 0, 0, 0.4);
    }
    .desktop-frame iframe {
      display: block;
      width: ${FRAME_WIDTH}px;
      height: min(${FRAME_HEIGHT}px, calc(100vh - 48px));
      border: 0;
      border-radius: 22px;
      background: #f8f7f3;
      box-shadow: 0 0 0 1px rgba(255,255,255,0.08), 0 30px 80px rgba(0,0,0,0.1);
    }
  `;
  document.head.appendChild(style);

  const wrap = document.createElement("div");
  wrap.className = "desktop-frame";
  const frame = document.createElement("iframe");
  frame.title = document.title;
  frame.src = window.location.href;
  wrap.appendChild(frame);
  document.body.appendChild(wrap);

  // Behind the 40% black overlay, show the app's own page color.
  frame.addEventListener("load", () => {
    const root = frame.contentDocument?.documentElement;
    if (!root) return;
    const sync = () => {
      const color = root.style.backgroundColor;
      if (color) document.documentElement.style.setProperty("--app-surface", color);
    };
    sync();
    new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["style"] });
  });
}
