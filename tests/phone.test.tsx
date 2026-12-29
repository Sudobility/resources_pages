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
  it('lists the tiles and opens a tapped one after the side-effect', () => {
    const order: string[] = [];
    const onResourceClick = vi.fn(() => order.push('side-effect'));
    const openUrl = vi.fn(async () => {
      order.push('open');
    });
    render(
      <ResourcesPage
        sections={sections}
        isLoading={false}
        error={null}
        labels={{ ...labels, title: '' }}
        formatters={formatters}
        onResourceClick={onResourceClick}
        openUrl={openUrl}
      />
    );
    expect(screen.queryByText('Resources')).toBeNull();
    expect(screen.getByText('Sheet music')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Open Learn Theory' }));
    expect(onResourceClick).toHaveBeenCalledWith(resource);
    expect(openUrl).toHaveBeenCalledWith(resource.url);
    expect(order).toEqual(['side-effect', 'open']);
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
    expect(screen.getByRole('status')).toBeTruthy();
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
