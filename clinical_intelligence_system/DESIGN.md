---
name: Clinical Intelligence System
colors:
  surface: '#f7f9ff'
  surface-dim: '#c1ddfb'
  surface-bright: '#f7f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#edf4ff'
  surface-container: '#e3efff'
  surface-container-high: '#d8eaff'
  surface-container-highest: '#cee5ff'
  on-surface: '#001d32'
  on-surface-variant: '#43474d'
  inverse-surface: '#16334a'
  inverse-on-surface: '#e8f2ff'
  outline: '#74777e'
  outline-variant: '#c3c6ce'
  surface-tint: '#49607c'
  primary: '#00152a'
  on-primary: '#ffffff'
  primary-container: '#102a43'
  on-primary-container: '#7a92b0'
  inverse-primary: '#b0c9e8'
  secondary: '#565f68'
  on-secondary: '#ffffff'
  secondary-container: '#d8e1eb'
  on-secondary-container: '#5b646c'
  tertiary: '#101517'
  on-tertiary: '#ffffff'
  tertiary-container: '#24292c'
  on-tertiary-container: '#8b9094'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d1e4ff'
  primary-fixed-dim: '#b0c9e8'
  on-primary-fixed: '#011d35'
  on-primary-fixed-variant: '#314863'
  secondary-fixed: '#dae3ed'
  secondary-fixed-dim: '#bec7d1'
  on-secondary-fixed: '#141d24'
  on-secondary-fixed-variant: '#3f4850'
  tertiary-fixed: '#dfe3e7'
  tertiary-fixed-dim: '#c3c7cb'
  on-tertiary-fixed: '#171c1f'
  on-tertiary-fixed-variant: '#43474b'
  background: '#f7f9ff'
  on-background: '#001d32'
  surface-variant: '#cee5ff'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 30px
    fontWeight: '700'
    lineHeight: 38px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  title-sm:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  data-tabular:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  label-caps:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 16px
    letterSpacing: 0.05em
  helper-text:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  container-margin: 24px
  column-gutter: 16px
---

## Brand & Style

This design system is engineered for high-stakes clinical environments where cognitive load management is paramount. The brand personality is authoritative yet secondary to the data it presents; it acts as a quiet, expert partner to healthcare providers. 

The visual style follows a **Corporate / Modern** movement with a heavy emphasis on **Minimalism**. It prioritizes "Information First" architecture, utilizing a structured, component-based approach that evokes a sense of sterile precision and digital cleanliness. The emotional response is one of calm, reliability, and absolute clarity, ensuring that AI-generated insights are perceived as trustworthy clinical evidence rather than black-box suggestions.

## Colors

The palette is anchored in a spectrum of clinical blues that provide a professional, calming backdrop for data. 

- **Primary Deep Blue (#102A43):** Reserved for high-level navigation, primary actions, and definitive text to ensure maximum legibility and authority.
- **Soft Blue Tones (#F0F4F8, #D9E2EC):** Used for large surface areas, background layering, and subtle component grouping to reduce eye strain during long shifts.
- **Functional Accents:** Clinical Red and Amber are used strictly for semantic signaling (e.g., abnormal lab values, critical patient alerts). They must never be used for decorative purposes to maintain their urgency-signaling integrity.
- **Neutral Grays:** Utilized for secondary information, borders, and disabled states to maintain a clear visual hierarchy between active and passive data.

## Typography

The design system utilizes **Inter** for its exceptional legibility in data-dense environments and its neutral, systematic character. 

The type scale is optimized for rapid scanning. **Data-tabular** styles must be used for all numerical values in tables to ensure columns align perfectly for vertical comparison. **Label-caps** are utilized for section headers within cards to provide clear categorizations without requiring large font sizes. Line heights are slightly generous to prevent "text-blocking," ensuring clinicians can distinguish between rows of medical records or AI observations at a glance.

## Layout & Spacing

This design system employs a **Fixed Grid** model for administrative views and a **Fluid Grid** for patient dashboards to accommodate various monitor resolutions in hospital settings.

The rhythm is built on a **4px baseline grid**, with 16px (md) being the standard padding for components and 24px (lg) for layout margins. Data density is managed through "Smart Compression"—while general UI elements use generous spacing, data tables and patient lists use tightened vertical padding (8px) to maximize the information visible above the fold. Consistent gutters of 16px ensure that even when the screen is crowded with multiple "AI Insight" cards, the eye can easily find the boundaries of each individual observation.

## Elevation & Depth

Hierarchy in this design system is primarily conveyed through **Tonal Layers** supplemented by **Ambient Shadows**. 

- **Level 0 (Background):** The base layer uses the softest blue (#F0F4F8).
- **Level 1 (Cards/Containers):** Crisp white (#FFFFFF) surfaces with a 1px subtle border (#D9E2EC). This provides the primary "work surface" for data.
- **Level 2 (AI Insights/Active Elements):** Elevated with an ambient, diffused shadow (0px 4px 12px rgba(16, 42, 67, 0.08)). These elements "float" slightly to draw immediate attention.
- **Level 3 (Overlays/Modals):** Stronger shadows with a 15% opacity tint of the primary blue to maintain color harmony while providing necessary depth for critical decision-making prompts.

Avoid heavy blacks in shadows; use tinted translucency to maintain the clinical, airy aesthetic.

## Shapes

The design system uses a **Soft (1)** roundedness profile. A 0.25rem (4px) radius is applied to standard components like input fields, buttons, and status badges. This creates a modern, approachable feel while maintaining the professional structure of a medical tool. 

Large containers and "AI Insight" cards use a **rounded-lg** (8px) radius to distinguish them as high-level modules. This subtle variation in corner radius helps users subconsciously categorize information: sharper corners for functional UI controls, softer corners for informational blocks.

## Components

### AI Insight Cards
These are the signature elements of the system. They feature a left-accent border (4px) in the Primary Blue color to distinguish them from standard clinical data. The header includes an "AI Spark" icon and a confidence-score badge.

### Data Tables
Tables use a crisp white background with horizontal-only dividers (#D9E2EC). **Abnormal Values** are highlighted using a subtle background tint (e.g., light red or amber) behind the text rather than changing the text color itself, ensuring maximum legibility of the digits.

### Status Badges
Used for patient triaging and system status. They utilize a "Soft Fill" style—a desaturated background of the status color with high-contrast dark text (e.g., a light red background with deep red text).

### Buttons
- **Primary:** Solid Primary Blue (#102A43) with white text.
- **Secondary:** Ghost style with a Primary Blue border and text.
- **Clinical Action:** (e.g., "Confirm Diagnosis") uses a slight 1px inner glow to appear more "tactile" and deliberate.

### Input Fields
Standardized with a 1px border (#D9E2EC). Upon focus, the border transitions to Primary Blue with a 2px soft outer glow in the same hue to provide clear feedback in busy environments.