import * as React from 'react';

import { BottomAccessoryPlacementContext } from './BottomAccessoryPlacementContext';

/**
 * Returns the placement of the content rendered inside a `BottomAccessory`:
 * - `regular` - at the bottom of the screen, above the tab bar if it is at the bottom
 * - `inline` - inline with the collapsed bottom tab bar (e.g. when minimized based on `tabBarMinimizeBehavior`)
 *
 * Available starting from iOS 26.
 *
 * Only supported with `native` implementation.
 *
 * @platform ios
 */
export function useBottomAccessoryPlacement() {
  const placement = React.use(BottomAccessoryPlacementContext);

  if (placement === undefined) {
    throw new Error(
      'useBottomAccessoryPlacement must be used inside a BottomAccessory.'
    );
  }

  return placement;
}
