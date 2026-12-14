(() => {
  // Prevent duplicate injections
  if (window.__velvetScrollInjected) return;
  window.__velvetScrollInjected = true;

  let isScrolling = false;
  let speed = 1.5; // Pixels per frame (approx 90px/sec at 60Hz)
  let direction = 1; // 1 = down, -1 = up
  let animationFrameId = null;
  let lastTimestamp = null;
  let subPixelAccumulator = 0;
  let uiVisible = false;

  // 1. Find the true scrollable element (handles SPAs like Twitter, Notion, etc.)
  function getScrollTarget() {
    const docEl = document.scrollingElement || document.documentElement;
    if (docEl.scrollHeight > docEl.clientHeight + 10) {
      return window;
    }

    // Search for the largest scrollable inner container
    let bestElement = window;
    let maxArea = 0;

    const allElements = document.querySelectorAll("div, main, section, article");
    for (const el of allElements) {
      const style = window.getComputedStyle(el);
      const overflowY = style.overflowY;
      if (
        (overflowY === "auto" || overflowY === "scroll") &&
        el.scrollHeight > el.clientHeight + 20
      ) {
        const rect = el.getBoundingClientRect();
        const area = rect.width * rect.height;
        if (area > maxArea) {
          maxArea = area;
          bestElement = el;
        }
      }
    }
    return bestElement;
  }

  // 2. High-precision 60/120fps scrolling loop
  function scrollStep(timestamp) {
    if (!isScrolling) return;

    if (!lastTimestamp) lastTimestamp = timestamp;
    const deltaTime = timestamp - lastTimestamp;
    lastTimestamp = timestamp;

    // Normalize speed across 60Hz, 120Hz, and 144Hz monitors
    const frameMultiplier = deltaTime / 16.666;
    subPixelAccumulator += speed * direction * frameMultiplier;

    // Only apply integer pixel changes to prevent browser jitter
    const pixelsToScroll = Math.trunc(subPixelAccumulator);
    if (pixelsToScroll !== 0) {
      subPixelAccumulator -= pixelsToScroll;
      const target = getScrollTarget();

      if (target === window) {
        window.scrollBy({ top: pixelsToScroll, behavior: "instant" });
      } else {
        target.scrollTop += pixelsToScroll;
      }
    }

    animationFrameId = requestAnimationFrame(scrollStep);
  }

  function startScrolling() {
    if (isScrolling) return;
    isScrolling = true;
    lastTimestamp = null;
    updateUIState();
    animationFrameId = requestAnimationFrame(scrollStep);
  }

  function stopScrolling() {
    isScrolling = false;
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
    updateUIState();
  }

  function toggleScrolling() {
    isScrolling ? stopScrolling() : startScrolling();
  }

  // 3. Build Isolated Shadow DOM UI
  const host = document.createElement("div");
  host.id = "velvet-scroll-host";
  document.body.appendChild(host);
  const shadow = host.attachShadow({ mode: "closed" });

  shadow.innerHTML = `
    <style>
      :host {
        all: initial;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      .widget {
        position: fixed;
        bottom: 24px;
        right: 24px;
        z-index: 2147483647;
        background: rgba(20, 22, 28, 0.85);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-radius: 16px;
        padding: 12px 16px;
        color: #fff;
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.4);
        display: none;
        flex-direction: column;
        gap: 10px;
        width: 230px;
        user-select: none;
        transition: opacity 0.2s ease, transform 0.2s ease;
      }
      .widget.visible {
        display: flex;
      }
      .header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        cursor: grab;
        font-size: 12px;
        font-weight: 600;
        letter-spacing: 0.4px;
        color: #a1a1aa;
      }
      .header:active {
        cursor: grabbing;
      }
      .close-btn {
        background: none;
        border: none;
        color: #a1a1aa;
        font-size: 16px;
        cursor: pointer;
        padding: 0 4px;
        line-height: 1;
      }
      .close-btn:hover {
        color: #fff;
      }
      .controls {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      button.action-btn {
        flex: 1;
        background: #3b82f6;
        color: white;
        border: none;
        border-radius: 10px;
        padding: 8px 12px;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        transition: background 0.15s ease;
      }
      button.action-btn:hover {
        background: #2563eb;
      }
      button.action-btn.active {
        background: #ef4444;
      }
      button.action-btn.active:hover {
        background: #dc2626;
      }
      button.dir-btn {
        background: rgba(255, 255, 255, 0.1);
        color: white;
        border: none;
        border-radius: 10px;
        padding: 8px 10px;
        font-size: 13px;
        cursor: pointer;
        transition: background 0.15s ease;
      }
      button.dir-btn:hover {
        background: rgba(255, 255, 255, 0.2);
      }
      .slider-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        font-size: 12px;
        color: #d4d4d8;
      }
      input[type="range"] {
        flex: 1;
        accent-color: #3b82f6;
        cursor: pointer;
      }
      .hint {
        font-size: 10px;
        color: #71717a;
        text-align: center;
      }
    </style>

    <div class="widget" id="widget">
      <div class="header" id="dragHandle">
        <span>VELVET SCROLL</span>
        <button class="close-btn" id="closeBtn" title="Hide">×</button>
      </div>
      <div class="controls">
        <button class="action-btn" id="toggleBtn">▶ Start</button>
        <button class="dir-btn" id="dirBtn" title="Toggle Direction">⬇</button>
      </div>
      <div class="slider-row">
        <span>Speed</span>
        <input type="range" id="speedSlider" min="0.2" max="15" step="0.2" value="1.5" />
        <span id="speedVal">1.5x</span>
      </div>
      <div class="hint">Shortcut: Alt + S to Start/Stop</div>
    </div>
  `;

  // UI Element References
  const widget = shadow.getElementById("widget");
  const toggleBtn = shadow.getElementById("toggleBtn");
  const dirBtn = shadow.getElementById("dirBtn");
  const speedSlider = shadow.getElementById("speedSlider");
  const speedVal = shadow.getElementById("speedVal");
  const closeBtn = shadow.getElementById("closeBtn");
  const dragHandle = shadow.getElementById("dragHandle");

  function updateUIState() {
    if (isScrolling) {
      toggleBtn.textContent = "⏸ Pause";
      toggleBtn.classList.add("active");
    } else {
      toggleBtn.textContent = "▶ Start";
      toggleBtn.classList.remove("active");
    }
    dirBtn.textContent = direction === 1 ? "⬇" : "⬆";
  }

  // Event Listeners
  toggleBtn.addEventListener("click", toggleScrolling);

  dirBtn.addEventListener("click", () => {
    direction *= -1;
    updateUIState();
  });

  speedSlider.addEventListener("input", (e) => {
    speed = parseFloat(e.target.value);
    speedVal.textContent = `${speed.toFixed(1)}x`;
  });

  closeBtn.addEventListener("click", () => {
    stopScrolling();
    uiVisible = false;
    widget.classList.remove("visible");
  });

  // Pause automatically if user manually scrolls with mouse wheel
  window.addEventListener(
    "wheel",
    () => {
      if (isScrolling) stopScrolling();
    },
    { passive: true }
  );

  // Keyboard shortcut: Alt + S to toggle scrolling, Alt + A to toggle UI
  window.addEventListener("keydown", (e) => {
    if (e.altKey && e.code === "KeyS") {
      e.preventDefault();
      if (!uiVisible) {
        uiVisible = true;
        widget.classList.add("visible");
      }
      toggleScrolling();
    } else if (e.altKey && e.code === "KeyA") {
      e.preventDefault();
      uiVisible = !uiVisible;
      widget.classList.toggle("visible", uiVisible);
    }
  });

  // Make Widget Draggable
  let isDragging = false;
  let offsetX = 0;
  let offsetY = 0;

  dragHandle.addEventListener("mousedown", (e) => {
    isDragging = true;
    const rect = widget.getBoundingClientRect();
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;
  });

  window.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    widget.style.left = `${e.clientX - offsetX}px`;
    widget.style.top = `${e.clientY - offsetY}px`;
    widget.style.right = "auto";
    widget.style.bottom = "auto";
  });

  window.addEventListener("mouseup", () => {
    isDragging = false;
  });

  // Listen for Extension Icon Click
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.action === "TOGGLE_UI") {
      uiVisible = !uiVisible;
      widget.classList.toggle("visible", uiVisible);
    }
  });
})();
