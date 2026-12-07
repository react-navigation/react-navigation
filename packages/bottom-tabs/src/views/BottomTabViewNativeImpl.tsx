import { getLabel, type Icon } from '@react-navigation/elements';
import {
  ActivityView,
  Color,
  SafeAreaProviderCompat,
} from '@react-navigation/elements/internal';
import {
  CommonActions,
  type LocaleDirection,
  MaterialSymbol,
  type NavigationRoute,
  type ParamListBase,
  type Route,
  StackActions,
  type TabNavigationState,
  UNSTABLE_PortalHostView,
  useLocale,
  useTheme,
} from '@react-navigation/native';
import * as React from 'react';
import {
  Animated,
  type ColorValue,
  type NativeSyntheticEvent,
  Platform,
  PlatformColor,
  StyleSheet,
  type TextStyle,
} from 'react-native';
import {
  type PlatformIconShared,
  Tabs,
  type TabsBottomAccessoryEnvironment,
  type TabSelectedEvent,
  type TabSelectionRejectedEvent,
  type TabsScreenIconAndroid,
  type TabsScreenIconIOS,
  type TabsScreenItemStateAppearanceAndroid,
  type TabsScreenItemStateAppearanceIOS,
} from 'react-native-screens';

import type {
  BottomTabDescriptor,
  BottomTabDescriptorMap,
  BottomTabNavigationConfig,
  BottomTabNavigationHelpers,
  BottomTabNavigationOptions,
} from '../types';
import { BottomAccessoryContext } from '../utils/BottomAccessoryContext';
import { BottomTabAnimationContext } from '../utils/BottomTabAnimationContext';
import { TabBarLayoutContext } from '../utils/TabBarLayoutContext';
import { useTabBarPosition } from '../utils/useTabBarPosition';
import { Deferred } from './Deferred';
import { ScreenContent } from './ScreenContent';

type Props = BottomTabNavigationConfig & {
  state: TabNavigationState<ParamListBase>;
  navigation: BottomTabNavigationHelpers;
  descriptors: BottomTabDescriptorMap;
};

type TabSelectionPreventedEvent = {
  selectedScreenKey: string;
  provenance: number;
  preventedScreenKey: string;
};

type PlatformIcon = {
  ios?: TabsScreenIconIOS | undefined;
  android?: TabsScreenIconAndroid | undefined;
  shared?: PlatformIconShared | undefined;
};

type ConfirmedState = {
  routeKey: string;
  provenance: number;
};

type NativeState = {
  lastTransition: { from: string; to: string } | null;
  confirmed: ConfirmedState;
};

type NativeAction =
  | { type: 'CLEAR_TRANSITION'; to: string }
  | {
      type: 'TRACK_TRANSITION';
      confirmed: ConfirmedState;
      lastTransition: NonNullable<NativeState['lastTransition']>;
    }
  | { type: 'CONFIRM_STATE'; confirmed: ConfirmedState };

const ICON_SIZE = Platform.select({
  ios: 25,
  default: 24,
});

const SUPPORTS_PROMINENT_TAB =
  Platform.OS === 'ios' && parseInt(Platform.Version, 10) >= 27;

const SUPPORTS_BOTTOM_ACCESSORY =
  Platform.OS === 'ios' &&
  !Platform.isTV &&
  parseInt(Platform.Version, 10) >= 26;

const EMPTY_TAB_BAR_LAYOUT = { width: 0, height: 0 };

function reducer(state: NativeState, action: NativeAction): NativeState {
  switch (action.type) {
    case 'TRACK_TRANSITION':
      return {
        ...state,
        lastTransition: action.lastTransition,
        confirmed: action.confirmed,
      };
    case 'CLEAR_TRANSITION':
      return state.lastTransition?.to === action.to
        ? {
            ...state,
            lastTransition: null,
          }
        : state;
    case 'CONFIRM_STATE':
      return state.confirmed.routeKey === action.confirmed.routeKey &&
        state.confirmed.provenance === action.confirmed.provenance
        ? state
        : {
            ...state,
            confirmed: action.confirmed,
          };
  }
}

