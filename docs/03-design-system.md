# Design System

## Visual Direction
- Obsidian backgrounds
- Glass panels with subtle blur
- Rouge accent for primary actions
- Mono micro-labels for clarity

## Tokens
Defined in `packages/ui/styles/tokens.css`.

Key tokens:
- `--vanta-obsidian` base background
- `--vanta-panel` and `--vanta-panel-strong`
- `--vanta-accent` rouge primary
- `--vanta-border` and `--vanta-border-strong`

## Typography
- Display: Playfair Display (headings)
- Mono: JetBrains Mono (micro labels and controls)
- Body: system sans

## Components
- `GlowButton` for primary/secondary actions
- `GlassPanel` for panels
- `Chip` for status pills
- `StatusHalo` for table status
- `RadialMenu` for table actions

## Layout
- Use spacious card-based layouts (no dense HTML tables)
- Avoid introducing new color families
- Use micro labels: `text-[9px]` to `text-[11px]`, uppercase, tracking-widest

## Interaction
- Use Framer Motion for subtle tap/entry feedback
- Avoid heavy animations
