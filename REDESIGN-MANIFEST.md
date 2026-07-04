# AQAW Redesign Manifest

**Date:** 2026-07-04  
**Status:** Phase 1 Complete - Design System Architecture  
**Last Updated:** 2026-07-04

---

## Executive Summary

This document tracks the comprehensive redesign of AQAW into a premium, Apple-quality product. The redesign follows a multi-phase approach with clear deliverables at each stage.

---

## Design Philosophy

| Principle | Implementation |
|-----------|----------------|
| **Clarity** | Clean typography, intentional spacing, clear hierarchy |
| **Hierarchy** | Visual weight through size, color, and spacing |
| **Depth** | Subtle shadows, layers, and spatial relationships |
| **Spacing** | Consistent 4px-based scale across all platforms |
| **Typography** | System font stacks with careful sizing ratios |
| **Accessibility** | WCAG 2.1 AA compliance, semantic HTML, ARIA |
| **Simplicity** | Remove complexity, focus on core workflows |
| **Continuity** | Smooth page transitions, shared element animations |
| **Delight** | Micro-interactions, purposeful motion, premium feel |

---

## Design System - Complete

### Color Palette (Semantic)

#### Light Mode
| Token | Value | Use |
|-------|-------|-----|
| `background` | `#F2F2F7` | Page backgrounds |
| `surface-primary` | `#FFFFFF` | Cards, modals |
| `surface-secondary` | `#F2F2F7` | Subtle surfaces |
| `surface-tertiary` | `#E5E5EA` | Disabled states |
| `text-primary` | `#000000` | Primary text |
| `text-secondary` | `#8E8E93` | Secondary text |
| `border` | `#C6C6C8` | Borders |
| `primary` | `#007AFF` | Main brand color |
| `primary-foreground` | `#FFFFFF` | Text on primary |
| `secondary` | `#5856D6` | Secondary brand |
| `accent` | `#5AC8FA` | Highlights |
| `success` | `#34C759` | Success states |
| `warning` | `#FF9500` | Warnings |
| `danger` | `#FF3B30` | Errors |
| `info` | `#007AFF` | Info |

#### Dark Mode
| Token | Value | Use |
|-------|-------|-----|
| `background` | `#000000` | Page backgrounds |
| `surface-primary` | `#1C1C1E` | Cards, modals |
| `surface-secondary` | `#2C2C2E` | Subtle surfaces |
| `surface-tertiary` | `#3A3A3C` | Disabled states |
| `text-primary` | `#FFFFFF` | Primary text |
| `text-secondary` | `#EBEBF599` | Secondary text |
| `border` | `#38383A` | Borders |
| `primary` | `#0A84FF` | Main brand color |
| `primary-foreground` | `#FFFFFF` | Text on primary |
| `secondary` | `#5E5CE6` | Secondary brand |
| `accent` | `#64D2FF` | Highlights |
| `success` | `#30D158` | Success states |
| `warning` | `#FF9F0A` | Warnings |
| `danger` | `#FF453A` | Errors |
| `info` | `#0A84FF` | Info |

### Spacing Scale (4px-based)
| Token | Pixels | Rem | Use |
|-------|--------|-----|-----|
| `0` | 0 | 0 | No spacing |
| `1` | 4 | 0.25 | Tight spacing |
| `2` | 8 | 0.5 | Small spacing |
| `3` | 12 | 0.75 | Medium-small spacing |
| `4` | 16 | 1 | Standard spacing |
| `5` | 20 | 1.25 | Medium spacing |
| `6` | 24 | 1.5 | Medium-large spacing |
| `8` | 32 | 2 | Large spacing |
| `10` | 40 | 2.5 | Extra large spacing |
| `12` | 48 | 3 | Section spacing |
| `16` | 64 | 4 | Hero spacing |

