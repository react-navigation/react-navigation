import type {
  LiquidGlassContainerViewProps,
  LiquidGlassViewProps,
} from './types';

/**
 * View with the liquid glass effect on iOS 26 and later.
 *
 * Only supported on iOS.
 */
export function LiquidGlassView(_: LiquidGlassViewProps): React.ReactElement {
  throw new Error('LiquidGlassView is only supported on iOS.');
}

/**
 * Container for liquid glass views.
 * Liquid glass views inside can merge their effects.
 *
 * Only supported on iOS.
 */
export function LiquidGlassContainerView(
  _: LiquidGlassContainerViewProps
): React.ReactElement {
  throw new Error('LiquidGlassContainerView is only supported on iOS.');
}

/**
 * Whether the liquid glass effect is supported.
 */
export const isLiquidGlassSupported: boolean = false;
