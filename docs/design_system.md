# UI/UX Design System - Study Buddy

## 1. Color Palette (Theme tokens)
We implement a modern, focused **Dark Mode theme** (with subtle glassmorphism) using HSL CSS custom variables to minimize eye strain during long study hours.

| Token Name | HSL Value | Hex (Approx) | Purpose |
| :--- | :--- | :--- | :--- |
| `--bg-base` | `hsl(220, 20%, 8%)` | `#0b0d11` | Application background |
| `--bg-surface` | `hsl(220, 20%, 13%)` | `#151820` | Cards, forms, modal container backgrounds |
| `--bg-surface-glass` | `hsla(220, 20%, 15%, 0.6)`| - | Glassmorphic containers |
| `--border-color` | `hsla(220, 15%, 22%, 0.8)`| - | Cards and section borders |
| `--text-primary` | `hsl(210, 20%, 95%)` | `#f1f3f5` | Main text, active labels |
| `--text-secondary` | `hsl(215, 12%, 68%)` | `#a4b0be` | Helper text, descriptions, inactive states |
| `--color-primary` | `hsl(255, 65%, 60%)` | `#6c5ce7` | Action buttons, accents (Purple) |
| `--color-primary-hover`| `hsl(255, 65%, 52%)` | `#4834d4` | Main action hover state |
| `--color-success` | `hsl(145, 60%, 45%)` | `#2ed573` | Completed state, achievements, success messages |
| `--color-warning` | `hsl(38, 90%, 55%)` | `#ffa502` | Medium priority, warnings |
| `--color-danger` | `hsl(350, 75%, 50%)` | `#ff4757` | High priority, delete actions, error messages |
| `--color-info` | `hsl(195, 80%, 45%)` | `#1e90ff` | Low priority, helper alerts |

---

## 2. Typography
- **Primary Font Family**: `Inter`, `-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, `Roboto`, `Helvetica`, `Arial`, sans-serif.
- **Font Sizes**:
  - `font-size-xs`: `0.75rem` (12px) - Sub-elements, secondary badges.
  - `font-size-sm`: `0.875rem` (14px) - Small labels, description content.
  - `font-size-base`: `1rem` (16px) - Base body text.
  - `font-size-md`: `1.125rem` (18px) - Cards headings, section subtitles.
  - `font-size-lg`: `1.5rem` (24px) - Modal titles, dashboard stats.
  - `font-size-xl`: `2.25rem` (36px) - Timer countdown.
  - `font-size-xxl`: `3rem` (48px) - Hero headers.
- **Line Heights**:
  - Base body: `1.5`
  - Headings: `1.2`

---

## 3. Spacing System
We employ an 8pt grid system to calculate spacing tokens:
- `spacing-2xs`: `0.25rem` (4px)
- `spacing-xs`: `0.5rem` (8px)
- `spacing-sm`: `0.75rem` (12px)
- `spacing-md`: `1rem` (16px)
- `spacing-lg`: `1.5rem` (24px)
- `spacing-xl`: `2rem` (32px)
- `spacing-2xl`: `3rem` (48px)

---

## 4. UI States & Indicators
- **Empty State**: Centered grey text, custom illustration, and a primary call-to-action button (e.g., "Create a Task").
- **Loading State**: Shimmer skeleton animations for task lists and charts; loading spinner on buttons during form submission.
- **Error State**: Outline containers colored `--color-danger` with secondary explanation text.
- **Success State**: Toast notification or green checkmark badge matching `--color-success` with short exit transitions.
- **Form Validation State**: Input borders change to `--color-danger` if validation fails. Small error label placed directly below the field.

---

## 5. Layout & Components Design Specs
- **Header Navigation**:
  - Fixed horizontal sidebar (desktop) or bottom tab bar (mobile).
  - Highlighting active routes using `--color-primary`.
- **Planner Layout**:
  - Split grid: Left section contains active tasks and filters; right section displays a calendar preview (Tasks due today/this week).
- **Task Cards**:
  - Glassmorphic style with subtle borders (`--border-color`).
  - Color-coded priority badges: Red (High), Orange (Medium), Blue (Low).
  - Left indicator border: green if completed, transparent if active.
  - Checkbox indicator to quickly mark task as completed.
