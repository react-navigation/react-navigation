import type {
  HeaderOptions,
  Icon,
  PlatformPressable,
} from '@react-navigation/elements';
import type { Screen } from '@react-navigation/elements/internal';
import type {
  DefaultNavigatorOptions,
  Descriptor,
  NavigationHelpers,
  NavigationProp,
  ParamListBase,
  RouteProp,
  TabActionHelpers,
  TabNavigationState,
  TabRouterOptions,
  Theme,
} from '@react-navigation/native';
import type * as React from 'react';
import type {
  Animated,
  ColorValue,
  GestureResponderEvent,
  StyleProp,
  TextStyle,
  ViewStyle,
} from 'react-native';
import type {
  TabBarItemLabelVisibilityMode,
  TabsScreenBlurEffect,
  TabsScreenSystemItem,
} from 'react-native-screens';

export type Variant = 'uikit' | 'material';

export type BottomTabNavigationEventMap = {
  /**
   * Event which fires on tapping on the tab in the tab bar.
   *
   * Preventing default is only supported with `custom` implementation.
   * Use `tabBarSelectionEnabled: false` option with `native` implementation.
   *
   * The `data` object contains the following properties:
   * - `origin`: set to `native` when event originated from the native tab bar.
   * - `hasTriggeredSpecialEffect`: with the native tab bar, whether the press already
   *   triggered a native effect (pop to top or scroll to top) before the event was emitted.
   * - `behavior`: specifies how consumers of the event should handle the tab press:
   *   - `scrollToTop`: whether the content should scroll to top.
   *   - `popToTop`: whether the nested stack should pop to top.
   */
  tabPress: {
    data: {
      origin?: 'native';
      hasTriggeredSpecialEffect?: boolean;
      behavior: {
        scrollToTop: boolean;
        popToTop: boolean;
      };
    };
    canPreventDefault: true;
  };
  /**
   * Event which fires on long press on the tab in the tab bar.
   *
   * Only supported with `custom` implementation.
   */
  tabLongPress: { data: undefined };
  /**
   * Event which fires when a transition animation starts.
   */
  transitionStart: { data: undefined };
  /**
   * Event which fires when a transition animation ends.
   */
  transitionEnd: { data: undefined };
};

export type LabelPosition = 'beside-icon' | 'below-icon';

export type BottomTabNavigationHelpers = NavigationHelpers<
  ParamListBase,
  TabNavigationState<ParamListBase>,
  BottomTabNavigationEventMap
> &
  TabActionHelpers<ParamListBase>;

export type BottomTabNavigationProp<
  ParamList extends ParamListBase,
  RouteName extends keyof ParamList = keyof ParamList,
> = NavigationProp<
  ParamList,
  RouteName,
  TabNavigationState<ParamList>,
  BottomTabNavigationOptions,
  BottomTabNavigationEventMap,
  TabActionHelpers<ParamList>
>;

export type BottomTabScreenProps<
  ParamList extends ParamListBase,
  RouteName extends keyof ParamList = keyof ParamList,
> = {
  navigation: BottomTabNavigationProp<ParamList, RouteName>;
  route: RouteProp<ParamList, RouteName>;
};

export type BottomTabOptionsArgs<
  ParamList extends ParamListBase,
  RouteName extends keyof ParamList = keyof ParamList,
> = BottomTabScreenProps<ParamList, RouteName> & {
  theme: Theme;
};

export type TimingKeyboardAnimationConfig = {
  animation: 'timing';
  config?:
    | Omit<
        Partial<Animated.TimingAnimationConfig>,
        'toValue' | 'useNativeDriver'
      >
    | undefined;
};

export type SpringKeyboardAnimationConfig = {
  animation: 'spring';
  config?:
    | Omit<
        Partial<Animated.SpringAnimationConfig>,
        'toValue' | 'useNativeDriver'
      >
    | undefined;
};

export type TabBarVisibilityAnimationConfig =
  | TimingKeyboardAnimationConfig
  | SpringKeyboardAnimationConfig;

