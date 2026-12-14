# VelvetScroll 🖱️✨

A lightweight, ultra-smooth auto-scrolling browser extension built with Manifest V3. Designed with a floating glassmorphic UI, sub-pixel rendering, and Shadow DOM isolation so it works seamlessly on modern web apps without breaking page styles or triggering anti-bot blocks.

## ✨ Features

- **60/120fps Sub-Pixel Scrolling:** Uses `requestAnimationFrame` with delta-time normalization for buttery-smooth scrolling across any monitor refresh rate.
- **Smart Container Detection:** Automatically finds and scrolls the active scrollable container (works on single-page apps like X/Twitter, Reddit, Notion, and dashboards, not just standard `window` pages).
- **Isolated Shadow DOM UI:** The floating widget lives inside a closed Shadow DOM so website CSS cannot distort it, and page scripts cannot interfere with it.
- **Draggable & Minimalist:** Move the glassmorphic widget anywhere on your screen.
- **Manual Override:** Automatically pauses the moment you touch your mouse wheel or trackpad.
- **Keyboard Shortcuts:**
  - `Alt + S` — Start / Pause scrolling immediately
  - `Alt + A` — Show / Hide the floating widget

## 🛠️ Installation (Developer Mode)

1. Clone or download this repository to your computer:
   ```bash
   git clone https://github.com/TechieEngineer/velvet-scroll.git
   ```
2. Open Chrome, Brave, or Edge and navigate to `chrome://extensions/`.
3. Enable **Developer mode** using the toggle in the top-right corner.
4. Click **Load unpacked** in the top-left corner.
5. Select the `velvet-scroll` (or `smooth-autoscroll`) folder.

## 🚀 Usage

1. Navigate to any website.
2. Click the **VelvetScroll** icon in your browser toolbar (or press `Alt + A`) to open the floating controller.
3. Click **▶ Start** (or press `Alt + S`) to begin auto-scrolling.
4. Adjust the speed slider (`0.2x` to `15.0x`) or click the arrow button (`⬇` / `⬆`) to switch directions.

## 📁 Project Structure

```text
├── manifest.json   # Extension configuration (Manifest V3)
├── background.js   # Service worker to handle toolbar icon clicks
├── content.js      # Core scrolling engine, container detector, and Shadow DOM UI
└── README.md       # Project documentation
```

## 📄 License

MIT License — free to use, modify, and distribute.
