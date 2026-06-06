---
name: Titan Grid
colors:
  surface: '#121414'
  surface-dim: '#121414'
  surface-bright: '#37393a'
  surface-container-lowest: '#0c0f0f'
  surface-container-low: '#1a1c1c'
  surface-container: '#1e2020'
  surface-container-high: '#282a2b'
  surface-container-highest: '#333535'
  on-surface: '#e2e2e2'
  on-surface-variant: '#c4c7c7'
  inverse-surface: '#e2e2e2'
  inverse-on-surface: '#2f3131'
  outline: '#8e9192'
  outline-variant: '#444748'
  surface-tint: '#c8c6c5'
  primary: '#c8c6c5'
  on-primary: '#313030'
  primary-container: '#1a1a1a'
  on-primary-container: '#848282'
  inverse-primary: '#5f5e5e'
  secondary: '#ffffff'
  on-secondary: '#003737'
  secondary-container: '#00fbfb'
  on-secondary-container: '#007070'
  tertiary: '#cac6c4'
  on-tertiary: '#31302f'
  tertiary-container: '#1b1a19'
  on-tertiary-container: '#858281'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#e5e2e1'
  primary-fixed-dim: '#c8c6c5'
  on-primary-fixed: '#1c1b1b'
  on-primary-fixed-variant: '#474746'
  secondary-fixed: '#00fbfb'
  secondary-fixed-dim: '#00dddd'
  on-secondary-fixed: '#002020'
  on-secondary-fixed-variant: '#004f4f'
  tertiary-fixed: '#e6e2df'
  tertiary-fixed-dim: '#cac6c4'
  on-tertiary-fixed: '#1c1b1a'
  on-tertiary-fixed-variant: '#484645'
  background: '#121414'
  on-background: '#e2e2e2'
  surface-variant: '#333535'
typography:
  display-hero:
    fontFamily: Sora
    fontSize: 72px
    fontWeight: '800'
    lineHeight: 80px
    letterSpacing: -0.04em
  headline-lg:
    fontFamily: Sora
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Sora
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
  headline-md:
    fontFamily: Sora
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-caps:
    fontFamily: Space Grotesk
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 16px
    letterSpacing: 0.1em
  stat-value:
    fontFamily: Space Grotesk
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: 0.05em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 8px
  gutter: 24px
  margin-desktop: 80px
  margin-tablet: 40px
  margin-mobile: 20px
  container-max-width: 1440px
---

## Brand & Style

This design system is built for an immersive, high-performance athletic experience. It blends **Corporate Modern** precision with **High-Contrast / Bold** energy to create a "digital stadium" atmosphere. The brand personality is aggressive, technical, and elite, targeting athletes who demand professional-grade equipment.

The aesthetic utilizes 3D depth, metallic textures, and "gridiron" patterns—referencing the tactical lines of American Football fields. We use glowing light effects to simulate HUD (Heads-Up Display) elements, giving the user a sense of being "in the zone." The interface should feel like high-end sports telemetry: fast, precise, and visually arresting.

## Colors

The palette is rooted in a deep, matte dark gray foundation, providing a high-tech backdrop that makes technical highlights pop. 

- **Primary Matte Dark Gray:** Used for the main interface shell, navigation, and deep-section backgrounds.
- **Clean White:** Reserved for product showcase modules and secondary surfaces to ensure the gear is the focal point.
- **Electric Cyan:** Our "energy" color. Use this for data visualizations, progress bars, active states, and soft outer glows (bloom) to simulate tech components.
- **High-Visibility Orange:** Strictly for primary Calls to Action (CTAs). It represents the "Go" signal in a high-stakes environment.
- **Metallic Accents:** Subtly used in gradients to mimic brushed aluminum or carbon fiber textures on cards and headers.

## Typography

Typography is used as a structural element. For headings, we use **Sora** for its aggressive, geometric wide stance that feels modern and industrial. All major headlines should be set in Uppercase to project authority and strength.

**Inter** is the workhorse for body text, providing maximum legibility against dark backgrounds. For technical data, specs, and labels, **Space Grotesk** is used to introduce a slightly "sci-fi" and monospaced-adjacent feel, perfect for product dimensions and performance stats.

## Layout & Spacing

The layout follows a **Fluid Grid** model with high-density spacing. On desktop, we utilize a 12-column grid. Elements should often "break" the grid slightly with skewed edges or overlapping 3D product renders to create a sense of movement.

Margins are generous to maintain a "Premium" feel, while gutters are tight (24px) to keep technical components feeling integrated. 

**Breakpoints:**
- **Mobile (up to 768px):** 4-column grid. Stacked content. Hero typography scales down to `headline-lg-mobile`.
- **Tablet (769px - 1024px):** 8-column grid. Side-scrolling carousels for product specs.
- **Desktop (1025px+):** 12-column grid. Immersive full-bleed sections with fixed-positioned background grid textures.

## Elevation & Depth

Hierarchy is established through **Tonal Layers** and **Cyan Glows**. 

1.  **Base Layer:** Matte Dark Gray (#121212) with a faint, repeating 50px dot-grid texture (reminiscent of turf or technical fabric).
2.  **Raised Layer:** Cards use a metallic gradient (#2A2A2A to #1A1A1A) with a 1px solid border in 20% opacity Cyan.
3.  **Active Elevation:** Interactive elements do not use traditional shadows. Instead, they use "Outer Glows" (Drop shadow with 0px offset, high blur, Cyan color) to simulate energy emission.
4.  **Glassmorphism:** Overlays (modals, filters) use a heavy background blur (20px) and a semi-transparent White (5%) tint to keep the focus on the underlying 3D environment.

## Shapes

To maintain an aggressive and technical look, we use "Soft" corners. Elements are not fully rounded; they have just enough radius (4px to 12px) to feel manufactured rather than sharp.

- **Standard Buttons/Inputs:** 4px radius (Corner-clipped 45-degree angles are preferred for a more "tactical" look on primary buttons).
- **Product Cards:** 8px radius.
- **Container Sections:** 0px radius (Full bleed).

## Components

### Buttons
- **Primary:** High-Visibility Orange background, black text, bold uppercase. On hover, apply a Cyan outer glow and scale up 2%.
- **Secondary:** Transparent with a 2px Cyan border. On hover, fill with 10% Cyan opacity.
- **Tertiary:** Text-only with a Cyan underline that expands from the center on hover.

### Cards
Cards should feature a subtle metallic sheen gradient. Headers within cards should use the "Gridiron" pattern as a background strip. 3D products should "break the frame," extending outside the card boundaries.

### Input Fields
Dark gray backgrounds with a bottom-only 2px border. The border is neutral white when inactive and glows Electric Cyan when focused.

### Technical Chips
Used for specs (e.g., "UV400", "Impact Resistant"). Small, rectangular, with a 1px border and Space Grotesk labels.

### Progress Bars
Used for "Stock Levels" or "Performance Ratings." Use a segmented bar style rather than a solid line to mimic digital HUDs. Active segments are Electric Cyan.