/**
 * @fileoverview A single resource tile: a pressable card showing the icon,
 * title, description and shortened domain.
 *
 * One source for web and React Native, built only from
 * `@sudobility/ui/components`. The tile is a `Pressable` (a `<button>` on the
 * web, an RN `Pressable` on a phone; both announce a button, as the contract
 * has no role prop). A press runs `onClick` (analytics) and then opens the
 * URL with the platform's `openUrl`: a new tab on the web, the system browser
 * on a phone. Colors are the theme's semantic classes only.
 */
import {
  Column,
  Image,
  Pressable,
  Row,
  Spacer,
  Text,
  openUrl as platformOpenUrl,
} from '@sudobility/ui/components';
import type { ResourceTileProps } from './types';

/*
  Image and Text bring palette `dark:` classes of their own (from
  @sudobility/design); the semantic `dark:` classes below override them.
*/
const TILE_CLASS =
  'w-full min-w-0 rounded-xl border border-border bg-card p-4 shadow-sm transition-shadow hover:shadow-md active:bg-muted';

export function ResourceTile({
  resource,
  shortenDomain,
  onClick,
  openAriaLabel,
  openUrl = platformOpenUrl,
}: ResourceTileProps) {
  return (
    <Pressable
      label={
        openAriaLabel ? openAriaLabel(resource.title) : `Open ${resource.title}`
      }
      className={TILE_CLASS}
      onClick={() => {
        onClick?.(resource);
        openUrl(resource.url).catch(() => undefined);
      }}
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
            className='shrink-0 bg-transparent dark:bg-transparent'
          />
        ) : (
          <Spacer className='h-10 w-10 shrink-0 rounded-md bg-muted' />
        )}
        <Column spacing='none' className='min-w-0 flex-1'>
          <Text
            weight='semibold'
            className='truncate text-foreground dark:text-foreground'
          >
            {resource.title}
          </Text>
          {resource.text ? (
            <Text
              size='sm'
              color='muted'
              className='mt-0.5 line-clamp-2 dark:text-muted-foreground'
            >
              {resource.text}
            </Text>
          ) : null}
          <Text
            size='xs'
            color='muted'
            className='mt-1 truncate dark:text-muted-foreground'
          >
            {shortenDomain(resource.url)}
          </Text>
        </Column>
      </Row>
    </Pressable>
  );
}