export type TabAnimationName = 'none' | 'fade' | 'shift';

type BottomTabCustomOptions = {
  /**
   * Function which specifies interpolated styles for bottom-tab scenes.
   *
   * Only supported with `custom` implementation.
   */
  sceneStyleInterpolator?: BottomTabSceneStyleInterpolator | undefined;

  /**
   * Object which specifies the animation type (timing or spring) and their options (such as duration for timing).
   *
   * Only supported with `custom` implementation.
   */
  transitionSpec?: TransitionSpec | undefined;

  /**
   * Whether the label is shown below the icon or beside the icon.
   *
   * - `below-icon`: the label is shown below the icon (typical for iPhones)
   * - `beside-icon` the label is shown next to the icon (typical for iPad)
   *
   * By default, the position is chosen automatically based on device width.
   *
   * Only supported with `custom` implementation.
   */
  tabBarLabelPosition?: LabelPosition | undefined;

  /**
   * Whether label font should scale to respect Text Size accessibility settings.
   *
   * Defaults to `true`.
   *
   * Only supported with `custom` implementation.
   */
  tabBarAllowFontScaling?: boolean | undefined;

  /**
   * Style object for the tab item container.
   *
   * Only supported with `custom` implementation.
   */
  tabBarItemStyle?: StyleProp<ViewStyle>;

  /**
   * Style object for the tab icon.
   *
   * Only supported with `custom` implementation.
   */
  tabBarIconStyle?: StyleProp<ViewStyle>;

  /**
   * Whether the tab bar gets hidden when the keyboard is shown.
   *
   * Defaults to `false`.
   *
   * Only supported with `custom` implementation.
   */
  tabBarHideOnKeyboard?: boolean | undefined;

  /**
   * Animation config for showing and hiding the tab bar when the keyboard is shown/hidden.
   *
   * Only supported with `custom` implementation.
   */
  tabBarVisibilityAnimationConfig?:
    | {
        show?: TabBarVisibilityAnimationConfig | undefined;
        hide?: TabBarVisibilityAnimationConfig | undefined;
      }
    | undefined;

  /**
   * Variant of the tab bar. Defaults to `uikit`.
   *
   * Only supported with `custom` implementation.
   */
  tabBarVariant?: Variant | undefined;

  /**
   * Style object for the tab bar container.
   *
   * Only supported with `custom` implementation.
   */
  tabBarStyle?: Animated.WithAnimatedValue<StyleProp<ViewStyle>>;

  /**
   * Function which returns a React Element to use as background for the tab bar.
   * You could render an image, a gradient, blur view etc.
   *
   * When using `BlurView`, make sure to set `tabBarTransparent` to `true` as well.
   * You'd also need to use `useTabBarHeight()` to add a bottom padding to your content.
   *
   * Only supported with `custom` implementation.
   */
  tabBarBackground?: (() => React.ReactNode) | undefined;

  /**
   * Boolean indicating whether the tab bar is transparent.
   *
   * Setting this to `true` makes the tab bar absolutely positioned,
   * and changes the background to `transparent` unless specified in `tabBarBackground`.
   *
   * Defaults to `false`.
   *
   * Only supported with `custom` implementation.
   */
  tabBarTransparent?: boolean | undefined;

  /**
   * Position of the tab bar on the screen. Defaults to `bottom`.
   *
   * Only supported with `custom` implementation or if custom tab bar is provided.
   */
  tabBarPosition?: 'bottom' | 'left' | 'right' | 'top' | undefined;

  /**
   * Background color for the active tab.
   *
   * Only supported with `custom` implementation.
   */
  tabBarActiveBackgroundColor?: ColorValue | undefined;

  /**
   * Background color for the inactive tabs.
   *
   * Only supported with `custom` implementation.
   */
  tabBarInactiveBackgroundColor?: ColorValue | undefined;

  /**
   * Function which returns a React element to render as the tab bar button.
   * Renders `PlatformPressable` by default.
   *
   * Only supported with `custom` implementation.
   */
  tabBarButton?:
    | ((props: BottomTabBarButtonProps) => React.ReactNode)
    | undefined;
};

