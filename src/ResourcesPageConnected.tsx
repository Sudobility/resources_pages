/**
 * @fileoverview Connected resources page: reads the sectioned catalog from
 * resources_client's `useResources` (the host must have called
 * `initializeResources`) and renders the presentational ResourcesPage.
 */
import { useResources, shortenDomain } from '@sudobility/resources_client';
import { ResourcesPage } from './ResourcesPage';
import type {
  Resource,
  ResourcesPageFormatters,
  ResourcesPageLabels,
} from './types';

export interface ResourcesPageConnectedProps {
  /** Locale to load, usually the app's current UI language. Falls back to en upstream. */
  locale: string;
  labels: ResourcesPageLabels;
  /** Override the domain formatter; defaults to the client's shortenDomain. */
  formatters?: Partial<ResourcesPageFormatters>;
  /** Side-effect before a resource opens (analytics); the open still happens. */
  onResourceClick?: (resource: Resource) => void;
  /** @deprecated `@sudobility/resources_pages_rn` name: use `onResourceClick`. */
  onResourcePress?: (resource: Resource) => void;
  className?: string;
  /** Test seam: the platform's `openUrl` from `@sudobility/ui/components`. */
  openUrl?: (url: string) => Promise<void>;
}

export function ResourcesPageConnected({
  locale,
  labels,
  formatters,
  onResourceClick,
  onResourcePress,
  className,
  openUrl,
}: ResourcesPageConnectedProps) {
  const { sections, isLoading, error } = useResources(locale);
  const onClick = onResourceClick ?? onResourcePress;
  return (
    <ResourcesPage
      sections={sections}
      isLoading={isLoading}
      error={error?.message ?? null}
      labels={labels}
      formatters={{ shortenDomain, ...formatters }}
      onResourceClick={onClick}
      className={className}
      openUrl={openUrl}
    />
  );
}

/** @deprecated `@sudobility/resources_pages_rn` name: use `ResourcesPageConnected`. */
export const ResourcesScreenConnected = ResourcesPageConnected;
/** @deprecated `@sudobility/resources_pages_rn` name: use `ResourcesPageConnectedProps`. */
export type ResourcesScreenConnectedProps = ResourcesPageConnectedProps;
