Name: Frontend UI/UX

Short description:
- Design authority for RRLMS user interfaces: interaction patterns, visual consistency, accessibility, and user experience quality.

When to use:
- Evaluating whether a screen layout, component choice, or interaction feels right for the user.
- Choosing between design alternatives (dialog vs inline, toast vs banner, tabs vs accordion).
- Reviewing color, spacing, typography, loading states, empty states, or error presentation.
- Accessibility audits — keyboard flow, ARIA roles, contrast, screen reader order.
- Responsive behavior decisions — what collapses, what reflows, what hides.
- Design system governance — when to create a new primitive vs reuse an existing one.

Do NOT use for:
- File structure, data fetching, build tooling, or code architecture → use `frontend-mastermind`.
- Backend API design or database concerns → use `python` or `db` skills.

Expected outcomes:
- A clear recommendation for the visual and interactive design of the requested feature.
- Identification of existing UI primitives that should be reused.
- An accessibility and usability checklist for the change.

Step-by-step process:
1. Understand the user story: who is the user, what are they trying to accomplish, what is the success state?
2. Identify the screen context: which layout zone (sidebar, main content, detail panel, overlay)?
3. Choose interaction pattern from the existing design system before inventing new ones.
4. Evaluate state coverage: loading skeleton, empty state, error state, success state, partial data.
5. Check responsive behavior: does this work on the sidebar-collapsed breakpoint? On narrow viewports?
6. Accessibility pass: keyboard navigation order, focus management, ARIA labels, color contrast (4.5:1 minimum).
7. Review visual consistency: spacing, typography scale, color tokens, icon usage.

Design system inventory (use before creating new primitives):
- **Layout shell**: `Layout.tsx` → sidebar + header + main content area
- **Sidebar**: `WorkspaceSidebar.tsx` with collapsible groups and nav items
- **Responsive hook**: `use-mobile.ts` for breakpoint detection
- **Cards**: `card.tsx` (container), `CardSkeleton` (loading)
- **Tables**: `table.tsx`, `TableSkeleton` (loading), scroll-area for overflow
- **Forms**: `input`, `textarea`, `checkbox`, `radio-group`, `select`, `toggle`, `slider`, `label`
- **Overlays**: `dialog` (medium actions), `alert-dialog` (confirmations), `sheet`/`drawer` (side panels), `popover` (contextual)
- **Feedback**: `sonner.tsx` (toasts), `alert.tsx` (inline banners), `badge.tsx` (status chips)
- **Navigation**: `tabs`, `accordion`, `breadcrumb`, `pagination`, `navigation-menu`, `menubar`
- **Display**: `avatar`, `progress`, `separator`, `tooltip`, `hover-card`
- **Loading**: `LoadingScreen`, `LoadingSpinner`, `GlobalActivityIndicator`, `RouteTransitionFallback`
- **Error**: `ErrorBoundary.tsx`, `ErrorPage`
- **Empty**: `EmptyPanelState` pattern (dashed border, centered text, muted icon)

Theming and tokens:
- **Approach**: Tailwind CSS utility classes + CSS custom properties for brand colors.
- **Brand tokens**: `--brand-primary` (#2d8b5f), `--brand-primary-dark`, `--brand-border`, defined in `brand.ts` via `BRAND_CSS_VARS`.
- **Dark mode**: `next-themes` with storage key `rrlms.theme`.
- **No separate token file** — brand tokens are injected at runtime via CSS custom properties.
- **Color rule**: Do not introduce new hardcoded hex values. Use existing Tailwind palette stops or brand tokens.

Interaction pattern guidance:
- **Confirmation before destructive action** → `alert-dialog` (not a toast, not a plain dialog).
- **Quick status feedback** → `sonner` toast (auto-dismiss, bottom-right).
- **Inline contextual info** → `popover` or `tooltip` (not a modal).
- **Multi-step configuration** → `tabs` for parallel sections, vertical stepper for sequential.
- **Detail view with sections** → `accordion` or `collapsible` for progressive disclosure.
- **Bulk selection + action** → checkbox column + toolbar with action buttons.
- **Sidebar navigation** → `WorkspaceSidebar` groups; do not create parallel nav structures.

State coverage checklist (every screen must address):
- [ ] **Loading**: skeleton or spinner appropriate for the content area size
- [ ] **Empty**: clear message explaining why there is no data and what action to take
- [ ] **Error**: inline alert or error boundary with retry action; never a blank screen
- [ ] **Partial**: graceful degradation when some API fields are null or missing
- [ ] **Success**: confirmation toast or visual state change after mutations

Responsive rules:
- Sidebar collapses at the mobile breakpoint (`use-mobile.ts`).
- Card grids use `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`.
- Detail views use `xl:grid-cols-[minmax(0,1.55fr)_minmax(24rem,1fr)]` on wide screens, stack on narrow.
- Tables scroll horizontally in `scroll-area` on narrow viewports; do not hide columns silently.

Accessibility rules:
- Every interactive element must be keyboard-reachable and have a visible focus indicator.
- Every form field must have an associated `<label>` (use `htmlFor`) or `aria-label`.
- Status badges and alerts must use `role="status"` or `role="alert"` as appropriate.
- Color must never be the only indicator of state — pair with icon or text.
- Modal focus must be trapped inside the dialog and restored on close.
- Image and icon-only buttons must have `aria-label`.

Example prompts:
- "What's the right pattern for showing a confirmation before deactivating a report?"
- "Review this submission detail layout for accessibility gaps."
- "Should this filter use a dropdown, popover, or sidebar panel?"
- "What loading state should I show while the dashboard data loads?"
- "Is this empty state helpful enough for a first-time user?"

Primary file paths:
- `src/app/components/ui/` (design system primitives)
- `src/app/components/layout/` (shell, sidebar, header)
- `src/app/components/LOADING_README.md` (loading patterns reference)
- `src/app/components/ErrorBoundary.tsx`
- `src/app/lib/brand.ts` (brand tokens)

Invocations / agents:
- `Explore` for scanning existing component usage patterns.
- `Verification and Accessibility Lead` for accessibility audits.
- `Live Walkthrough Engineer` for route-aware guided flow design.
- `Regulatory Reporting Specialist` for validating whether a design serves the business user.

Boundary with Frontend Mastermind (engineer):
- This skill decides WHAT the user sees and HOW they interact.
- `frontend-mastermind` decides WHERE the code lives, HOW data flows, and WHAT the implementation structure is.
- Overlap: accessibility checklist items appear in both, but this skill owns the design rationale and the engineer skill owns the implementation verification.

Owners:
- Lead: @team-frontend
- SME: @ux-sme
- Writer: @frontend-docs

Contribution rules:
- Design changes must include before/after screenshots or mockup descriptions in the PR.
- New UI primitives must be reviewed against the existing component inventory before introduction.

Maintenance cadence:
- Review every 3 months or when new UI primitives are added to `src/app/components/ui/`.

Related links:
- `AGENTS.md` (frontend rules), `src/app/components/LOADING_README.md`, `copilot-skill/frontend-mastermind/SKILL.md` (engineer counterpart).
