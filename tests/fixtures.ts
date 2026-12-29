import type {
  ResourcesPageLabels,
  ResourcesPageFormatters,
  ResourceSectionWithResources,
} from '../src';

export const labels: ResourcesPageLabels = {
  title: 'Resources',
  empty: 'No resources yet',
  errorTitle: 'Error',
};

export const formatters: ResourcesPageFormatters = {
  shortenDomain: url => url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0],
};

export const sections: ResourceSectionWithResources[] = [
  {
    id: 's1',
    title: 'Sheet music',
    sortOrder: 0,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    resources: [
      {
        id: 'a',
        title: 'Learn Theory',
        text: 'Music theory basics',
        iconUrl: 'https://example.com/favicon.png',
        url: 'https://www.musictheory.net/lessons',
        sortOrder: 0,
        enabled: true,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
    ],
  },
];

export const resource = sections[0].resources[0];