export function BottomTabViewNative({
  state,
  navigation,
  descriptors,
  tabBar,
}: Props) {
  const { dark, colors, fonts } = useTheme();

  const focusedRoute = state.routes[state.index];

  if (focusedRoute == null) {
    throw new Error(`Couldn't find a route at index ${state.index}.`);
  }

  const focusedRouteKey = focusedRoute.key;

  const bottomAccessoryId = React.useId();
  const [bottomAccessoryActive, setBottomAccessoryActive] = React.useState<
    Record<TabsBottomAccessoryEnvironment, boolean>
  >({ regular: false, inline: false });

  const [loaded, setLoaded] = React.useState([focusedRouteKey]);

  if (!loaded.includes(focusedRouteKey)) {
    setLoaded([...loaded, focusedRouteKey]);
  }

  const [nativeState, dispatch] = React.useReducer(reducer, {
    lastTransition: null,
    confirmed: {
      routeKey: focusedRouteKey,
      provenance: 0,
    },
  });

  const previousRouteKeyRef = React.useRef(focusedRouteKey);

  React.useEffect(() => {
    const previousRouteKey = previousRouteKeyRef.current;

    if (
      previousRouteKey !== focusedRouteKey &&
      descriptors[previousRouteKey]?.options.popToTopOnBlur
    ) {
      const currentState = navigation.getState();
      const prevRoute = currentState.routes.find(
        (route) => route.key === previousRouteKey
      );

      if (
        prevRoute?.state?.type === 'stack' &&
        prevRoute.state.key &&
        ((prevRoute.state.index ?? prevRoute.state.routes.length - 1) > 0 ||
          prevRoute.state.routes[0]?.history?.length)
      ) {
        navigation.dispatch({
          ...StackActions.popToTop(),
          target: prevRoute.state.key,
        });
      }
    }

    previousRouteKeyRef.current = focusedRouteKey;

    // We dispatch `popToTop` for unfocused tabs when `popToTopOnBlur` is true
    // So we delay clearing `lastTransition` to keep the screen active for longer
    // This gives time for the action to be handled before the screen is paused,
    const timer = setTimeout(() => {
      dispatch({
        type: 'CLEAR_TRANSITION',
        to: focusedRouteKey,
      });
    }, 32);

    return () => clearTimeout(timer);
  }, [descriptors, focusedRouteKey, navigation]);

  const navigate = (
    route: (typeof state.routes)[number],
    confirmed: ConfirmedState
  ) => {
    dispatch({
      type: 'TRACK_TRANSITION',
      confirmed,
      lastTransition: {
        from: previousRouteKeyRef.current,
        to: route.key,
      },
    });

    navigation.dispatch({
      ...CommonActions.navigate(route.name, route.params),
      target: state.key,
    });
  };

  // Native tabs are the source of truth for the selected tab.
  // JS sends a requested tab with the native provenance it was based on.
  // Native replies with the selected tab and its new provenance.
  const onTabSelected = (event: NativeSyntheticEvent<TabSelectedEvent>) => {
    const { selectedScreenKey, provenance, actionOrigin, isRepeated } =
      event.nativeEvent;

    const confirmed = {
      routeKey: selectedScreenKey,
      provenance,
    };

    const route = state.routes.find((route) => route.key === selectedScreenKey);

    if (!route) {
      console.error(
        `Received 'tabSelected' for route that doesn't exist: ${selectedScreenKey}`
      );

      return;
    }

    if (actionOrigin === 'user') {
      const { tabBarRepeatedPressBehavior } =
        descriptors[route.key]?.options ?? {};

      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
        data: {
          origin: 'native',
          behavior: {
            scrollToTop:
              isRepeated && tabBarRepeatedPressBehavior?.scrollToTop !== false,
            popToTop:
              isRepeated && tabBarRepeatedPressBehavior?.popToTop !== false,
          },
        },
      });

      if (event.defaultPrevented) {
        throw new Error(
          "Preventing default for 'tabPress' is not supported with native tab bar. Use the 'tabBarSelectionEnabled: false' option instead."
        );
      }
    }

    if (actionOrigin === 'programmatic-js' || focusedRouteKey === route.key) {
      dispatch({
        type: 'CONFIRM_STATE',
        confirmed,
      });

      return;
    }

    navigate(route, confirmed);
  };

  // If native rejects a JS request, keep native as the source of truth
  // and move JS back to the tab that native says is selected.
  const onTabSelectionRejected = (
    event: NativeSyntheticEvent<TabSelectionRejectedEvent>
  ) => {
    const { selectedScreenKey, provenance } = event.nativeEvent;

    const confirmed = {
      routeKey: selectedScreenKey,
      provenance,
    };

    const route = state.routes.find((route) => route.key === selectedScreenKey);

    if (!route) {
      console.error(
        `Received 'tabSelectionRejected' for route that doesn't exist: ${selectedScreenKey}`
      );

      return;
    }

    if (focusedRouteKey === route.key) {
      dispatch({
        type: 'CONFIRM_STATE',
        confirmed,
      });

      return;
    }

    navigate(route, confirmed);
  };

  const onTabSelectionPrevented = (
    event: NativeSyntheticEvent<TabSelectionPreventedEvent>
  ) => {
    const { selectedScreenKey, provenance, preventedScreenKey } =
      event.nativeEvent;

    const confirmed = {
      routeKey: selectedScreenKey,
      provenance,
    };

    dispatch({
      type: 'CONFIRM_STATE',
      confirmed,
    });

    navigation.emit({
      type: 'tabPress',
      target: preventedScreenKey,
      canPreventDefault: true,
      data: {
        origin: 'native',
        behavior: {
          scrollToTop: false,
          popToTop: false,
        },
      },
    });
  };

  const currentOptions: BottomTabNavigationOptions =
    descriptors[focusedRouteKey]?.options ?? {};

  const {
    fontFamily = Platform.select({
      ios: fonts.medium.fontFamily,
      default: fonts.regular.fontFamily,
    }),
    fontWeight = Platform.select({
      ios: fonts.medium.fontWeight,
      default: fonts.regular.fontWeight,
    }),
    fontSize,
    fontStyle,
    color: fontColor,
  } = currentOptions.tabBarLabelStyle || {};

  const backgroundColor =
    currentOptions.tabBarStyle?.backgroundColor ?? colors.background;

  const shouldHideTabBar = currentOptions.tabBarStyle?.display === 'none';

  const { activeIndicatorColor, activeTintColor, inactiveTintColor } =
    React.useMemo(() => {
      let activeIndicatorColor = currentOptions?.tabBarActiveIndicatorColor;
      let activeTintColor = currentOptions.tabBarActiveTintColor;
      let inactiveTintColor = currentOptions.tabBarInactiveTintColor;

      // Derive colors based on Material Design guidelines
      // https://m3.material.io/components/navigation-bar/specs
      if (Platform.OS === 'android') {
        switch (getAndroidColorName(backgroundColor)) {
          case 'system_surface_container_light':
          case 'system_surface_container_high_light':
          case 'system_surface_container_highest_light':
          case 'system_surface_container_low_light':
          case 'system_surface_container_lowest_light':
            inactiveTintColor =
              inactiveTintColor ??
              PlatformColor('@android:color/system_on_surface_variant_light');
            activeTintColor =
              activeTintColor ??
              PlatformColor(
                '@android:color/system_on_secondary_container_light'
              );
            activeIndicatorColor =
              activeIndicatorColor ??
              PlatformColor('@android:color/system_secondary_container_light');
            break;
          case 'system_surface_container_dark':
          case 'system_surface_container_high_dark':
          case 'system_surface_container_highest_dark':
          case 'system_surface_container_low_dark':
          case 'system_surface_container_lowest_dark':
            inactiveTintColor =
              inactiveTintColor ??
              PlatformColor('@android:color/system_on_surface_variant_dark');
            activeTintColor =
              activeTintColor ??
              PlatformColor(
                '@android:color/system_on_secondary_container_dark'
              );
            activeIndicatorColor =
              activeIndicatorColor ??
              PlatformColor('@android:color/system_secondary_container_dark');
            break;
        }
      }

      inactiveTintColor =
        inactiveTintColor ??
        Platform.select({ ios: PlatformColor('label'), default: colors.text });

      activeTintColor = activeTintColor ?? colors.primary;

      activeIndicatorColor =
        activeIndicatorColor ??
        Platform.select({
          android: Color(activeTintColor)?.alpha(0.075).string(),
          default: undefined,
        });

      return { activeIndicatorColor, activeTintColor, inactiveTintColor };
    }, [
      currentOptions?.tabBarActiveIndicatorColor,
      currentOptions.tabBarActiveTintColor,
      currentOptions.tabBarInactiveTintColor,
      backgroundColor,
      colors.primary,
      colors.text,
    ]);

  const tabBarPosition = useTabBarPosition(currentOptions);

  const hasCustomTabBar = tabBar != null;
  const tabBarElement = tabBar
    ? tabBar({
        state,
        descriptors,
        navigation,
      })
    : null;

  const tabBarControllerMode =
    currentOptions.tabBarControllerMode === 'auto'
      ? 'automatic'
      : currentOptions.tabBarControllerMode;

  const tabBarMinimizeBehavior =
    currentOptions.tabBarMinimizeBehavior === 'auto'
      ? 'automatic'
      : currentOptions.tabBarMinimizeBehavior === 'none'
        ? 'never'
        : currentOptions.tabBarMinimizeBehavior;

  const tabBarSidebarPreferredPlacement =
    currentOptions.tabBarSidebarPreferredPlacement === 'auto'
      ? 'automatic'
      : currentOptions.tabBarSidebarPreferredPlacement;

  const prominentScreenKey = SUPPORTS_PROMINENT_TAB
    ? state.routes.find(
        (route) => descriptors[route.key]?.options.tabBarRole === 'prominent'
      )?.key
    : undefined;

  return (
    <SafeAreaProviderCompat
      style={{
        flexDirection:
          tabBarPosition === 'left' || tabBarPosition === 'right'
            ? 'row'
            : 'column',
      }}
    >
      {tabBarPosition === 'top' || tabBarPosition === 'left'
        ? tabBarElement
        : null}
      <Tabs.Host
        navStateRequest={{
          selectedScreenKey: focusedRouteKey,
          baseProvenance: nativeState.confirmed.provenance,
        }}
        rejectStaleNavStateUpdates
        onTabSelected={onTabSelected}
        onTabSelectionRejected={onTabSelectionRejected}
        onTabSelectionPrevented={onTabSelectionPrevented}
        tabBarHidden={hasCustomTabBar || shouldHideTabBar}
        colorScheme={dark ? 'dark' : 'light'}
        nativeContainerStyle={{ backgroundColor: colors.background }}
        ios={{
          prominentScreenKey,
          bottomAccessory: SUPPORTS_BOTTOM_ACCESSORY
            ? (placement) => (
                <UNSTABLE_PortalHostView
                  name={`${bottomAccessoryId}:${placement}`}
                  onActiveChange={({ nativeEvent }) =>
                    setBottomAccessoryActive((active) => ({
                      ...active,
                      [placement]: nativeEvent.active,
                    }))
                  }
                  style={StyleSheet.absoluteFill}
                />
              )
            : undefined,
          bottomAccessoryHidden: !(
            bottomAccessoryActive.regular && bottomAccessoryActive.inline
          ),
          tabBarHiddenAnimationEnabled:
            currentOptions.tabBarVisibilityAnimationEnabled,
          tabBarControllerMode,
          tabBarSidebarPreferredPlacement,
          tabBarMinimizeBehavior,
          tabBarTintColor: activeTintColor,
        }}
      >
        {state.routes.map((route, index) => {
          const descriptor = descriptors[route.key];

          if (descriptor == null) {
            throw new Error(
              `Couldn't find a descriptor for route '${route.key}'.`
            );
          }

          const isFocused = state.index === index;
          const isPreloaded = state.preloadedRouteKeys.includes(route.key);

          const { lazy = false, inactiveBehavior = 'pause' } =
            descriptor.options;

          // For preloaded screens and if lazy is false,
          // Keep them active so that the effects can run
          const isActive =
            inactiveBehavior === 'none' ||
            isPreloaded ||
            nativeState.lastTransition?.from === route.key ||
            nativeState.lastTransition?.to === route.key ||
            (lazy === false && !loaded.includes(route.key));

          return (
            <TabScene
              key={route.key}
              route={route}
              descriptor={descriptor}
              navigation={navigation}
              isFocused={isFocused}
              isActive={isActive}
              lazy={lazy}
              visible={isFocused || isPreloaded || loaded.includes(route.key)}
              hasCustomTabBar={hasCustomTabBar}
              bottomAccessoryId={
                SUPPORTS_BOTTOM_ACCESSORY ? bottomAccessoryId : undefined
              }
              fontFamily={fontFamily}
              fontWeight={fontWeight}
              fontSize={fontSize}
              fontStyle={fontStyle}
              fontColor={fontColor}
              backgroundColor={backgroundColor}
              activeTintColor={activeTintColor}
              inactiveTintColor={inactiveTintColor}
              activeIndicatorColor={activeIndicatorColor}
              rippleColor={currentOptions.tabBarRippleColor}
              labelVisibilityMode={currentOptions.tabBarLabelVisibilityMode}
              activeIndicatorEnabled={
                currentOptions.tabBarActiveIndicatorEnabled
              }
            />
          );
        })}
      </Tabs.Host>
      {tabBarPosition === 'bottom' || tabBarPosition === 'right'
        ? tabBarElement
        : null}
    </SafeAreaProviderCompat>
  );
}