type TabBarLabelOffset = {
  horizontal?: number | undefined;
  vertical?: number | undefined;
};

type BottomTabNativeOptions = {
  /**
   * Uses iOS built-in tab bar items with standard iOS styling and localized titles.
   *
   * The `tabBarIcon` and `tabBarLabel` options override the icon and label from the system item.
   * If you want to keep the system behavior on iOS, but need to provide icon and label for other platforms,
   * Use `Platform.OS`  or `Platform.select`  to conditionally set `undefined` for `tabBarIcon` and `tabBarLabel` on iOS.
   *
   * If set to `search`, it may receive the prominent visual treatment on iOS 26.
   * See `tabBarRole` for more details on iOS 27 and above.
   *
   * @platform ios
   */
  tabBarSystemItem?: TabsScreenSystemItem | undefined;

  /**
   * The role of the tab within the system tab bar.
   *
   * Supported values:
   * - `prominent` - the tab gets the prominent visual treatment when supported
   * - `search` - the tab is used as the system search tab
   *
   * If set to `prominent`, the tab may receive special styling to make it stand out,
   * e.g., being positioned as a separate button next to the tab bar on iOS 27 and above.
   * Only one tab can have the `prominent` role at a time.
   * Supported on iOS 27 and above.
   *
   * If set to `search`, the tab gets the prominent visual treatment on iOS 26.
   * On iOS 27 and above, it gets the prominent styling only if `tabBarSearchAutoFocus` is enabled,
   * and no other tab has the `prominent` role.
   * The tab uses system search icon and label by default.
   * They can be overridden by `tabBarSystemItem`, `tabBarIcon`, and `tabBarLabel` options.
   * Adding or removing the `search` role after the tab is rendered is not supported.
   * Supported on iOS 26.1 and above.
   *
   * Only supported with `native` implementation.
   *
   * @platform ios
   */
  tabBarRole?: 'prominent' | 'search' | undefined;

  /**
   * Whether the search field is automatically focused when the tab is selected.
   * Cancelling the search selects the previously selected tab.
   *
   * Only applies to tabs with `tabBarRole: 'search'`,
   * and requires `headerSearchBarOptions` to be set in a native stack nested in the tab.
   *
   * Defaults to `false`.
   *
   * Only supported with `native` implementation.
   *
   * Supported on iOS 26.1 and above.
   *
   * @platform ios
   */
  tabBarSearchAutoFocus?: boolean | undefined;

  /**
   * Whether the sidebar or the tab bar is preferred when only one of them can be displayed.
   *
   * Supported values:
   * - `auto` - uses the system default (tab bar)
   * - `sidebar` - the sidebar is displayed when it's available
   * - `tabBar` - the tab bar is displayed
   *
   * Requires `tabBarControllerMode` to be set to `tabSidebar`.
   *
   * The sidebar is only available when the horizontal size class is regular,
   * e.g. on iPad, or on larger iPhones in landscape.
   *
   * Defaults to `auto`.
   *
   * Only supported with `native` implementation.
   *
   * Supported on iOS 27 and above.
   * Not supported on tvOS.
   *
   * @platform ios
   */
  tabBarSidebarPreferredPlacement?: 'auto' | 'sidebar' | 'tabBar' | undefined;

  /**
   * Whether showing and hiding the tab bar is animated.
   *
   * Defaults to `true`.
   *
   * Only supported with `native` implementation.
   *
   * Supported on iOS 18 and above.
   *
   * @platform ios
   */
  tabBarVisibilityAnimationEnabled?: boolean | undefined;

  /**
   * Blur effect applied to the tab bar when tab screen is selected.
   *
   * Works with backgroundColor's alpha < 1.
   *
   * The following values are currently supported:
   *
   * - `none` - disables blur effect
   * - `systemDefault` - uses UIKit's default tab bar blur effect
   * - one of styles mapped from UIKit's UIBlurEffectStyle, e.g. `systemUltraThinMaterial`
   *
   * Defaults to `systemDefault`.
   *
   * Complete list of possible blur effect styles is available in the official UIKit documentation:
   * @see {@link https://developer.apple.com/documentation/uikit/uiblureffect/style|UIBlurEffect.Style}
   *
   * Only supported on iOS 18 and lower.
   *
   * @platform ios
   */
  tabBarBlurEffect?: TabsScreenBlurEffect | undefined;

  /**
   * Minimize behavior for the tab bar.
   *
   * The following values are currently supported:
   *
   * - `auto` - resolves to the system default minimize behavior
   * - `none` - the tab bar does not minimize
   * - `onScrollDown` - the tab bar minimizes when scrolling down and
   *   expands when scrolling back up
   * - `onScrollUp` - the tab bar minimizes when scrolling up and expands
   *   when scrolling back down
   *
   * Defaults to `auto`.
   *
   * The supported values correspond to the official UIKit documentation:
   * @see {@link https://developer.apple.com/documentation/uikit/uitabbarcontroller/minimizebehavior|UITabBarController.MinimizeBehavior}
   *
   * Available starting from iOS 26.
   *
   * @platform ios
   */
  tabBarMinimizeBehavior?:
    | 'auto'
    | 'none'
    | 'onScrollDown'
    | 'onScrollUp'
    | undefined;

  /**
   * Offset applied to the tab label relative to its default position.
   * Positive `vertical` moves the label down, positive `horizontal` moves it right.
   *
   * The offset is specified separately for each tab bar item layout:
   *
   * - `stacked` - icon above the label, e.g. on iPhone in portrait
   * - `inline` - icon beside the label in regular width, e.g. on iPad
   * - `compactInline` - icon beside the label in compact width, e.g. on iPhone in landscape
   *
   * Only supported with `native` implementation.
   *
   * @platform ios
   */
  tabBarLabelPositionAdjustment?:
    | {
        stacked?: TabBarLabelOffset | undefined;
        inline?: TabBarLabelOffset | undefined;
        compactInline?: TabBarLabelOffset | undefined;
      }
    | undefined;

  /**
   * Background color of the active indicator.
   *
   * Only supported with `native` implementation.
   *
   * @platform android
   */
  tabBarActiveIndicatorColor?: ColorValue | undefined;

  /**
   * Specifies if the active indicator should be used. Defaults to `true`.
   *
   * Only supported with `native` implementation.
   *
   * @platform android
   */
  tabBarActiveIndicatorEnabled?: boolean | undefined;

  /**
   * Width of the tab's active indicator.
   *
   * Only supported with `native` implementation.
   *
   * @platform android
   */
  tabBarActiveIndicatorWidth?: number | undefined;

  /**
   * Height of the tab's active indicator.
   *
   * Only supported with `native` implementation.
   *
   * @platform android
   */
  tabBarActiveIndicatorHeight?: number | undefined;

  /**
   * Function which returns a React element to display as an accessory view.
   *
   * Accepts a `placement` parameter which can be one of the following values:
   * - `regular` - at bottom of the screen, above the tab bar if tab bar is at the bottom
   * - `inline` - inline with the collapsed bottom tab bar (e.g. when minimized based on `tabBarMinimizeBehavior`)
   *
   * Note: the content is rendered twice for both placements, but only one is visible at a time based on the tab bar state.
   * Any shared state should be stored outside of the component to keep both versions in sync.
   *
   * Available starting from iOS 26.
   *
   * Only supported with `native` implementation.
   *
   * @platform ios
   */
  bottomAccessory?:
    | ((options: { placement: 'regular' | 'inline' }) => React.ReactNode)
    | undefined;

  /**
   * Specifies whether `contentInsetAdjustmentBehavior` of the `ScrollView`
   * in the screen is automatically adjusted.
   *
   * `react-native`'s `ScrollView`s has `contentInsetAdjustmentBehavior` set to `never` by default.
   * To provide a better UX, it is overridden to `automatic` - so it respects the tab bar.
   * Otherwise, content can get hidden behind the tab bar as it's translucent on iOS 26+.
   *
   * Note that this only affects the `ScrollView` in first descendant chain of the screen,
   * i.e., first view of each nested view is checked until a `ScrollView` is found.
   *
   * To disable this behavior for specific screens, set this option to `false`.
   *
   * Only supported with `native` implementation.
   *
   * Defaults to `true`.
   *
   * @platform ios
   */
  overrideScrollViewContentInsetAdjustmentBehavior?: boolean | undefined;
};