### Typography Scale (Apple-style)
| Token | Weight | Size | Line Height | Letter Spacing |
|-------|--------|------|-------------|----------------|
| `display` | 800 | 40px | 1.1 | -0.04em |
| `h1` | 800 | 28px | 1.2 | -0.02em |
| `h2` | 700 | 22px | 1.3 | -0.015em |
| `h3` | 600 | 20px | 1.4 | -0.01em |
| `body` | 400 | 17px | 1.4 | -0.022em |
| `caption` | 400 | 13px | 1.4 | -0.008em |
| `label` | 600 | 13px | 1.3 | 0.06em |

### Border Radius System
| Token | Pixels | Use |
|-------|--------|-----|
| `sm` | 8px | Small buttons |
| `base` | 12px | Inputs, small cards |
| `lg` | 16px | Standard cards |
| `xl` | 24px | Large cards, modals |
| `2xl` | 32px | Sheets, large modals |
| `full` | 9999px | Pills, badges |

### Elevation System
| Level | Shadow |
|-------|--------|
| `1` | `0 1px 3px rgba(0,0,0,0.1)` |
| `2` | `0 4px 6px rgba(0,0,0,0.1)` |
| `3` | `0 10px 15px rgba(0,0,0,0.1)` |
| `4` | `0 20px 25px rgba(0,0,0,0.1)` |
| `5` | `0 25px 50px rgba(0,0,0,0.12)` |

### Motion System
| Token | Duration | Easing |
|-------|----------|--------|
| `fast` | 150ms | cubic-bezier(0.2, 0.8, 0.2, 1) |
| `normal` | 250ms | cubic-bezier(0.2, 0.8, 0.2, 1) |
| `slow` | 400ms | cubic-bezier(0.2, 0.8, 0.2, 1) |
| `spring` | 300ms | cubic-bezier(0.34, 1.56, 0.64, 1) |

---

## Tasks Status

### Phase 1: Design System Architecture - IN PROGRESS

#### Completed
- [x] Color palette definition (semantic tokens)
- [x] Spacing scale (4px-based)
- [x] Typography scale
- [x] Border radius system
- [x] Elevation/shadow system
- [x] Motion system

#### In Progress
- [ ] Design token files (CSS variables, Kotlin ColorScheme, etc.)
- [ ] Component library foundation

#### Pending
- [ ] Button component variants
- [ ] Card component
- [ ] Input component
- [ ] Navigation component
- [ ] Toast/Notification component
- [ ] Modal/Dialog component
- [ ] Sheet component
- [ ] Loading states
- [ ] Empty states
- [ ] Error states

### Phase 2: Android Redesign - PENDING
- [ ] Complete Material 3 ColorScheme
- [ ] Typography implementation
- [ ] Button components
- [ ] Card components
- [ ] Navigation components
- [ ] Animation system
- [ ] Haptic feedback implementation

### Phase 3: Web Redesign - PENDING
- [ ] Component library implementation
- [ ] Dashboard layout polish
- [ ] Authentication pages
- [ ] Landing page
- [ ] Profile pages
- [ ] Inbox experience

### Phase 4: UX Improvements - PENDING
- [ ] Onboarding flow
- [ ] Navigation structure
- [ ] Gesture controls
- [ ] Keyboard shortcuts
- [ ] Accessibility audit

### Phase 5: Polish & Production - PENDING
- [ ] Performance optimization
- [ ] Accessibility compliance
- [ ] Dark mode refinement
- [ ] Responsive design audit
- [ ] Cross-platform consistency

---

## Current State Analysis

### Strengths
1. **Existing Foundation** - Good base structure with Next.js 15, Android Compose
2. **Design System** - Basic color palette exists, semantic tokens defined
3. **Animation** - Framer Motion integrated, framer-motion already in use
4. **Typography** - System font stack in place, good font smoothing
5. **Landing Page** | Already polished with good copy and structure
6. **Inbox Page** | Extensive feature set with share-to-social capabilities

### Areas for Improvement
1. **Component Library** - Need standardized component system
2. **Android UI** - Basic implementation, needs Material 3 polish
3. **Web Components** - Need reusable component library
4. **Accessibility** - Need comprehensive audit
5. **Performance** | Need optimization pass
6. **Cross-Platform Consistency** | Need design system enforcement

