# @sudobility/resources_pages

UI for the Sudobility **resources catalog** — a heading per section over a
grid of tiles, each showing an icon, title, description and shortened domain,
linking out to a helper resource — for **web and React Native apps alike**:
one source, built only from `@sudobility/ui/components`, which resolves to
`@sudobility/components` on web and `@sudobility/components-rn` on React
Native. Every color is one of the theme's semantic classes, so the page
follows the app's theme and dark mode.

Peers: `react`, `@sudobility/ui`, `@sudobility/resources_client` and
`@sudobility/types`, plus what `@sudobility/ui/components` needs on the
platform: `@sudobility/components` and `@sudobility/design` on web;
`@sudobility/components-rn`, `react-native` and `nativewind` on React Native.
It replaces `@sudobility/resources_pages_rn`.

## Setup in a web app

1. Add the package to Tailwind's `content` so its classes are generated:

   ```js
   './node_modules/@sudobility/resources_pages/dist/**/*.js',
   ```

2. Call `initializeResources` (from `@sudobility/resources_client`) at start-up,
   then render the connected page:

   ```tsx
   import { ResourcesPageConnected } from '@sudobility/resources_pages';

   <ResourcesPageConnected
     locale={i18n.language}
     labels={{ title: 'Resources', empty: 'Nothing here yet', errorTitle: 'Error' }}
     onResourceClick={r => track('resource_open', r.id)}
   />;
   ```

## Setup in a React Native app

1. Add `'./node_modules/@sudobility/resources_pages/{src,dist}/**/*.{js,ts,tsx}'`
   to Tailwind's `content` (NativeWind).
2. Put the page in a scrolling screen. It does not scroll by itself:

   ```tsx
   <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 16 }}>
     <ResourcesPageConnected locale={i18n.language} labels={labels} />
   </ScrollView>
   ```

## Behavior

- A tile is a link card: on web a real `<a href target="_blank"
  rel="noopener noreferrer">` (middle-click, open-in-new-tab and copy-link
  work), on React Native a `Pressable` announced as a link that opens the URL
  in the system browser. A press calls `onResourceClick` / `onClick` first,
  then the link opens.
- The grid is one column below 768px wide, two from 768px (`md`) and three
  from 1024px (`lg`), on web and on tablets alike.
- `labels.title` or a section title passed as `''` is not shown;
  `labels.openAriaLabel(title)` names each tile (default `Open <title>`);
  `labels.loading` names the loading indicator (default `Loading`).
- `emptyStateComponent` replaces the default empty text.

## Exports

- `ResourcesPage` — presentational page.
- `ResourceTile` — a single tile.
- `ResourcesPageConnected` — fetches via `useResources`.
- Types: `Resource`, `ResourceSectionWithResources`, `ResourcesPageProps`,
  `ResourcesPageLabels`, `ResourcesPageFormatters`, `ResourceTileProps`,
  `ResourcesPageConnectedProps`.
- Deprecated `resources_pages_rn` names: `ResourcesScreenConnected`,
  `ResourcesScreenConnectedProps`, `ResourcesScreenLabels`,
  `ResourcesScreenFormatters`, and the connected page's `onResourcePress`.

## Migrating from `@sudobility/resources_pages_rn`

- Import from `@sudobility/resources_pages`; `ResourcesScreenConnected` is
  `ResourcesPageConnected` (rename when convenient). Same `locale`, `labels`,
  `formatters`, `className`; `onResourcePress` is `onResourceClick`.
- Change the Tailwind `content` path, and any Jest `moduleNameMapper` entry
  for `@sudobility/resources_pages_rn`.
- The presentational `ResourcesScreen` is `ResourcesPage`; its tiles open the
  URL themselves, so `onResourcePress` (required) became the optional
  side-effect `onResourceClick`.

## Commands

    bun run test:unit   # web (tests/pages, tests/connected) and phone (tests/phone)
    bun run verify      # typecheck + lint + test:unit + build
