/**
 * @fileoverview A single resource tile: a link card showing the icon, title,
 * description and shortened domain.
 *
 * One source for web and React Native, built only from
 * `@sudobility/ui/components`. The tile is a `Pressable` with `href`: on the
 * web a real `<a href target="_blank" rel="noopener noreferrer">` (so
 * middle-click, open-in-new-tab and copy-link work), on a phone a pressable
 * announced as a link that opens the URL in the system browser. A press runs
 * `onClick` (analytics) first, then the link opens. Colors are the theme's
 * semantic classes only.
 */
import {
  Column,
  Image,
  Pressable,
  Row,
  Spacer,
  Text,
} from '@sudobility/ui/components';
import type { ResourceTileProps } from './types';

const TILE_CLASS =
  'w-full min-w-0 rounded-xl border border-border bg-card p-4 no-underline shadow-sm transition-shadow hover:shadow-md active:bg-muted';

export function ResourceTile({
  resource,
  shortenDomain,
  onClick,
  openAriaLabel,
}: ResourceTileProps) {
  return (
    <Pressable
      href={resource.url}
      target='_blank'
      label={
        openAriaLabel ? openAriaLabel(resource.title) : `Open ${resource.title}`
      }
      className={TILE_CLASS}
      onClick={onClick ? () => onClick(resource) : undefined}
    >
      <Row spacing='none' align='start' className='min-w-0 gap-4'>
        {resource.iconUrl ? (
          <Image
            src={resource.iconUrl}
            alt=''
            width={40}
            height={40}
            objectFit='contain'
            rounded='md'
            showLoader={false}
            className='shrink-0 bg-transparent'
          />
        ) : (
          <Spacer className='h-10 w-10 shrink-0 rounded-md bg-muted' />
        )}
        <Column spacing='none' className='min-w-0 flex-1'>
          <Text weight='semibold' numberOfLines={1}>
            {resource.title}
          </Text>
          {resource.text ? (
            <Text size='sm' color='muted' numberOfLines={2} className='mt-0.5'>
              {resource.text}
            </Text>
          ) : null}
          <Text size='xs' color='muted' numberOfLines={1} className='mt-1'>
            {shortenDomain(resource.url)}
          </Text>
        </Column>
      </Row>
    </Pressable>
  );
}
