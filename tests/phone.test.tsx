/**
 * The page as React Native on iOS resolves it: `UI_PLATFORM` is 'ios'. The
 * components are the web ones (jsdom); what is checked is the page's own
 * behaviour, which is the same code on every platform. The React Native
 * components themselves are tested in `@sudobility/components-rn`, and the
 * page in the RN apps' own tests.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

vi.mock('@sudobility/ui', () => ({ UI_PLATFORM: 'ios' }));

import { ResourcesPage } from '../src';
import { formatters, labels, resource, sections } from './fixtures';

afterEach(cleanup);

describe('ResourcesPage on a phone', () => {
  it('lists the tiles as links and runs the side-effect on a tap', () => {
    const onResourceClick = vi.fn();
    render(
      <ResourcesPage
        sections={sections}
        isLoading={false}
        error={null}
        labels={{ ...labels, title: '' }}
        formatters={formatters}
        onResourceClick={onResourceClick}
      />
    );
    expect(screen.queryByText('Resources')).toBeNull();
    expect(screen.getByText('Sheet music')).toBeTruthy();
    const tile = screen.getByRole('link', { name: 'Open Learn Theory' });
    expect(tile.getAttribute('href')).toBe(resource.url);
    expect(fireEvent.click(tile)).toBe(true);
    expect(onResourceClick).toHaveBeenCalledWith(resource);
  });

  it('shows the error, loading and empty states', () => {
    const view = render(
      <ResourcesPage
        sections={[]}
        isLoading
        error='Network down'
        labels={{ ...labels, loading: 'Chargement' }}
        formatters={formatters}
      />
    );
    expect(screen.getByRole('alert').textContent).toContain('Network down');
    expect(screen.getByRole('status').getAttribute('aria-label')).toBe(
      'Chargement'
    );
    expect(screen.queryByText('No resources yet')).toBeNull();
    view.unmount();

    render(
      <ResourcesPage
        sections={[]}
        isLoading={false}
        error={null}
        labels={labels}
        formatters={formatters}
      />
    );
    expect(screen.getByText('No resources yet')).toBeTruthy();
  });
});
