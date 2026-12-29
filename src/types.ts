/**
 * Prop contracts for the resources components.
 *
 * The catalog is sectioned: the page renders a heading per section and a grid
 * of tiles under it. Every user-facing string arrives via `labels` and every
 * derived value via `formatters`; only `ResourcesPageConnected` fetches.
 */
import type { ReactNode } from 'react';
import type {
  Resource,
  ResourceSectionWithResources,
} from '@sudobility/resources_client';

export type { Resource, ResourceSectionWithResources };

export interface ResourcesPageLabels {
  /** Heading above the whole page. Pass '' to suppress it. */
  title: string;
  /** Shown (muted, centered) when there are no sections. */
  empty: string;
  /** Title of the error alert. */
  errorTitle: string;
  /** Accessible name of the loading indicator. Default `'Loading'`. */
  loading?: string;
  /** Accessible label for a tile's open action, given the resource title. */
  openAriaLabel?: (title: string) => string;
}

export interface ResourcesPageFormatters {
  /** Short domain label under each tile, e.g. "musictheory.net". */
  shortenDomain: (url: string) => string;
}

export interface ResourceTileProps {
  resource: Resource;
  shortenDomain: (url: string) => string;
  /**
   * Side-effect on open (analytics), called before the URL opens. The tile
   * opens `resource.url` itself: a new tab on the web, the system browser on
   * React Native.
   */
  onClick?: (resource: Resource) => void;
  openAriaLabel?: (title: string) => string;
  /** Test seam: the platform's `openUrl` from `@sudobility/ui/components`. */
  openUrl?: (url: string) => Promise<void>;
}

export interface ResourcesPageProps {
  sections: ResourceSectionWithResources[];
  isLoading: boolean;
  error: string | null;
  labels: ResourcesPageLabels;
  formatters: ResourcesPageFormatters;
  /** Optional side-effect when a tile is opened (analytics). */
  onResourceClick?: (resource: Resource) => void;
  /** Overrides the default empty state. */
  emptyStateComponent?: ReactNode;
  className?: string;
  /** Test seam: the platform's `openUrl` from `@sudobility/ui/components`. */
  openUrl?: (url: string) => Promise<void>;
}

/** @deprecated `@sudobility/resources_pages_rn` name: use `ResourcesPageLabels`. */
export type ResourcesScreenLabels = ResourcesPageLabels;
/** @deprecated `@sudobility/resources_pages_rn` name: use `ResourcesPageFormatters`. */
export type ResourcesScreenFormatters = ResourcesPageFormatters;
