import { UNSTABLE_PortalView, useIsFocused } from '@react-navigation/native';
import * as React from 'react';
import type { TabsBottomAccessoryEnvironment } from 'react-native-screens';

import { BottomAccessoryContext } from '../utils/BottomAccessoryContext';
import { BottomAccessoryPlacementContext } from '../utils/BottomAccessoryPlacementContext';

type Props = {
  children: React.ReactNode;
  /**
   * Overrides the default visibility, which follows the screen's focus state
   * so each tab can show its own accessory.
   *
   * Content stays in the screen's tree, so with the default `inactiveBehavior: 'pause'`,
   * its effects are cleaned up after the tab loses focus.
   * To keep the accessory running across tab switches, render it in every tab
   * with shared state above the tabs, or set `inactiveBehavior: 'none'`
   * on the tab that owns it.
   */
  visible?: boolean | undefined;
};

const PLACEMENTS: TabsBottomAccessoryEnvironment[] = ['regular', 'inline'];

/**
 * Displays children as an accessory view for the tab bar.
 * When multiple accessories are visible, the most recently visible accessory is shown.
 *
 * Children are rendered twice, once for each placement, and only one placement is visible at a time.
 * Any shared state should be stored outside of the accessory content to keep both versions in sync.
 *
 * Available starting from iOS 26.
 *
 * Only supported with `native` implementation.
 *
 * @platform ios
 */
export function BottomAccessory({ children, visible }: Props) {
  const id = React.use(BottomAccessoryContext);
  const isFocused = useIsFocused();

  if (id == null) {
    return null;
  }

  return PLACEMENTS.map((placement) => (
    <UNSTABLE_PortalView
      key={placement}
      hostName={`${id}:${placement}`}
      visible={visible ?? isFocused}
    >
      <BottomAccessoryPlacementContext.Provider value={placement}>
        {children}
      </BottomAccessoryPlacementContext.Provider>
    </UNSTABLE_PortalView>
  ));
}
