# QuickMart — Premium Neumorphism Design System

## 1. Visual Direction

**Style:** Premium Neumorphism + Modern Quick Commerce + Minimal Luxury.
Every surface appears sculpted from a continuous matte material using subtle directional highlights and soft ambient shadows.

---

## 2. Color Tokens

### Light Theme (`[data-theme="light"]` / default)
- `--qm-bg`: `#E6EBF0` (Soft cool stone-grey canvas)
- `--qm-surface`: `#EBF0F5` (Primary raised/flat surface)
- `--qm-surface-elevated`: `#F2F5F9` (Popovers / modals)
- `--qm-surface-inset`: `#DFE5EC` (Pressed inputs / wells)
- `--qm-text`: `#1E293B` (Deep charcoal slate)
- `--qm-text-muted`: `#64748B` (Balanced muted slate)
- `--qm-border`: `rgba(255, 255, 255, 0.55)`
- `--qm-primary`: `#059669` (Refined emerald green)
- `--qm-primary-light`: `#10B981`
- `--qm-primary-fg`: `#FFFFFF`
- `--qm-accent`: `#84CC16` (Fresh lime accent)
- `--qm-success`: `#16A34A`
- `--qm-warning`: `#D97706`
- `--qm-danger`: `#DC2626`
- `--qm-info`: `#2563EB`

### Dark Theme (`[data-theme="dark"]`)
- `--qm-bg`: `#1B2028` (Deep matte obsidian slate)
- `--qm-surface`: `#212731` (Dark soft UI surface)
- `--qm-surface-elevated`: `#272E3A`
- `--qm-surface-inset`: `#171B22`
- `--qm-text`: `#F1F5F9` (Crisp off-white)
- `--qm-text-muted`: `#94A3B8`
- `--qm-border`: `rgba(255, 255, 255, 0.06)`
- `--qm-primary`: `#10B981`
- `--qm-primary-light`: `#34D399`
- `--qm-primary-fg`: `#06281E`

---

## 3. Neumorphic Shadow Tokens

### Light Mode Shadows
- `--qm-shadow-raised`: `6px 6px 14px rgba(163, 177, 198, 0.65), -6px -6px 14px rgba(255, 255, 255, 0.85)`
- `--qm-shadow-raised-sm`: `4px 4px 8px rgba(163, 177, 198, 0.55), -4px -4px 8px rgba(255, 255, 255, 0.85)`
- `--qm-shadow-raised-lg`: `10px 10px 22px rgba(163, 177, 198, 0.7), -10px -10px 22px rgba(255, 255, 255, 0.9)`
- `--qm-shadow-inset`: `inset 4px 4px 8px rgba(163, 177, 198, 0.6), inset -4px -4px 8px rgba(255, 255, 255, 0.85)`
- `--qm-shadow-inset-sm`: `inset 2px 2px 5px rgba(163, 177, 198, 0.55), inset -2px -2px 5px rgba(255, 255, 255, 0.8)`
- `--qm-shadow-button`: `4px 4px 10px rgba(163, 177, 198, 0.65), -4px -4px 10px rgba(255, 255, 255, 0.9)`
- `--qm-shadow-pressed`: `inset 3px 3px 6px rgba(163, 177, 198, 0.65), inset -3px -3px 6px rgba(255, 255, 255, 0.8)`

### Dark Mode Shadows
- `--qm-shadow-raised`: `6px 6px 14px rgba(10, 12, 16, 0.72), -5px -5px 12px rgba(48, 56, 69, 0.35)`
- `--qm-shadow-raised-sm`: `4px 4px 8px rgba(10, 12, 16, 0.65), -3px -3px 7px rgba(48, 56, 69, 0.32)`
- `--qm-shadow-raised-lg`: `10px 10px 22px rgba(10, 12, 16, 0.8), -8px -8px 18px rgba(48, 56, 69, 0.36)`
- `--qm-shadow-inset`: `inset 4px 4px 8px rgba(10, 12, 16, 0.75), inset -4px -4px 8px rgba(48, 56, 69, 0.32)`
- `--qm-shadow-inset-sm`: `inset 2px 2px 5px rgba(10, 12, 16, 0.7), inset -2px -2px 5px rgba(48, 56, 69, 0.28)`
- `--qm-shadow-button`: `4px 4px 10px rgba(10, 12, 16, 0.7), -3px -3px 8px rgba(48, 56, 69, 0.35)`
- `--qm-shadow-pressed`: `inset 3px 3px 6px rgba(10, 12, 16, 0.78), inset -3px -3px 6px rgba(48, 56, 69, 0.3)`

---

## 4. Typography & Radii

- **Primary Font:** `Plus Jakarta Sans` / `Inter` (loaded via `next/font/google`)
- **Monospace Font:** `JetBrains Mono` (for SKUs, order numbers, OTPs, references)
- **Radii:**
  - Buttons / Inputs: `14px` (`rounded-[14px]`)
  - Cards: `20px` (`rounded-[20px]`)
  - Modals / Drawers: `24px` (`rounded-[24px]`)
  - Pills / Badges: `9999px` (`rounded-full`)

---

## 5. Component Inventory (`src/components/ui/`)

1. `NeuCard` — Raised, flat, or inset tactile container
2. `NeuButton` — Variants (`default`, `primary`, `secondary`, `ghost`, `danger`), sizes (`sm`, `md`, `lg`, `icon`), loading spinner & pressed active state
3. `NeuInput` / `NeuTextarea` / `NeuSelect` — Soft inset wells with subtle inner highlight and clear focus ring
4. `NeuBadge` — Status & semantic pills
5. `NeuModal` & `NeuDrawer` — Accessible dialog & slide-over drawers with keyboard `Escape` support
6. `NeuTable` — Responsive data table with sorting, pagination, and mobile card fallback
7. `NeuTabs` — Inset track with raised active pill
8. `NeuSkeleton` — Soft pulsing Neumorphic placeholders
9. `ConfirmDialog` — Required confirmation wrapper for destructive/reset actions
10. `ThemeToggle` — Persistent light/dark Neumorphic toggle
