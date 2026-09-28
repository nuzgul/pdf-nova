import 'server-only';
import { ICON_PATHS, type IconName } from './paths';
import { SvgIcon, type SvgIconProps } from './SvgIcon';

export type { IconName };

export interface IconProps extends Omit<SvgIconProps, 'd'> {
  name: IconName;
}

/**
 * Material Symbols Outlined icon by name — Server Components only.
 *
 * The name→path map never reaches the browser. In Client Components import the
 * specific path instead:  import { ic_close } from '@/components/icons/paths'
 * and render <SvgIcon d={ic_close} />.
 */
export function Icon({ name, ...rest }: IconProps) {
  return <SvgIcon d={ICON_PATHS[name]} {...rest} />;
}