type TabSceneProps = {
  route: NavigationRoute<ParamListBase, string>;
  descriptor: BottomTabDescriptor;
  navigation: BottomTabNavigationHelpers;
  isFocused: boolean;
  isActive: boolean;
  lazy: boolean;
  visible: boolean;
  hasCustomTabBar: boolean;
  bottomAccessoryId: string | undefined;
  fontFamily: TextStyle['fontFamily'];
  fontWeight: TextStyle['fontWeight'];
  fontSize: TextStyle['fontSize'];
  fontStyle: TextStyle['fontStyle'];
  fontColor: TextStyle['color'];
  backgroundColor: ColorValue;
  activeTintColor: ColorValue;
  inactiveTintColor: ColorValue;
  activeIndicatorColor: ColorValue | undefined;
  rippleColor: ColorValue | undefined;
  labelVisibilityMode: BottomTabNavigationOptions['tabBarLabelVisibilityMode'];
  activeIndicatorEnabled: boolean | undefined;
};

const TabScene = React.memo(function TabScene({
  route,
  descriptor,
  navigation,
  isFocused,
  isActive,
  lazy,
  visible,
  hasCustomTabBar,
  bottomAccessoryId,
  fontFamily,
  fontWeight,
  fontSize,
  fontStyle,
  fontColor,
  backgroundColor,
  activeTintColor,
  inactiveTintColor,
  activeIndicatorColor,
  rippleColor,
  labelVisibilityMode,
  activeIndicatorEnabled,
}: TabSceneProps) {
  const { dark, colors } = useTheme();
  const { direction } = useLocale();

  const onTransitionStart = ({ route }: { route: Route<string> }) => {
    navigation.emit({
      type: 'transitionStart',
      target: route.key,
    });
  };

  const onTransitionEnd = ({ route }: { route: Route<string> }) => {
    navigation.emit({
      type: 'transitionEnd',
      target: route.key,
    });
  };

  const { options, render } = descriptor;

  const {
    title,
    tabBarLabel,
    tabBarLabelPositionAdjustment,
    tabBarSelectionEnabled,
    tabBarRepeatedPressBehavior,
    tabBarBadgeStyle,
    tabBarIcon,
    tabBarIconSize,
    tabBarActiveIndicatorWidth,
    tabBarActiveIndicatorHeight,
    tabBarBadge,
    tabBarSystemItem,
    tabBarRole,
    tabBarSearchAutoFocus,
    tabBarBlurEffect = dark ? 'systemMaterialDark' : 'systemMaterial',
    tabBarStyle,
    tabBarAccessibilityLabel,
    tabBarButtonTestID,
    sceneStyle,
    overrideScrollViewContentInsetAdjustmentBehavior,
  } = options;

  const systemItem =
    tabBarSystemItem ??
    // Setting the `role` to 'search' doesn't add title and icon automatically
    // So we also set `tabBarSystemItem` to 'search' to match SwiftUI's behavior
    (tabBarRole === 'search' ? 'search' : undefined);

  const {
    backgroundColor: tabBarBackgroundColor,
    shadowColor: tabBarShadowColor,
  } = tabBarStyle || {};

  const tabTitle =
    // On iOS, `systemItem` already provides a localized label
    // So we should only use `tabBarLabel` if explicitly provided
    Platform.OS === 'ios' && systemItem != null
      ? tabBarLabel
      : getLabel({ label: tabBarLabel, title }, route.name);

  const badgeBackgroundColor =
    tabBarBadgeStyle?.backgroundColor ?? colors.notification;
  const badgeTextColor =
    tabBarBadgeStyle?.color ?? Color.foreground(badgeBackgroundColor);

  const tabItemAppearance: TabsScreenItemStateAppearanceIOS = {
    tabBarItemTitleFontFamily: fontFamily,
    tabBarItemTitleFontSize: fontSize,
    tabBarItemTitleFontWeight: fontWeight,
    tabBarItemTitleFontStyle: fontStyle,
    tabBarItemTitleFontColor: inactiveTintColor ?? fontColor,
    tabBarItemIconColor: inactiveTintColor,
    tabBarItemBadgeBackgroundColor: badgeBackgroundColor,
  };

  const tabItemLayoutAppearance = {
    stacked: {
      normal: {
        ...tabItemAppearance,
        tabBarItemTitlePositionAdjustment:
          tabBarLabelPositionAdjustment?.stacked,
      },
    },
    inline: {
      normal: {
        ...tabItemAppearance,
        tabBarItemTitlePositionAdjustment:
          tabBarLabelPositionAdjustment?.inline,
      },
    },
    compactInline: {
      normal: {
        ...tabItemAppearance,
        tabBarItemTitlePositionAdjustment:
          tabBarLabelPositionAdjustment?.compactInline,
      },
    },
  };

  const normalTabItemAppearance: TabsScreenItemStateAppearanceAndroid = {
    tabBarItemTitleFontColor: inactiveTintColor ?? fontColor,
    tabBarItemIconColor: inactiveTintColor,
  };

  const selectedTabItemAppearance: TabsScreenItemStateAppearanceAndroid = {
    tabBarItemTitleFontColor: activeTintColor,
    tabBarItemIconColor: activeTintColor,
  };

  const iconSize =
    Platform.OS === 'android' ? (tabBarIconSize ?? ICON_SIZE!) : ICON_SIZE!;

  const getIcon = (selected: boolean) => {
    if (typeof tabBarIcon === 'function') {
      const result = tabBarIcon({
        focused: selected,
        size: iconSize,
        color: selected ? activeTintColor : inactiveTintColor,
      });

      if (React.isValidElement(result)) {
        throw new Error(
          `Returning a React element from 'tabBarIcon' is not supported with native tab bar.`
        );
      } else if (result && typeof result === 'object' && 'type' in result) {
        return getPlatformIcon(result, direction, iconSize);
      } else {
        throw new Error(
          `The 'tabBarIcon' function must return an icon object (got ${typeof result}).`
        );
      }
    } else if (tabBarIcon != null) {
      return getPlatformIcon(tabBarIcon, direction, iconSize);
    }

    return undefined;
  };

  // An error is thrown for React Elements in `getIcon`
  // So we only call it when we actually render a native tab bar
  const icon = hasCustomTabBar ? undefined : getIcon(false);
  const selectedIcon =
    !hasCustomTabBar && typeof tabBarIcon === 'function' ? getIcon(true) : icon;

  return (
    <Tabs.Screen
      onWillAppear={() => onTransitionStart({ route })}
      onDidAppear={() => onTransitionEnd({ route })}
      screenKey={route.key}
      tabBarItemAccessibilityLabel={tabBarAccessibilityLabel}
      tabBarItemTestID={tabBarButtonTestID}
      preventNativeSelection={tabBarSelectionEnabled === false}
      badgeValue={tabBarBadge?.toString()}
      title={tabTitle}
      style={{ backgroundColor: colors.background }}
      specialEffects={{
        repeatedTabSelection: {
          popToRoot: tabBarRepeatedPressBehavior?.popToTop !== false,
          scrollToTop: tabBarRepeatedPressBehavior?.scrollToTop !== false,
        },
      }}
      android={{
        icon: icon?.android ?? icon?.shared,
        selectedIcon: selectedIcon?.android ?? selectedIcon?.shared,
        standardAppearance: {
          tabBarBackgroundColor: tabBarBackgroundColor ?? backgroundColor,
          tabBarItemRippleColor: rippleColor,
          tabBarItemLabelVisibilityMode: labelVisibilityMode,
          normal: normalTabItemAppearance,
          selected: selectedTabItemAppearance,
          tabBarItemIconSize: tabBarIconSize,
          tabBarItemActiveIndicatorColor: activeIndicatorColor,
          tabBarItemActiveIndicatorEnabled: activeIndicatorEnabled,
          tabBarItemActiveIndicatorWidth: tabBarActiveIndicatorWidth,
          tabBarItemActiveIndicatorHeight: tabBarActiveIndicatorHeight,
          tabBarItemTitleFontFamily: fontFamily,
          tabBarItemTitleFontWeight: fontWeight,
          tabBarItemTitleSmallLabelFontSize: fontSize,
          tabBarItemTitleLargeLabelFontSize: fontSize,
          tabBarItemTitleFontStyle: fontStyle,
          tabBarItemBadgeBackgroundColor: badgeBackgroundColor,
          tabBarItemBadgeTextColor: badgeTextColor,
        },
      }}
      ios={{
        icon: icon?.ios ?? icon?.shared,
        selectedIcon: selectedIcon?.ios ?? selectedIcon?.shared,
        systemItem,
        role: tabBarRole === 'search' ? tabBarRole : undefined,
        automaticallyActivatesSearch: tabBarSearchAutoFocus,
        scrollEdgeAppearance: {
          tabBarBackgroundColor,
          tabBarShadowColor,
          tabBarBlurEffect,
          ...tabItemLayoutAppearance,
        },
        standardAppearance: {
          tabBarBackgroundColor,
          tabBarShadowColor,
          tabBarBlurEffect,
          ...tabItemLayoutAppearance,
        },
        overrideScrollViewContentInsetAdjustmentBehavior,
      }}
    >
      <Deferred lazy={lazy} visible={visible}>
        <ActivityView
          key={route.key}
          mode={isFocused ? 'normal' : isActive ? 'inert' : 'paused'}
          visible={
            // We don't need to hide the content since it's handled natively
            // Hiding may also cause flash due to lag after native tab switch
            // So we leave it always visible
            true
          }
          style={StyleSheet.absoluteFill}
        >
          <BottomAccessoryContext.Provider value={bottomAccessoryId}>
            <ScreenContent
              isFocused={isFocused}
              route={route}
              navigation={descriptor.navigation}
              options={options}
              style={sceneStyle}
            >
              <AnimatedScreenContent isFocused={isFocused}>
                <TabBarLayoutContext.Provider value={EMPTY_TAB_BAR_LAYOUT}>
                  {render()}
                </TabBarLayoutContext.Provider>
              </AnimatedScreenContent>
            </ScreenContent>
          </BottomAccessoryContext.Provider>
        </ActivityView>
      </Deferred>
    </Tabs.Screen>
  );
});

