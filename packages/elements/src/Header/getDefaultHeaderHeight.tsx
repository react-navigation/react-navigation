import { Platform } from 'react-native';

import type { Layout } from '../types';

export function getDefaultHeaderHeight(
  layout: Layout,
  modalPresentation: boolean,
  topInset: number
): number {
  let headerHeight;

  // On models with Dynamic Island the status bar height is smaller than the safe area top inset.
  const hasDynamicIsland =
    Platform.OS === 'ios' && !Platform.isTV && topInset > 50;

  // On the first models with Dynamic Island, the top inset is rounded by iOS.
  // So we need to tweak the offset we add.
  const hasOriginalDynamicIsland = hasDynamicIsland && topInset === 59;

  const dynamicIslandOffset = hasDynamicIsland
    ? 5 + (hasOriginalDynamicIsland ? 1 : 2) / 3
    : 0;

  const statusBarHeight = Math.max(topInset - dynamicIslandOffset, 0);

  const isLandscape = layout.width > layout.height;

  if (Platform.OS === 'ios') {
    if (Platform.isPad || Platform.isTV) {
      if (modalPresentation) {
        headerHeight = 56;
      } else {
        headerHeight = 50;
      }
    } else {
      if (isLandscape) {
        headerHeight = 32;
      } else {
        if (modalPresentation) {
          headerHeight = 56;
        } else {
          headerHeight = 44;
        }
      }
    }
  } else {
    headerHeight = 64;
  }

  return headerHeight + statusBarHeight;
}
