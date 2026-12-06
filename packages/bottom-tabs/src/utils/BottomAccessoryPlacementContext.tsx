import * as React from 'react';
import type { TabsBottomAccessoryEnvironment } from 'react-native-screens';

export const BottomAccessoryPlacementContext = React.createContext<
  TabsBottomAccessoryEnvironment | undefined
>(undefined);
