import * as React from 'react';

/**
 * @deprecated Use `TabBarLayoutCallbackContext` instead.
 */
export const BottomTabBarHeightCallbackContext = React.createContext<
  ((height: number) => void) | undefined
>(undefined);
