import { IsFocusedContext } from '@react-navigation/core';
import * as React from 'react';

import ReactNavigationOverlayInsetsProviderNativeComponent from './ReactNavigationOverlayInsetsProviderNativeComponent';
import type { OverlayInsetsProviderProps } from './types';

export function OverlayInsetsProvider({
  insets,
  children,
  style,
}: OverlayInsetsProviderProps) {
  const focused = React.use(IsFocusedContext) ?? true;

  return (
    <ReactNavigationOverlayInsetsProviderNativeComponent
      insets={insets}
      focused={focused}
      style={[style, { pointerEvents: 'box-none' }]}
    >
      {children}
    </ReactNavigationOverlayInsetsProviderNativeComponent>
  );
}