export type BottomTabNavigationOptions = {
  /**
   * Title text for the screen.
   */
  title?: string | undefined;

  /**
   * How the screen should animate when switching tabs.
   *
   * Supported values:
   * - 'none': don't animate the screen
   * - 'fade': cross-fade the screens.
   * - 'shift': shift the screens horizontally (only supported with `custom` implementation).
   *
   * Defaults to:
   * - `none` with `custom` implementation.
   * - `fade` with `native` implementation.
   *
   * Only supported on iOS with `native` implementation.
   */
  animation?: TabAnimationName | undefined;

  /**
   * Title string of the tab displayed in the tab bar
   *
   * Overrides the label provided by `tabBarSystemItem` on iOS.
   *
   * If not provided, or set to `undefined`:
   * - The system values are used if `tabBarSystemItem` is set on iOS.
   * - Otherwise, it falls back to the `title` or route name.
   */
  tabBarLabel?: string | undefined;

  /**
   * Label visibility mode for the tab bar items.
   *
   * The following values are currently supported:
   *
   * - `auto` - decided based on platform and implementation
   * - `labeled` - labels are always shown
   * - `unlabeled` - labels are never shown
   * - `selected` - labels shown only for selected tab (only supported on Android with `native` implementation)
   *
   * Defaults to `auto`.
   *
   * Supported on all platforms with `custom` implementation.
   * Only supported on Android with `native` implementation.
   */
  tabBarLabelVisibilityMode?: TabBarItemLabelVisibilityMode | undefined;

  /**
   * Size of the tab's icon.
   *
   * With `native` implementation, the largest size is used for the icon area in all tabs.
   * Icons smaller than the largest size are centered in this area.
   *
   * Supported on all platforms with `custom` implementation.
   * Only supported on Android with `native` implementation.
   */
  tabBarIconSize?: number | undefined;

  /**
   * Style object for the tab label.
   */
  tabBarLabelStyle?:
    | Pick<
        TextStyle,
        'fontFamily' | 'fontSize' | 'fontWeight' | 'fontStyle' | 'color'
      >
    | undefined;

  /**
   * Icon to display for the tab.
   *
   * Overrides the icon provided by `tabBarSystemItem` on iOS with native implementation.
   *
   * Providing different icon for focused and unfocused states is supported:
   * - on all platforms with `custom` implementation
   * - on iOS with `native` implementation
   *
   * A React element is only supported with `custom` implementation.
   */
  tabBarIcon?:
    | Icon
    | ((props: {
        focused: boolean;
        color: ColorValue;
        size: number;
      }) => Icon | React.ReactNode)
    | undefined;

  /**
   * Text to show in a badge on the tab icon.
   */
  tabBarBadge?: number | string | undefined;

  /**
   * Custom style for the tab bar badge.
   * You can specify a background color or text color here.
   *
   * With `native` implementation, limited customization is supported:
   * - on iOS, you can only set the background color.
   * - on Android, you can set both background and text colors.
   */
  tabBarBadgeStyle?:
    | {
        backgroundColor?: ColorValue | undefined;
        color?: ColorValue | undefined;
      }
    | undefined;

  /**
   * Color for the icon and label in the active tab.
   */
  tabBarActiveTintColor?: ColorValue | undefined;

  /**
   * Color for the icon and label in the inactive tabs.
   */
  tabBarInactiveTintColor?: ColorValue | undefined;

  /**
   * Color of tab bar item's ripple effect.
   *
   * @platform android
   */
  tabBarRippleColor?: ColorValue | undefined;

  /**
   * Display mode for the tab bar.
   *
   * Supported values:
   * - `auto` - automatic based on the tab’s content
   * - `tabBar` - tab items are shown in a traditional tab bar
   * - `tabSidebar` - tab items are shown in a sidebar
   *
   * Supported on all platforms with `custom` implementation. By default:
   * - `tabBar` is positioned at the bottom
   * - `tabSidebar` is positioned on the left (LTR) or right (RTL)
   *
   * The `tabBarPosition` option can be used to override this in `custom` implementation.
   *
   * Supported on iOS 18 and above with `native` implementation.
   * Not supported on tvOS.
   */
  tabBarControllerMode?: 'auto' | 'tabBar' | 'tabSidebar' | undefined;

  /**
   * Accessibility label for the tab button. This is read by the screen reader when the user taps the tab.
   * It's recommended to set this if you don't have a label for the tab.
   */
  tabBarAccessibilityLabel?: string | undefined;

  /**
   * ID to locate this tab button in tests.
   */
  tabBarButtonTestID?: string | undefined;

  /**
   * Style object for the tab bar container.
   */
  tabBarStyle?:
    | {
        /**
         * Background color of the tab bar.
         *
         * Only supported on Android and iOS 18 and below.
         */
        backgroundColor?: ColorValue | undefined;
        /**
         * Shadow color of the tab bar.
         *
         * Only supported on iOS 18 and below.
         */
        shadowColor?: ColorValue | undefined;
        /**
         * Whether the tab bar is visible.
         * Setting this to `'none'` hides the tab bar.
         */
        display?: 'flex' | 'none' | undefined;
      }
    | undefined;

  /**
   * Whether this tab can be selected.
   * When `false`, tapping on the tab in tab bar won't select the tab.
   * Custom behavior can be implemented by listening to `tabPress` event.
   *
   * Defaults to `true`.
   */
  tabBarSelectionEnabled?: boolean | undefined;

  /**
   * Behavior when pressing the tab in the tab bar while it's already focused.
   *
   * - `scrollToTop`: scroll the first scroll view in the screen to top
   * - `popToTop`: pop a nested stack to its first screen
   *
   * Both default to `true`. Ignored when `tabBarSelectionEnabled` is `false`.
   */
  tabBarRepeatedPressBehavior?:
    | {
        scrollToTop?: boolean | undefined;
        popToTop?: boolean | undefined;
      }
    | undefined;

  /**
   * Whether this screen should render only when first accessed.
   *
   * Defaults to:
   * - `true` with custom implementation.
   * - `false` with native implementation.
   *
   * Enabling in native implementation may result in flicker
   * as React renders after native transition is already finished.
   */
  lazy?: boolean | undefined;

  /**
   * Whether any nested stack should be popped to top when navigating away from the tab.
   * Defaults to `false`.
   */
  popToTopOnBlur?: boolean | undefined; // TODO: handle natively

  /**
   * Style object for the component wrapping the screen content.
   */
  sceneStyle?: React.ComponentProps<typeof Screen>['style'];

  /**
   * Function that returns a React Element to display as a header.
   */
  header?: ((props: BottomTabHeaderProps) => React.ReactNode) | undefined;

  /**
   * Whether to show the header.
   *
   * Defaults to `false` unless a header is provided.
   */
  headerShown?: boolean | undefined;

  /**
   * What should happen when screens become inactive.
   * - `pause`: Effects are cleaned up.
   * - `none`: Screen renders normally
   *
   * Defaults to `pause`.
   *
   * If you set `lazy: false` or preload a screen,
   * It won't be paused until after the first time it becomes focused.
   * This makes sure that effects are run to initialize the screen.
   */
  inactiveBehavior?: 'pause' | 'none' | undefined;
} & HeaderOptions &
  BottomTabNativeOptions &
  BottomTabCustomOptions;

