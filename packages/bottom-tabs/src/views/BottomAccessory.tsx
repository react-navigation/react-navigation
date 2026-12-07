import { UNSTABLE_PortalView, useIsFocused } from '@react-navigation/native';
import * as React from 'react';
import type { TabsBottomAccessoryEnvironment } from 'react-native-screens';

import { BottomAccessoryContext } from '../utils/BottomAccessoryContext';

type Props = {
  children: React.ReactNode;
  /**
   * The placement to display the children in:
   * - `regular` - at the bottom of the screen, above the tab bar if it is at the bottom
   * - `inline` - inline with the collapsed bottom tab bar (e.g. when minimized based on `tabBarMinimizeBehavior`)
   *
   * Defaults to both placements, which renders the children twice.
   * Avoid combining it with an accessory for a specific placement in the same screen.
   *
   * The accessory is only shown when both placements have content.
   */
  placement?: TabsBottomAccessoryEnvironment | undefined;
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
 * When multiple accessories are visible for a placement, the most recently visible accessory is shown.
 *
 * Any shared state should be stored outside of the accessory content
 * to keep the content of both placements in sync.
 *
 * Available starting from iOS 26.
 *
 * Only supported with `native` implementation.
 *
 * @platform ios
 */
export function BottomAccessory({ children, placement, visible }: Props) {
  const id = React.use(BottomAccessoryContext);
  const isFocused = useIsFocused();

  if (id == null) {
    return null;
  }

  return (placement ? [placement] : PLACEMENTS).map((item) => (
    <UNSTABLE_PortalView
      key={item}
      hostName={`${id}:${item}`}
      visible={visible ?? isFocused}
    >
      {children}
    </UNSTABLE_PortalView>
  ));
}
