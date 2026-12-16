/* eslint-disable import-x/no-deprecated */

import * as React from 'react';

import { BottomTabBarHeightContext } from './BottomTabBarHeightContext';

/**
 * @deprecated Use `useTabBarHeight` instead.
 */
export function useBottomTabBarHeight() {
  const height = React.useContext(BottomTabBarHeightContext);

  if (height === undefined) {
    throw new Error(
      "Couldn't find the bottom tab bar height. Are you inside a screen in Bottom Tab Navigator?"
    );
  }

  return height;
}
