import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const mockUseResources = vi.fn();
vi.mock('@sudobility/resources_client', () => ({
  useResources: (...args: unknown[]) => mockUseResources(...args),
  // Reduced to what the spec needs to tell it apart from an override.
  shortenDomain: (url: string) => `client:${new URL(url).hostname}`,
}));

import { ResourcesPageConnected, ResourcesScreenConnected } from '../src';
import { labels, resource, sections } from './fixtures';

afterEach(cleanup);

function givenResources(overrides = {}) {
  mockUseResources.mockReturnValue({
    sections,
    isLoading: false,
    error: null,
    ...overrides,
  });
}

const tile = () => screen.getByRole('link', { name: /Learn Theory/ });

describe('ResourcesPageConnected', () => {
  beforeEach(() => vi.clearAllMocks());

  it('loads the catalog for the given locale and renders it', () => {
    givenResources();
    render(<ResourcesPageConnected locale='fr' labels={labels} />);
    expect(mockUseResources).toHaveBeenCalledWith('fr');
    expect(screen.getByText('Resources')).toBeTruthy();
    expect(screen.getByText('Sheet music')).toBeTruthy();
    expect(screen.getByText('Learn Theory')).toBeTruthy();
  });

  it("formats the domain with the client's shortenDomain by default", () => {
    givenResources();
    render(<ResourcesPageConnected locale='en' labels={labels} />);
    expect(screen.getByText('client:www.musictheory.net')).toBeTruthy();
  });

  it('lets the host override the domain formatter', () => {
    givenResources();
    render(
      <ResourcesPageConnected
        locale='en'
        labels={labels}
        formatters={{ shortenDomain: () => 'custom.example' }}
      />
    );
    expect(screen.getByText('custom.example')).toBeTruthy();
    expect(screen.queryByText('client:www.musictheory.net')).toBeNull();
  });

  it('shows the loading and empty states the hook reports', () => {
    givenResources({ sections: [], isLoading: true });
    const loading = render(
      <ResourcesPageConnected locale='en' labels={labels} />
    );
    expect(screen.getByRole('status')).toBeTruthy();
    loading.unmount();

    givenResources({ sections: [] });
    render(<ResourcesPageConnected locale='en' labels={labels} />);
    expect(screen.getByText('No resources yet')).toBeTruthy();
  });

  it("shows the hook's error message under the error title", () => {
    givenResources({ sections: [], error: new Error('Network down') });
    render(<ResourcesPageConnected locale='en' labels={labels} />);
    expect(screen.getByRole('alert').textContent).toContain('Network down');
  });

  it('links the tile to the resource and runs onResourceClick on a click', () => {
    givenResources();
    const onResourceClick = vi.fn();
    render(
      <ResourcesPageConnected
        locale='en'
        labels={labels}
        onResourceClick={onResourceClick}
      />
    );
    expect(tile().getAttribute('href')).toBe(
      'https://www.musictheory.net/lessons'
    );
    // `true`: the click was not cancelled, so the link navigates.
    expect(fireEvent.click(tile())).toBe(true);
    expect(onResourceClick).toHaveBeenCalledTimes(1);
    expect(onResourceClick).toHaveBeenCalledWith(resource);
  });

  it('passes labels.openAriaLabel through to the tiles', () => {
    givenResources();
    render(
      <ResourcesPageConnected
        locale='en'
        labels={{ ...labels, openAriaLabel: title => `Abrir ${title}` }}
      />
    );
    expect(screen.getByRole('link', { name: 'Abrir Learn Theory' })).toBeTruthy();
  });
});

describe('ResourcesScreenConnected (deprecated RN name)', () => {
  it('is ResourcesPageConnected, and takes onResourcePress', () => {
    expect(ResourcesScreenConnected).toBe(ResourcesPageConnected);
    givenResources();
    const onResourcePress = vi.fn();
    render(
      <ResourcesScreenConnected
        locale='en'
        labels={labels}
        onResourcePress={onResourcePress}
      />
    );
    expect(fireEvent.click(tile())).toBe(true);
    expect(onResourcePress).toHaveBeenCalledWith(resource);
  });
});
