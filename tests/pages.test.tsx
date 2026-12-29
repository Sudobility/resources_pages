import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ResourcesPage, type ResourcesPageProps } from '../src';
import { formatters, labels, resource, sections } from './fixtures';

afterEach(cleanup);

function base(overrides: Partial<ResourcesPageProps> = {}): ResourcesPageProps {
  return {
    sections: [],
    isLoading: false,
    error: null,
    labels,
    formatters,
    openUrl: vi.fn(async () => undefined),
    ...overrides,
  };
}

const tile = () => screen.getByRole('button', { name: 'Open Learn Theory' });

describe('ResourcesPage', () => {
  it('shows the loading indicator, labelled', () => {
    render(<ResourcesPage {...base({ isLoading: true })} />);
    expect(screen.getByRole('status').getAttribute('aria-label')).toBe(
      'Loading'
    );
  });

  it('shows the empty state when there are no sections', () => {
    render(<ResourcesPage {...base()} />);
    expect(screen.getByText('No resources yet')).toBeTruthy();
  });

  it('shows an error under the error title', () => {
    render(<ResourcesPage {...base({ error: 'boom' })} />);
    const alert = screen.getByRole('alert');
    expect(alert.textContent).toContain('Error');
    expect(alert.textContent).toContain('boom');
  });

  it('renders a section heading and its tiles with domain', () => {
    render(<ResourcesPage {...base({ sections })} />);
    expect(screen.getByText('Resources')).toBeTruthy();
    expect(screen.getByText('Sheet music')).toBeTruthy();
    expect(screen.getByText('Learn Theory')).toBeTruthy();
    expect(screen.getByText('Music theory basics')).toBeTruthy();
    expect(screen.getByText('musictheory.net')).toBeTruthy();
    expect(tile().textContent).toBe(
      'Learn TheoryMusic theory basicsmusictheory.net'
    );
  });

  it('labels a tile with labels.openAriaLabel when given', () => {
    const openAriaLabel = vi.fn((title: string) => `Ouvrir ${title}`);
    render(
      <ResourcesPage
        {...base({ sections, labels: { ...labels, openAriaLabel } })}
      />
    );
    expect(
      screen.getByRole('button', { name: 'Ouvrir Learn Theory' })
    ).toBeTruthy();
    expect(openAriaLabel).toHaveBeenCalledWith('Learn Theory');
  });

  it('shows the whole icon, and a blank slot when there is none', () => {
    const withIcon = render(<ResourcesPage {...base({ sections })} />);
    const icon = withIcon.container.querySelector('img');
    expect(icon?.getAttribute('src')).toBe('https://example.com/favicon.png');
    expect(icon?.className).toContain('object-contain');
    withIcon.unmount();

    const noIcon = render(
      <ResourcesPage
        {...base({
          sections: [{ ...sections[0], resources: [{ ...resource, iconUrl: '' }] }],
        })}
      />
    );
    expect(noIcon.container.querySelector('img')).toBeNull();
    expect(screen.getByText('Learn Theory')).toBeTruthy();
  });

  it('leaves out the description of a resource that has none', () => {
    render(
      <ResourcesPage
        {...base({
          sections: [{ ...sections[0], resources: [{ ...resource, text: '' }] }],
        })}
      />
    );
    expect(screen.queryByText('Music theory basics')).toBeNull();
    expect(tile().textContent).toBe('Learn Theorymusictheory.net');
  });

  it('suppresses the page title and a section title passed as empty', () => {
    render(
      <ResourcesPage
        {...base({
          labels: { ...labels, title: '' },
          sections: [{ ...sections[0], title: '' }],
        })}
      />
    );
    expect(screen.queryByText('Resources')).toBeNull();
    expect(screen.queryByText('Sheet music')).toBeNull();
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });

  it('renders emptyStateComponent in place of the default empty state', () => {
    render(
      <ResourcesPage
        {...base({ emptyStateComponent: <span>Come back later</span> })}
      />
    );
    expect(screen.getByText('Come back later')).toBeTruthy();
    expect(screen.queryByText('No resources yet')).toBeNull();
  });

  it('renders loading, error and content as independent blocks', () => {
    const loading = render(
      <ResourcesPage {...base({ isLoading: true, sections })} />
    );
    expect(screen.queryByText('No resources yet')).toBeNull();
    expect(screen.queryByText('Learn Theory')).toBeNull();
    loading.unmount();

    const errored = render(<ResourcesPage {...base({ error: 'boom', sections })} />);
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.getByText('Learn Theory')).toBeTruthy();
    errored.unmount();

    render(<ResourcesPage {...base({ error: 'boom' })} />);
    expect(screen.getByText('No resources yet')).toBeTruthy();
  });

  it('runs onResourceClick, then opens the URL', () => {
    const order: string[] = [];
    const onResourceClick = vi.fn(() => order.push('side-effect'));
    const openUrl = vi.fn(async () => {
      order.push('open');
    });
    render(
      <ResourcesPage {...base({ sections, onResourceClick, openUrl })} />
    );
    fireEvent.click(tile());
    expect(onResourceClick).toHaveBeenCalledWith(resource);
    expect(openUrl).toHaveBeenCalledWith('https://www.musictheory.net/lessons');
    expect(order).toEqual(['side-effect', 'open']);
  });

  it('opens a new tab with the platform openUrl by default', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    render(<ResourcesPage {...base({ sections, openUrl: undefined })} />);
    fireEvent.click(tile());
    expect(open).toHaveBeenCalledWith(
      'https://www.musictheory.net/lessons',
      '_blank',
      'noopener,noreferrer'
    );
    open.mockRestore();
  });

  it('does not surface a failed open', async () => {
    const openUrl = vi.fn(async () => {
      throw new Error('cannot open');
    });
    render(<ResourcesPage {...base({ sections, openUrl })} />);
    fireEvent.click(tile());
    await Promise.resolve();
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
