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
    ...overrides,
  };
}

const tile = () => screen.getByRole('link', { name: 'Open Learn Theory' });

describe('ResourcesPage', () => {
  it('shows the loading indicator, labelled', () => {
    render(<ResourcesPage {...base({ isLoading: true })} />);
    expect(screen.getByRole('status').getAttribute('aria-label')).toBe(
      'Loading'
    );
  });

  it('names the loading indicator with labels.loading', () => {
    render(
      <ResourcesPage
        {...base({ isLoading: true, labels: { ...labels, loading: 'Chargement' } })}
      />
    );
    expect(screen.getByRole('status').getAttribute('aria-label')).toBe(
      'Chargement'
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
      screen.getByRole('link', { name: 'Ouvrir Learn Theory' })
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
    expect(screen.getAllByRole('link')).toHaveLength(1);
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

  it('is a real link that opens the resource in a new tab', () => {
    render(<ResourcesPage {...base({ sections })} />);
    const link = tile();
    expect(link.tagName).toBe('A');
    expect(link.getAttribute('href')).toBe('https://www.musictheory.net/lessons');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('runs onResourceClick on a click and lets the link navigate', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    const onResourceClick = vi.fn();
    render(<ResourcesPage {...base({ sections, onResourceClick })} />);
    // `true`: the click was not cancelled, so the browser follows the link.
    expect(fireEvent.click(tile())).toBe(true);
    expect(onResourceClick).toHaveBeenCalledTimes(1);
    expect(onResourceClick).toHaveBeenCalledWith(resource);
    // The anchor navigates; nothing opens a window by script.
    expect(open).not.toHaveBeenCalled();
    open.mockRestore();
  });

  it('is a link without an onResourceClick', () => {
    render(<ResourcesPage {...base({ sections })} />);
    expect(fireEvent.click(tile())).toBe(true);
  });

  it('truncates the title and domain to one line, the description to two', () => {
    render(<ResourcesPage {...base({ sections })} />);
    const style = (text: string) => screen.getByText(text).style;
    expect(style('Learn Theory').whiteSpace).toBe('nowrap');
    expect(style('Learn Theory').textOverflow).toBe('ellipsis');
    expect(style('musictheory.net').whiteSpace).toBe('nowrap');
    expect(style('Music theory basics').webkitLineClamp).toBe('2');
  });

  it('lays the tiles out 1 / 2 / 3 columns by width', () => {
    const view = render(<ResourcesPage {...base({ sections })} />);
    const grid = view.container.querySelector('.grid');
    expect(grid?.className).toContain('grid-cols-1');
    expect(grid?.className).toContain('md:grid-cols-2');
    expect(grid?.className).toContain('lg:grid-cols-3');
  });
});
