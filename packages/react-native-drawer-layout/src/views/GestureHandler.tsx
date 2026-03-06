import * as React from 'react';
import type {
  PanGesture,
  PanGestureConfig,
} from 'react-native-gesture-handler';

type GestureDetectorProps = {
  gesture: PanGesture | undefined;
  userSelect?: 'none' | 'auto' | 'text';
  children: React.ReactNode;
};

export const GestureDetector = ({
  gesture: _0,
  userSelect: _1,
  children,
}: GestureDetectorProps) => {
  return <>{children}</>;
};

export function GestureHandlerRootView({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: React.CSSProperties | undefined;
}) {
  return (
    <div
      style={{
        display: 'flex',
        flex: 1,
        flexDirection: 'column',
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function usePanGesture(config: PanGestureConfig) {
  React.useDebugValue(config);

  return undefined;
}

export type {
  PanGesture,
  PanGestureConfig,
} from 'react-native-gesture-handler';
