# resources_pages (`@sudobility/resources_pages`)

> **Git policy — never auto-commit or auto-push.** Run `git commit`, `git push`,
> or publish only when the user explicitly asks in that turn.

The resources catalog page (a grid of tiles linking to helper resources), for
web and React Native apps from one source. `README.md` shows how an app wires
it. It replaced `resources_pages_rn` (plan `sudobility/plans/ui.md`,
decision 20, as `mcp_pages` did in phase 1c).

- **Import UI only from `@sudobility/ui` and `@sudobility/ui/components`**:
  no `react-dom`, `react-native`, `@sudobility/components(-rn)`,
  `@sudobility/design`, DOM element (`<div>`, `<a>`), `window` or
  `navigator` (eslint and `tests/design-system.test.ts` enforce it). The
  contract types (`ui/src/components/contract.ts`) are what both platforms
  accept, so a typecheck here is the check for both. Need something the
  contract lacks? Add it to `@sudobility/components` and
  `@sudobility/components-rn`, regenerate the contract in `ui`, never a
  platform file here. Non-UI libraries (`@sudobility/resources_client`,
  `@sudobility/types`) are imported directly.
- Behavior that differs by device is a branch on `UI_PLATFORM` or a
  capability, in the same file. Today none is needed: the grid is one column
  on a phone (`Grid`'s default) and `sm:`/`lg:` columns on the web.
- **Two tiers.** Presentational `ResourcesPage` / `ResourceTile` (data, state,
  copy via `labels`, formatting via `formatters`); connected
  `ResourcesPageConnected` (calls `resources_client`'s `useResources`).
  Loading / empty / error / content render as four independent blocks.
- **A tile opens itself.** It is a `Pressable` card (announced as a button:
  the contract has no role prop); a press runs `onClick` (analytics) first, then the platform's
  `openUrl` (new tab on web, system browser on RN). `openUrl` is a prop only
  as a test seam.
- Colors are the theme's semantic classes only (`text-foreground`,
  `text-muted-foreground`, `bg-card`, `border-border`, `bg-muted`) or the
  components' `color` props. Never a palette class such as `gray-600`. The
  tile also overrides the palette `dark:` classes that Image/Text bring from
  the design system; keep those overrides.
- Deprecated `resources_pages_rn` names (`ResourcesScreenConnected`,
  `onResourcePress`, `ResourcesScreen*` types) are aliases; remove them once
  no RN app uses them.
- Before `@sudobility/ui` is published, test against the sibling working
  trees: build them, then from `~/projects`
  `ui/scripts/dev-sync.sh mail_box_components,mail_box_components_rn,ui resources_pages`.
  A `bun install` here replaces the copies (and fails while `@sudobility/ui`
  is unpublished).
- Build is plain `tsc`; styling is Tailwind class names the host app compiles
  (NativeWind on React Native, which reads `src` through the `react-native`
  condition). Keep `src` in `files`.
- The shared `Alert` already has `role="alert"`; do not wrap it in another.

    bun run test:unit   # vitest (never `bun test`)
    bun run verify      # typecheck + lint + test:unit + build
