import { UNSTABLE_PortalView, useIsFocused } from '@react-navigation/native';
import * as React from 'react';
import type { TabsBottomAccessoryEnvironment } from 'react-native-screens';

import type { BottomAccessoryProps } from '../types';
import { BottomAccessoryContext } from '../utils/BottomAccessoryContext';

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
export function BottomAccessory({
  children,
  placement,
  visible,
}: BottomAccessoryProps) {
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
