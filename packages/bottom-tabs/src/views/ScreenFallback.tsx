import * as React from 'react';
import {
  Animated,
  Platform,
  type StyleProp,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native';

type Props = {
  enabled: boolean;
  active: 0 | 1 | 2 | Animated.AnimatedInterpolation<0 | 1>;
  hasTwoStates: boolean;
  children: React.ReactNode;
  freezeOnBlur?: boolean;
  shouldFreeze: boolean;
  style?: StyleProp<ViewStyle>;
};

let Screens: typeof import('react-native-screens') | undefined;

try {
  Screens = require('react-native-screens');
} catch (e) {
  // Ignore
}

export const MaybeScreenContainer = ({
  enabled,
  ...rest
}: ViewProps & {
  enabled: boolean;
  hasTwoStates: boolean;
  children: React.ReactNode;
}) => {
  if (Screens?.screensEnabled?.()) {
    return <Screens.ScreenContainer enabled={enabled} {...rest} />;
  }

  return <View {...rest} />;
};

export function MaybeScreen({
  enabled,
  active,
  hasTwoStates,
  style,
  ...rest
}: ViewProps & Props) {
  const zIndex = active === 2 ? 0 : -1;

  if (Screens?.screensEnabled?.()) {
    return (
      <Screens.Screen
        enabled={enabled}
        activityState={active}
        style={[style, { zIndex }]}
        {...rest}
      />
    );
  }

  return (
    <View
      {...rest}
      // Without `zIndex` or `opacity`, the view can get flattened when focused.
      // Then its children would be moved to a different parent on tab change.
      collapsable={false}
      style={[
        style,
        // On Fabric, native views are ordered by `zIndex`.
        // So changing it removes the view and adds it back at a new index,
        // i.e. the whole screen is detached and attached again on tab change.
        // Screens overlap only during a transition, so we hide them otherwise.
        // On Web, `pointerEvents` can be overridden by descendants,
        // so unfocused screens need to stay below the focused screen.
        hasTwoStates && Platform.OS !== 'web'
          ? { opacity: active === 0 ? 0 : 1 }
          : { zIndex },
      ]}
    />
  );
}