function AnimatedScreenContent({
  isFocused,
  children,
}: {
  isFocused: boolean;
  children: React.ReactNode;
}) {
  const [progress] = React.useState(
    () => new Animated.Value(isFocused ? 1 : 0)
  );

  React.useLayoutEffect(() => {
    /**
     * We don't have animation progress from native,
     * So we expose a static value (0 or 1) based on focus state.
     * Otherwise code using the `useTabAnimation` hook will crash
     */
    progress.setValue(isFocused ? 1 : 0);
  }, [isFocused, progress]);

  const interpolationProps = React.useMemo(() => {
    return {
      current: { progress },
    };
  }, [progress]);

  return (
    <BottomTabAnimationContext.Provider value={interpolationProps}>
      {children}
    </BottomTabAnimationContext.Provider>
  );
}

function getPlatformIcon(
  icon: Icon,
  direction: LocaleDirection,
  size: number
): PlatformIcon {
  switch (icon.type) {
    case 'sfSymbol':
      return {
        ios: {
          type: 'sfSymbol',
          name: icon.name,
          renderingMode:
            icon.renderingMode === 'multicolor'
              ? 'original'
              : icon.renderingMode,
        },
        android: undefined,
        shared: undefined,
      };
    case 'materialSymbol':
      return {
        ios: undefined,
        android: {
          type: 'imageSource',
          imageSource: MaterialSymbol.getImageSource({
            name: icon.name,
            variant: icon.variant,
            weight: icon.weight,
            fill: icon.fill,
            size,
            direction,
          }),
        },
        shared: undefined,
      };
    case 'image': {
      // A `{ uri: 'name' }` source maps to an Android drawable by name.
      const drawableName =
        typeof icon.source === 'object' &&
        'uri' in icon.source &&
        icon.source.uri?.includes(':') === false
          ? icon.source.uri
          : undefined;

      return {
        ios: {
          type: 'imageSource',
          imageSource: icon.source,
          renderingMode: icon.tinted === false ? 'original' : 'template',
        },
        android:
          drawableName != null
            ? {
                type: 'drawableResource',
                name: drawableName,
                tinting: icon.tinted === false ? 'original' : 'tinted',
              }
            : {
                type: 'imageSource',
                imageSource: icon.source,
                tinting: icon.tinted === false ? 'original' : 'tinted',
              },
        shared: undefined,
      };
    }
    default: {
      const _exhaustiveCheck: never = icon;

      return _exhaustiveCheck;
    }
  }
}

function getAndroidColorName(color: ColorValue) {
  const value: unknown = color;

  if (
    typeof value === 'object' &&
    value != null &&
    'resource_paths' in value &&
    Array.isArray(value.resource_paths) &&
    typeof value.resource_paths[0] === 'string'
  ) {
    return value.resource_paths[0].replace('@android:color/', '');
  }

  return null;
}
