import {
  HeaderButton,
  type Icon,
  PlatformIcon,
} from '@react-navigation/elements';
import {
  DrawerActions,
  MaterialSymbol,
  type NavigationAction,
  useNavigation,
} from '@react-navigation/native';
import * as React from 'react';
import { type ColorValue, Platform, StyleSheet } from 'react-native';

import toggleDrawerIcon from './assets/toggle-drawer-icon.png';

type Props = {
  icon?:
    | Icon
    | ((props: { tintColor: ColorValue | undefined }) => React.ReactNode)
    | undefined;
  accessibilityLabel?: string | undefined;
  pressColor?: ColorValue | undefined;
  pressOpacity?: number | undefined;
  tintColor?: ColorValue | undefined;
  testID?: string | undefined;
};

export function DrawerToggleButton({
  icon,
  tintColor,
  accessibilityLabel = 'Show navigation menu',
  ...rest
}: Props) {
  const navigation = useNavigation();

  const drawerIcon =
    icon ??
    Platform.select<Icon>({
      ios: {
        type: 'sfSymbol',
        name: 'line.3.horizontal',
      },
      android: MaterialSymbol.isAvailable()
        ? {
            type: 'materialSymbol',
            name: 'menu',
          }
        : {
            type: 'image',
            source: toggleDrawerIcon,
          },
      default: {
        type: 'image',
        source: toggleDrawerIcon,
      },
    });

  return (
    <HeaderButton
      {...rest}
      accessibilityLabel={accessibilityLabel}
      onPress={() => {
        // The drawer handling this action may be any ancestor navigator, which
        // `useNavigation()` can't know about, so its `dispatch` doesn't accept
        // drawer actions. At runtime `dispatch` takes any action and bubbles it
        // to the nearest drawer, so it's widened here to reflect that.
        (navigation.dispatch as (action: NavigationAction) => void)(
          DrawerActions.toggleDrawer()
        );
      }}
    >
      {typeof drawerIcon === 'function' ? (
        drawerIcon({ tintColor })
      ) : (
        <PlatformIcon
          icon={drawerIcon}
          size={ICON_SIZE}
          color={tintColor}
          style={styles.icon}
        />
      )}
    </HeaderButton>
  );
}

const ICON_SIZE = 24;

const styles = StyleSheet.create({
  icon: {
    height: ICON_SIZE,
    width: ICON_SIZE,
    marginVertical: 8,
    marginHorizontal: 5,
  },
});
