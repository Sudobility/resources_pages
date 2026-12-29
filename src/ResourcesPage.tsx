/**
 * @fileoverview The resources page: a heading per section, each over a grid
 * of tiles linking to a helper resource. Presentational: data, state, copy
 * and formatters all arrive via props. Loading / empty / error / content
 * render as four independent blocks.
 *
 * One source for web and React Native, built only from
 * `@sudobility/ui/components`. The grid is one column on a phone and grows to
 * two and three columns on wider web viewports. It does not scroll: place it
 * in the app's scrolling screen (on React Native, a `ScrollView`).
 */
import {
  Alert,
  Column,
  Grid,
  Heading,
  Row,
  Spinner,
  Text,
} from '@sudobility/ui/components';
import { ResourceTile } from './ResourceTile';
import type { ResourcesPageProps } from './types';

export function ResourcesPage({
  sections,
  isLoading,
  error,
  labels,
  formatters,
  onResourceClick,
  emptyStateComponent,
  className,
  openUrl,
}: ResourcesPageProps) {
  return (
    <Column spacing='none' className={className}>
      {labels.title !== '' && (
        <Heading level={1} size='2xl' weight='bold' className='mb-6'>
          {labels.title}
        </Heading>
      )}

      {error ? (
        <Alert
          variant='error'
          title={labels.errorTitle}
          description={error}
          className='mb-6'
        />
      ) : null}

      {isLoading && (
        <Row spacing='none' justify='center' className='py-12'>
          <Spinner loadingText={labels.loading ?? 'Loading'} />
        </Row>
      )}

      {!isLoading &&
        sections.length === 0 &&
        (emptyStateComponent ?? (
          <Text color='muted' align='center' className='py-8'>
            {labels.empty}
          </Text>
        ))}

      {!isLoading &&
        sections.map(section => (
          <Column key={section.id} spacing='none' className='mb-10'>
            {section.title !== '' && (
              <Heading level={2} size='xl' weight='semibold' className='mb-4'>
                {section.title}
              </Heading>
            )}
            <Grid gap='md' className='sm:grid-cols-2 lg:grid-cols-3'>
              {section.resources.map(resource => (
                <ResourceTile
                  key={resource.id}
                  resource={resource}
                  shortenDomain={formatters.shortenDomain}
                  onClick={onResourceClick}
                  openAriaLabel={labels.openAriaLabel}
                  openUrl={openUrl}
                />
              ))}
            </Grid>
          </Column>
        ))}
    </Column>
  );
}