export type BottomTabDescriptor = Descriptor<
  BottomTabNavigationOptions,
  BottomTabNavigationProp<ParamListBase>,
  RouteProp<ParamListBase>
>;

export type BottomTabDescriptorMap = Record<string, BottomTabDescriptor>;

export type BottomTabSceneInterpolationProps = {
  /**
   * Values for the current screen.
   */
  current: {
    /**
     * Animated value for the current screen:
     * - -1 if the index is lower than active tab,
     * - 0 if they're active,
     * - 1 if the index is higher than active tab
     */
    progress: Animated.Value;
  };
};

export type BottomTabSceneInterpolatedStyle = {
  /**
   * Interpolated style for the view representing the scene containing screen content.
   */
  sceneStyle: Animated.WithAnimatedValue<StyleProp<ViewStyle>>;
};

export type BottomTabSceneStyleInterpolator = (
  props: BottomTabSceneInterpolationProps
) => BottomTabSceneInterpolatedStyle;

export type TransitionSpec =
  | {
      animation: 'timing';
      config: Omit<
        Animated.TimingAnimationConfig,
        'toValue' | 'useNativeDriver'
      >;
    }
  | {
      animation: 'spring';
      config: Omit<
        Animated.SpringAnimationConfig,
        'toValue' | 'useNativeDriver'
      >;
    };

