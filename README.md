# Developer Students Club (DSC) - Loading Page

A premium, highly interactive, and immersive loading system for the Developer Students Club (DSC) web platform, where ancient wisdom meets cutting-edge engineering.

---

## 🌟 Visual Theme & Design System

The application is styled with a custom, premium aesthetic matching a **Mysterious Ancient Library** theme:
* **Background Colors**: Elegant dark palettes (`#0a0806` & `#120f0d`).
* **Accent Colors**: Warm metallic gold (`#d4af37`) with glowing overlays (`rgba(212, 175, 55, 0.3)`).
* **Typography**:
  - `Cinzel Decorative` & `Cinzel` for ancient headers.
  - `Silkscreen` (monospaced) for technical subheadings.
  - `Outfit` for modern, clean body text.

---

## ✨ Features & Interactivities

### 1. Immersive Fullscreen Video
On load, a premium cinematic intro video (`up.webm`) plays fullscreen to set the atmospheric mood.

### 2. Ambient Particle Canvas
A lightweight, high-performance HTML5 Canvas-based particle generator renders custom floating embers that rise and float upwards with smooth drift and wobble animations.

### 3. Hologram Projection System
A floating SVG hologram cone and glowing outlined lettering for the **DSC** logo project upwards dynamically with a hover floating animation.

### 4. Interactive "Unfold the Realm" Gateway
Once the initial intro completes and the page is loaded, the glowing magic circle loading spinner fades out, revealing an interactive `"Unfold the Realm"` button. Clicking the page transitions the loader out with a smooth hardware-accelerated fade and slide effect.

### 5. Robust Slow-Network Handling & Fallbacks
To ensure a seamless user experience across all network conditions:
* **Poster Fallback**: If the intro video fails to load or is blocked by browser autoplay policies, a fallback static background image (`ff.webp`) is immediately displayed behind the interactive components.
* **Safety Timeout**: A 6-second safety timer is established. If the video fails to load or finish within 6 seconds, the system automatically bypasses the video check, transitioning the user straight to the interactive entry state.

---

## 🛠️ Performance & Code Quality Optimizations

* **Memory Leak Cleanups**: All event listeners on the window (`load`) and video element (`timeupdate`, `ended`, `error`) are properly cleaned up upon component unmounting.
* **Timer Safety**: Active `setTimeout` IDs are tracked and explicitly cleared on unmount to prevent state-update warnings or memory leakages.
* **Clean Code**: Verified to be completely warning-free against strict ESLint and Oxlint rules.
* **Redundant Request Prevention**: Removed duplicate `@import` rules in CSS stylesheets, delegating resource prefetching to HTML link headers for faster loading.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- npm (v9+)

### Installation
1. Clone the project and navigate to the directory:
   ```bash
   cd loading_page
   ```
2. Install the dependencies:
   ```bash
   npm install
   ```

### Running Locally
To launch the Vite development server on port 5173:
```bash
npm run dev
```
Open [http://localhost:5173/](http://localhost:5173/) in your web browser.

### Production Build
To lint and compile the optimized production-ready bundle:
```bash
# Run linting check
npm run lint

# Build for production
npm run build
```
The output files will be compiled into the `dist/` directory.