---

## Design Decisions

### Typography Choice
**Decision:** Use system font stack (`-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif`)

**Rationale:** 
- Native feel on each platform
- Optimal legibility
- No font loading delay
- Consistent with platform conventions

### Color Approach
**Decision:** Semantic token system with CSS custom properties

**Rationale:**
- Easy theming (dark/light)
- Consistent color usage
- Maintainable color palette
- Scoped to specific uses

### Spacing System
**Decision:** 4px-based scale

**Rationale:**
- Mathematically consistent
- Easy to remember
- Works with 8px grids
- Flexible for all use cases

### Motion System
**Decision:** Standardized timing functions (cubic-bezier)

**Rationale:**
- Consistent feel across interactions
- Apple-quality animations
- Performance optimized
- Intentional rather than decorative

---

## Architecture Decisions

### Design Tokens
Design tokens will be stored in:
- **Web:** `web/src/lib/design-tokens.ts` and `web/src/app/globals.css`
- **Android:** `android/app/src/main/java/app/aqa/ui/theme/DesignTokens.kt`

### Component Library
- **Web:** `web/src/components/ui/` with subdirectories
- **Android:** `android/app/src/main/java/app/aqa/ui/components/`

### State Management
- **Web:** Zustand for global state, React Query for server state
- **Android:** ViewModels with StateFlow/State

---

## Known Issues

| Issue | Severity | Status | Fix |
|-------|----------|--------|-----|
| None tracked | - | - | - |

---

## Metrics & Success Criteria

### Design Quality
- [ ] All UI follows design system
- [ ] Consistent spacing across all screens
- [ ] Unified color vocabulary
- [ ] Consistent typography

### User Experience
- [ ] All flows are 3 taps or fewer
- [ ] No unnecessary friction
- [ ] Clear visual hierarchy
- [ ] Predictable interactions

### Technical
- [ ] 90+ Lighthouse score
- [ ] 60fps animations
- [ ] WCAG 2.1 AA compliance
- [ ] Zero a11y violations

### Cross-Platform
- [ ] Consistent behavior across platforms
- [ ] Platform-appropriate patterns
- [ ] Shared design system

---

## Next Session Starting Point

### Immediate Next Steps (When resuming)

1. **Create Design Token Files**
   - Create `web/src/lib/design-tokens.ts` with all semantic tokens
   - Update `web/src/app/globals.css` with token definitions
   - Create `android/app/src/main/java/app/aqa/ui/theme/DesignTokens.kt`

2. **Build Component Library**
   - Button (primary, secondary, outline, ghost, danger, link)
   - Card (default, hover, pressed states)
   - Input (text, email, password, textarea)
   - Label
   - Avatar
   - Badge
   - Separator
   - Skeleton loaders

3. **Update Existing Components**
   - Refactor `web/src/app/(auth)/login/page.tsx` to use new tokens
   - Refactor `web/src/app/(auth)/register/page.tsx`
   - Refactor `web/src/app/(dashboard)/inbox/page.tsx`

4. **Android Component Updates**
   - Create reusable button composable
   - Create card composable
   - Update `LoginScreen.kt` with new theme

### Files to Reference
- `REDESIGN-MANIFEST.md` (this file)
- `web/src/app/globals.css` (current CSS)
- `web/tailwind.config.ts` (Tailwind config)
- `android/app/src/main/java/app/aqa/ui/theme/Theme.kt` (Android theme)
- `android/app/src/main/java/app/aqa/ui/theme/Type.kt` (Android typography)

### Design System Reference (Quick Lookup)

| Use Case | Token |
|----------|-------|
| Primary button background | `--primary` |
| Primary button text | `--primary-foreground` |
| Card background (light) | `--surface-primary` |
| Card background (dark) | `--surface-primary` (dark mode) |
| Body text | `--text-primary` |
| Helper text | `--text-secondary` |
| Border | `--border` |
| Card hover shadow | `0 12px 40px -8px rgba(0,0,0,0.12)` |
| Page padding | `--space-6` (24px) |
