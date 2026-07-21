import * as React from 'react';
import type { StyleProp, View, ViewStyle } from 'react-native';
import type { PanGestureConfig } from 'react-native-gesture-handler';
import type { SharedValue } from 'react-native-reanimated';

import type { ResponsiveValue } from './utils/responsiveValue';

export type DrawerProps = {
  /**
   * Whether the drawer is open or not.
   */
  open: boolean;

  /**
   * Callback which is called when the drawer is opened.
   */
  onOpen: () => void;

  /**
   * Callback which is called when the drawer is closed.
   */
  onClose: () => void;

  /**
   * Callback which is called when a gesture starts.
   */
  onGestureStart?: (() => void) | undefined;

  /**
   * Callback which is called when a gesture is cancelled.
   */
  onGestureCancel?: (() => void) | undefined;

  /**
   * Callback which is called when a gesture ends.
   */
  onGestureEnd?: (() => void) | undefined;

  /**
   * Callback which is called when the opening/closing transition starts.
   */
  onTransitionStart?: ((closing: boolean) => void) | undefined;

  /**
   * Callback which is called when the opening/closing transition ends.
   */
  onTransitionEnd?: ((closing: boolean) => void) | undefined;

  /**
   * Callback which returns a react element to render as the content of the drawer.
   */
  renderDrawerContent: () => React.ReactNode;

  /**
   * Locale direction of the drawer.
   * Defaults to `rtl` when `I18nManager.getConstants().isRTL` is `true` on Android & iOS, otherwise `ltr`.
   */
  direction?: 'ltr' | 'rtl' | undefined;

  /**
   * Position of the drawer on the screen.
   * Defaults to `right` in RTL mode, otherwise `left`.
   */
  drawerPosition?: 'left' | 'right' | undefined;

  /**
   * Type of the drawer. It determines how the drawer looks and animates.
   * - `front`: Traditional drawer which covers the screen with a overlay behind it.
   * - `back`: The drawer is revealed behind the screen on swipe.
   * - `slide`: Both the screen and the drawer slide on swipe to reveal the drawer.
   * - `permanent`: A permanent drawer is shown as a sidebar.
   *
   * It can also be an object with media queries as keys to
   * change the type based on the dimensions of the screen:
   *
   * ```js
   * {
   *   'media (width >= 1024)': 'permanent',
   *   'else': 'front',
   * }
   * ```
   *
   * Defaults to `front`.
   */
  drawerType?:
    | ResponsiveValue<'front' | 'back' | 'slide' | 'permanent'>
    | undefined;

  /**
   * Style object for the drawer component.
   * You can pass a custom background color for drawer or a custom width here.
   */
  drawerStyle?: StyleProp<ViewStyle> | undefined;

  /**
   * Style object for the drawer overlay.
   */
  overlayStyle?: StyleProp<ViewStyle> | undefined;

  /**
   * Accessibility label for the overlay. This is read by the screen reader when the user taps the overlay.
   * Defaults to "Close drawer".
   */
  overlayAccessibilityLabel?: string | undefined;

  /**
   * Whether the keyboard should be dismissed when the drawer starts opening or closing.
   * Defaults to `'on-drag'`. Set to `'none'` to disable keyboard handling.
   */
  keyboardDismissMode?: 'none' | 'on-drag' | undefined;

  /**
   * Whether the statusbar should be hidden when the drawer is pulled or opens.
   * Defaults to `false`.
   */
  hideStatusBarOnOpen?: boolean | undefined;

  /**
   * Animation of the statusbar when hiding it. Use in combination with `hideStatusBarOnOpen`.
   */
  statusBarAnimation?: 'slide' | 'fade' | 'none' | undefined;

  /**
   * Whether you can use swipe gestures to open or close the drawer.
   * Defaults to `true`.
   * This is not supported on Web and Windows.
   */
  swipeEnabled?: boolean | undefined;

  /**
   * How far from the edge of the screen the swipe gesture should activate.
   * Defaults to `32`.
   * This is not supported on Web and Windows.
   */
  swipeEdgeWidth?: number | undefined;

  /**
   * Minimum swipe distance that should activate opening the drawer.
   * Defaults to `60`.
   * This is not supported on Web and Windows.
   */
  swipeMinDistance?: number | undefined;

  /**
   * Minimum swipe velocity that should activate opening the drawer.
   * Defaults to `500`.
   * This is not supported on Web and Windows.
   */
  swipeMinVelocity?: number | undefined;

  /**
   * Function to modify the pan gesture config.
   */
  configureGestureHandler?:
    | ((gesture: PanGestureConfig) => PanGestureConfig)
    | undefined;

  /**
   * Style object for the wrapper view.
   */
  style?: StyleProp<ViewStyle> | undefined;

  /**
   * Content that the drawer should wrap.
   */
  children: React.ReactNode;
};

export type OverlayProps = React.ComponentProps<typeof View> & {
  open: boolean;
  progress: SharedValue<number>;
  onPress: () => void;
  accessibilityLabel?: string | undefined;
};