export type BottomTabTransitionPreset = {
  /**
   * Whether transition animations should be enabled when switching tabs.
   */
  animationEnabled?: boolean;

  /**
   * Function which specifies interpolated styles for bottom-tab scenes.
   */
  sceneStyleInterpolator?: BottomTabSceneStyleInterpolator;

  /**
   * Object which specifies the animation type (timing or spring) and their options (such as duration for timing).
   */
  transitionSpec?: TransitionSpec;
};

export type BottomTabNavigationConfig = {
  /**
   * The implementation to use for rendering the bottom tabs.
   *
   * - `native`: uses native platform bottom tabs on Android and iOS.
   * - `custom`: uses a custom JavaScript implementation for all platforms.
   *
   * Some feature may not be available depending on the implementation used.
   *
   * Defaults to `native` on Android and iOS.
   *
   * On other platforms, it's always `custom` and this option has no effect.
   */
  implementation?: 'native' | 'custom' | undefined;

  /**
   * Function that returns a React element to display as the tab bar.
   */
  tabBar?: ((props: BottomTabBarProps) => React.ReactNode) | undefined;
};

export type BottomTabHeaderProps = {
  /**
   * Options for the current screen.
   */
  options: BottomTabNavigationOptions;
  /**
   * Route object for the current screen.
   */
  route: RouteProp<ParamListBase>;
  /**
   * Navigation prop for the header.
   */
  navigation: BottomTabNavigationProp<ParamListBase>;
};

export type BottomTabBarProps = {
  state: TabNavigationState<ParamListBase>;
  descriptors: BottomTabDescriptorMap;
  navigation: BottomTabNavigationHelpers;
};

export type BottomTabBarButtonProps = Omit<
  React.ComponentProps<typeof PlatformPressable>,
  'style'
> & {
  href?: string | undefined;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?:
    | ((
        e:
          | React.MouseEvent<HTMLAnchorElement, MouseEvent>
          | GestureResponderEvent
      ) => void)
    | undefined;
};

export type BottomTabNavigatorProps = DefaultNavigatorOptions<
  ParamListBase,
  TabNavigationState<ParamListBase>,
  BottomTabNavigationOptions,
  BottomTabNavigationEventMap,
  BottomTabNavigationProp<ParamListBase>
> &
  TabRouterOptions &
  BottomTabNavigationConfig;
