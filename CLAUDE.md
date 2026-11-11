# VisualCon (Working Title) — Project Spec

## 1. Project Overview & Mission

**VisualCon** is an interactive, tactile, 3D visual learning workbench that turns abstract web development concepts into interactive mechanical schematics.

### The Mission in the AI Era

In the age of AI (Claude, Cursor, v0), anyone can generate and ship code in seconds. However, that code often remains a **"black box"**: builders don't understand the underlying machinery of the browser. Traditional documentation (MDN, video tutorials) is text-heavy, dry, and easily forgotten.

VisualCon solves this by turning the invisible mechanisms of the web (DOM, CSS Box Model, Browser Engine, Event Loop) into **tactile, 3D isometric blueprints** you can dismantle, inspect, and play with.

- **Version 1 (V1) Scope:** Strictly **Frontend Foundations** (The Browser Chassis, HTML Skeleton, CSS Paint/Layout, JavaScript Runtime).
- **Future Scope (V2+):** Backend, Databases, APIs, DevOps, and AI Architecture.

---

## 2. Target Audience

1. **"Vibe Coders" & AI-First Builders:** Prompt-engineers and creators who ship fast using AI tools, but need instant, visual mental models to debug and direct AI effectively.
2. **Designers & Visual Thinkers:** UI/UX designers and Webflow/Framer creators moving to code who learn spatially rather than through terminal jargon.
3. **Junior Developers:** Beginners tired of passive, dry documentation who want to see how the engine actually works.

---

## 3. Design System & Aesthetic Guidelines

The platform is styled strictly after a **vintage-meets-modern technical hardware manual** (inspired by robotics workbenches and engineering blueprints).

### Visual Tokens

- **Canvas Background:** Solid, flat warm off-white: `#F5F4EE` (Dark mode variant: solid `#121212`). No grid lines, textures or patterns.
- **Line Art:** Crisp black or deep charcoal borders (`#1A1A1A`), 1.5px to 2px solid strokes.
- **Accent Colors (High-Contrast Industrial):**
  - *Cobalt Blue (`#1E40AF` / `#2563EB`):* Navigation, selection states, structure (HTML).
  - *Signal Red (`#DC2626`):* Warnings, power states, actions.
  - *Terminal Green (`#16A34A`):* Success states, active running states (`200 OK`).
  - *Warning Yellow (`#CA8A04`):* Data in transit, network packets.
- **Typography:**
  - *Data, Stats, Code, Labels:* Monospace (`JetBrains Mono`, `Space Mono`, or `Geist Mono`).
  - *Headings & Explanations:* Technical sans-serif (`Geist Sans` or `Inter`).

### UI Elements

- No sound effects in V1 (keep it lightweight and distraction-free).
- Tactile hardware controls: Chunky toggle switches, segmented radio pills, and mechanical-looking buttons.
- Floating callout pointers with thin leader lines connecting directly to isometric components.

---

## 4. Tech Stack Specification

| Layer | Technology | Details |
| :--- | :--- | :--- |
| **Framework** | **Next.js (App Router)** | TypeScript, Serverless API Routes (`app/api/`) |
| **Styling** | **Tailwind CSS** | Custom theme tokens matching the technical palette |
| **Component Primitives** | **Shadcn UI / Radix UI** | Accessible, unstyled sliders, switches, tooltips |
| **Animation & Motion** | **Framer Motion** | 3D layer explosion, layout animations, gestures |
| **Visual Rendering** | **Isometric SVG + CSS 3D** | Sharp vector schematics (avoid heavy WebGL for V1) |
| **Client State** | **Zustand** | Canvas state, active layers, explode level, HUD |
| **Database** | **Supabase (PostgreSQL)** | Stores user progress, completed figures, stats |
| **ORM** | **Drizzle ORM** | Type-safe database queries and migrations |
| **Auth** | Supabase Auth | GitHub & Google developer sign-in will do latter |
| **Deployment** | **Vercel** | Edge hosting, continuous deployment |
| **Analytics** | **PostHog** | Feature interaction & slider drop-off tracking |

---

## 5. Core Screen Anatomy (The Workbench Layout)

Every figure/lesson follows a standard 3-zone structure:

```
+-----------------------------------------------------------------------------------------+
| [TOP BAR] Fig. 01 — THE BROWSER CHASSIS            HUD: STATUS 200 OK | 60 FPS | 14 NODES|
+-----------------------------------------------------------------------------------------+
| [BENCH INDEX] | [ACTIONS]                     [THE ISOMETRIC CANVAS]                    |
|               | • [Exploded View]                                                       |
| • Fig. 01     | • [Strip CSS]                       [CALLOUT: DOM TREE]                 |
|   Browser     | • [Trigger Event]                            \                          |
| • Fig. 02     |                                      +---------------+                  |
|   DOM Tree    |----------------                      | Browser Glass | <-- [CALLOUT:    |
| • Fig. 03     | [DIAGNOSTICS]                        | =============== |    CSSOM]      |
|   Box Model   | Render: 16.6ms                       +---------------+                  |
| • Fig. 04     | Memory: 4.2 MB                               /                          |
|   Event Loop  | Layer: 2/3                        [CALLOUT: V8 ENGINE]                  |
+-----------------------------------------------------------------------------------------+
| [MEET THE CONCEPT]                                   [TRY IT YOURSELF]                  |
| 2-3 sentence field-manual mental model.              3-line live interactive code block |
| [Mode: VIBE / CODE]                                  that updates the schematic above.  |
+-----------------------------------------------------------------------------------------+
```

---

## 6. Critical Features (V1 Checklist)

1. **Isometric Canvas Stage:**
   - Interactive vector-based schematic with CSS 3D transforms (`rotateX(60deg) rotateZ(-45deg)`).
   - Smooth `translateZ` layer separation when **[Exploded View]** is toggled.
2. **Interactive Callout Pins:**
   - SVG anchor points that display clean pointer lines and technical explanation chips.
3. **The Dual-Lens Switcher ("Vibe Mode" vs. "Code Mode"):**
   - *Vibe Mode:* Real-world metaphors (e.g., dining room, clothing, car chassis).
   - *Code Mode:* True technical terms (DOM, CSSOM, V8 heap, Render Tree).
4. **Live Diagnostic HUD:**
   - Reactive counters for simulated frame rates, DOM node counts, and HTTP status codes.
5. **Micro-Sandbox ("Try It Yourself"):**
   - A minimalist 3-line editor where changing a value immediately triggers a visual change or pulse on the isometric stage.

---

## 7. Guidelines for Claude (Development Rules)

When writing code or generating components for this project, always adhere to the following:

1. **Favor SVG + Framer Motion over Three.js/WebGL:** All visual schematics must be lightweight, infinitely sharp on high-DPI screens, and performant on mobile/laptops.
2. **Strict Styling Rules:** Use Tailwind utility classes. Adhere strictly to the cream-paper palette (`#F5F4EE`), crisp black borders, and monospace font accents (`font-mono`).
3. **Performance First:** Keep all animations on hardware-accelerated CSS properties (`transform`, `opacity`). Never animate `width`, `height`, or layout properties directly.
4. **State Management:** Use **Zustand** for visual stage controls (e.g., `explodedFactor`, `activePinId`) to prevent unnecessary React re-renders.
5. **Tone of Writing:** Keep all explanatory text concise, confident, and field-manual style. Avoid corporate fluff or academic textbook jargon.
