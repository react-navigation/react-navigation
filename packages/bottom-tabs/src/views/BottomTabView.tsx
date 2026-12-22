import {
  getHeaderTitle,
  Header,
  SafeAreaProviderCompat,
  Screen,
} from '@react-navigation/elements';
import {
  type NavigationRoute,
  type ParamListBase,
  StackActions,
  type TabNavigationState,
} from '@react-navigation/native';
import * as React from 'react';
import { Animated, Platform, StyleSheet } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import {
  FadeTransition,
  ShiftTransition,
} from '../TransitionConfigs/TransitionPresets';
import type {
  BottomTabBarProps,
  BottomTabDescriptor,
  BottomTabDescriptorMap,
  BottomTabHeaderProps,
  BottomTabNavigationConfig,
  BottomTabNavigationHelpers,
  BottomTabNavigationOptions,
  BottomTabNavigationProp,
  Layout,
} from '../types';
// eslint-disable-next-line import-x/no-deprecated
import { BottomTabBarHeightCallbackContext } from '../utils/BottomTabBarHeightCallbackContext';
// eslint-disable-next-line import-x/no-deprecated
import { BottomTabBarHeightContext } from '../utils/BottomTabBarHeightContext';
import { TabBarLayoutCallbackContext } from '../utils/TabBarLayoutCallbackContext';
import { TabBarLayoutContext } from '../utils/TabBarLayoutContext';
import { useAnimatedHashMap } from '../utils/useAnimatedHashMap';
import { BottomTabBar, getTabBarHeight } from './BottomTabBar';
import { MaybeScreen, MaybeScreenContainer } from './ScreenFallback';

type Props = BottomTabNavigationConfig & {
  state: TabNavigationState<ParamListBase>;
  navigation: BottomTabNavigationHelpers;
  descriptors: BottomTabDescriptorMap;
};

const STATE_INACTIVE = 0;
const STATE_TRANSITIONING_OR_BELOW_TOP = 1;
const STATE_ON_TOP = 2;

const NAMED_TRANSITIONS_PRESETS = {
  fade: FadeTransition,
  shift: ShiftTransition,
  none: {
    sceneStyleInterpolator: undefined,
    transitionSpec: {
      animation: 'timing',
      config: { duration: 0 },
    },
  },
} as const;

const useNativeDriver = Platform.OS !== 'web';

const hasAnimation = (options: BottomTabNavigationOptions) => {
  const { animation, transitionSpec } = options;

  if (animation) {
    return animation !== 'none';
  }

  return Boolean(transitionSpec);
};

const renderTabBarDefault = (props: BottomTabBarProps) => (
  <BottomTabBar {...props} />
);

export function BottomTabView(props: Props) {
  const {
    tabBar = renderTabBarDefault,
    state,
    navigation,
    descriptors,
    safeAreaInsets,
    detachInactiveScreens = Platform.OS === 'web' ||
      Platform.OS === 'android' ||
      Platform.OS === 'ios',
  } = props;

  const focusedRouteKey = state.routes[state.index].key;

  /**
   * List of loaded tabs, tabs will be loaded when navigated to.
   */
  const [loaded, setLoaded] = React.useState([focusedRouteKey]);

  if (!loaded.includes(focusedRouteKey)) {
    // Set the current tab to be loaded if it was not loaded before
    setLoaded([...loaded, focusedRouteKey]);
  }

  const previousRouteKeyRef = React.useRef(focusedRouteKey);
  const tabAnims = useAnimatedHashMap(state);

  const [lastUpdate, setLastUpdate] = React.useState<{
    current: string;
    previous?: string;
    animating: boolean;
  }>({
    current: focusedRouteKey,
    animating: false,
  });

  if (lastUpdate.current !== focusedRouteKey) {
    setLastUpdate({
      current: focusedRouteKey,
      previous: lastUpdate.current,
      animating: true,
    });
  }

  const latestRef = React.useRef({ state, descriptors });

  React.useEffect(() => {
    latestRef.current = { state, descriptors };
  });

  const routeNamesStr = JSON.stringify(state.routes.map((route) => route.name));

  React.useEffect(() => {
    const { state, descriptors } = latestRef.current;
    const previousRouteKey = previousRouteKeyRef.current;

    let timer: ReturnType<typeof setTimeout> | undefined;

    const animateToIndex = () => {
      if (previousRouteKey !== focusedRouteKey) {
        navigation.emit({
          type: 'transitionStart',
          target: focusedRouteKey,
        });
      }

      const animations = state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const {
          animation = 'none',
          transitionSpec = NAMED_TRANSITIONS_PRESETS[animation].transitionSpec,
        } = options;

        let spec = transitionSpec;

        if (route.key !== previousRouteKey && route.key !== focusedRouteKey) {
          // Don't animate if the screen is not previous one or new one.
          // This avoids flicker for screens not involved in the transition.
          spec = NAMED_TRANSITIONS_PRESETS.none.transitionSpec;
        }

        spec = spec ?? NAMED_TRANSITIONS_PRESETS.none.transitionSpec;

        const toValue =
          index === state.index ? 0 : index >= state.index ? 1 : -1;

        return Animated[spec.animation](tabAnims[route.name], {
          ...spec.config,
          toValue,
          useNativeDriver,
        });
      });

      Animated.parallel(animations).start(({ finished }) => {
        if (
          previousRouteKey !== focusedRouteKey &&
          latestRef.current.descriptors[previousRouteKey]?.options
            .popToTopOnBlur
        ) {
          const currentState = navigation.getState();
          const prevRoute = currentState.routes.find(
            (route) => route.key === previousRouteKey
          );

          if (
            prevRoute?.state?.type === 'stack' &&
            prevRoute.state.key &&
            (prevRoute.state.index ?? prevRoute.state.routes.length - 1) > 0
          ) {
            navigation.dispatch({
              ...StackActions.popToTop(),
              target: prevRoute.state.key,
            });
          }
        }

        if (previousRouteKey !== focusedRouteKey) {
          navigation.emit({
            type: 'transitionEnd',
            target: focusedRouteKey,
          });
        }

        if (finished) {
          // Delay clearing so the previous screen stays attached
          // This will give time for any native logic to run
          timer = setTimeout(() => {
            setLastUpdate({ current: focusedRouteKey, animating: false });
          }, 32);
        }
      });
    };

    animateToIndex();

    previousRouteKeyRef.current = focusedRouteKey;

    return () => {
      if (timer !== undefined) {
        clearTimeout(timer);
      }
    };
  }, [focusedRouteKey, navigation, routeNamesStr, tabAnims]);

  const { tabBarPosition = 'bottom', tabBarStyle } =
    descriptors[focusedRouteKey].options;

  const sidebar = tabBarPosition === 'left' || tabBarPosition === 'right';

  const dimensions = SafeAreaProviderCompat.initialMetrics.frame;

  const [tabBarWidth, setTabBarWidth] = React.useState(0);
  const [tabBarHeight, setTabBarHeight] = React.useState(() =>
    getTabBarHeight({
      state,
      descriptors,
      dimensions,
      insets: {
        ...SafeAreaProviderCompat.initialMetrics.insets,
        ...props.safeAreaInsets,
      },
      style: tabBarStyle,
    })
  );

  const onTabBarLayout = React.useCallback(
    ({ width, height }: Layout) => {
      if (sidebar) {
        setTabBarWidth(width);
      } else {
        setTabBarHeight(height);
      }
    },
    [sidebar]
  );

  const tabBarLayoutWidth = sidebar ? tabBarWidth : 0;
  const tabBarLayoutHeight = sidebar ? 0 : tabBarHeight;

  const tabBarLayout = React.useMemo(
    () => ({ width: tabBarLayoutWidth, height: tabBarLayoutHeight }),
    [tabBarLayoutWidth, tabBarLayoutHeight]
  );

  const renderTabBar = () => {
    return (
      <SafeAreaInsetsContext.Consumer>
        {(insets) =>
          tabBar({
            state: state,
            descriptors: descriptors,
            navigation: navigation,
            insets: {
              top: safeAreaInsets?.top ?? insets?.top ?? 0,
              right: safeAreaInsets?.right ?? insets?.right ?? 0,
              bottom: safeAreaInsets?.bottom ?? insets?.bottom ?? 0,
              left: safeAreaInsets?.left ?? insets?.left ?? 0,
            },
          })
        }
      </SafeAreaInsetsContext.Consumer>
    );
  };

  const { routes } = state;

  // If there is no animation, we only have 2 states: visible and invisible
  const hasTwoStates = !routes.some((route) =>
    hasAnimation(descriptors[route.key].options)
  );

  const tabBarElement = (
    <BottomTabBarHeightCallbackContext.Provider
      key="tabbar"
      value={setTabBarHeight}
    >
      <TabBarLayoutCallbackContext.Provider value={onTabBarLayout}>
        {renderTabBar()}
      </TabBarLayoutCallbackContext.Provider>
    </BottomTabBarHeightCallbackContext.Provider>
  );

  return (
    <SafeAreaProviderCompat
      style={{
        flexDirection: sidebar ? 'row' : 'column',
      }}
    >
      {tabBarPosition === 'top' || tabBarPosition === 'left'
        ? tabBarElement
        : null}
      <MaybeScreenContainer
        key="screens"
        enabled={detachInactiveScreens}
        hasTwoStates={hasTwoStates}
        style={styles.screens}
      >
        {routes.map((route, index) => {
          const descriptor = descriptors[route.key];
          const { lazy = true } = descriptor.options;
          const isFocused = state.index === index;
          const isPreloaded = state.preloadedRouteKeys.includes(route.key);

          if (
            lazy &&
            !loaded.includes(route.key) &&
            !isFocused &&
            !isPreloaded
          ) {
            // Don't render a lazy screen if we've never navigated to it or it wasn't preloaded
            return null;
          }

          const isAnimatingRoute =
            lastUpdate.animating &&
            (lastUpdate.previous === route.key ||
              lastUpdate.current === route.key);

          return (
            <TabScene
              key={route.key}
              route={route}
              descriptor={descriptor}
              isFocused={isFocused}
              isPreloaded={isPreloaded}
              isAnimatingRoute={isAnimatingRoute}
              tabAnimation={tabAnims[route.name]}
              tabBarHeight={tabBarPosition === 'bottom' ? tabBarHeight : 0}
              tabBarLayout={tabBarLayout}
              detachInactiveScreens={detachInactiveScreens}
            />
          );
        })}
      </MaybeScreenContainer>
      {tabBarPosition === 'bottom' || tabBarPosition === 'right'
        ? tabBarElement
        : null}
    </SafeAreaProviderCompat>
  );
}

type TabSceneProps = {
  route: NavigationRoute<ParamListBase, string>;
  descriptor: BottomTabDescriptor;
  isFocused: boolean;
  isPreloaded: boolean;
  isAnimatingRoute: boolean;
  tabAnimation: Animated.Value;
  tabBarHeight: number;
  tabBarLayout: Layout;
  detachInactiveScreens: boolean;
};

const TabScene = React.memo(function TabScene({
  route,
  descriptor,
  isFocused,
  isPreloaded,
  isAnimatingRoute,
  tabAnimation,
  tabBarHeight,
  tabBarLayout,
  detachInactiveScreens,
}: TabSceneProps) {
  const {
    animation = 'none',
    sceneStyleInterpolator = NAMED_TRANSITIONS_PRESETS[animation]
      .sceneStyleInterpolator,
    freezeOnBlur,
    header = ({ layout, options }: BottomTabHeaderProps) => (
      <Header
        {...options}
        layout={layout}
        title={getHeaderTitle(options, route.name)}
      />
    ),
    headerShown,
    headerStatusBarHeight,
    headerTransparent,
    sceneStyle: customSceneStyle,
  } = descriptor.options;

  const { sceneStyle } =
    sceneStyleInterpolator?.({
      current: {
        progress: tabAnimation,
      },
    }) ?? {};

  const animationEnabled = hasAnimation(descriptor.options);

  const activityState = isFocused
    ? STATE_ON_TOP // the screen is on top after the transition
    : animationEnabled && isAnimatingRoute
      ? STATE_TRANSITIONING_OR_BELOW_TOP // screen visible during transition
      : STATE_INACTIVE;

  return (
    <MaybeScreen
      style={[
        StyleSheet.absoluteFill,
        // Without detaching, an inactive screen would still take the scene off
        // the window on Android. Keep it attached and hide it instead.
        detachInactiveScreens
          ? { zIndex: isFocused ? 0 : -1 }
          : { opacity: isFocused ? 1 : 0 },
      ]}
      active={detachInactiveScreens ? activityState : STATE_ON_TOP}
      enabled={detachInactiveScreens}
      freezeOnBlur={freezeOnBlur}
      shouldFreeze={activityState === STATE_INACTIVE && !isPreloaded}
      pointerEvents={isFocused ? 'box-none' : 'none'}
    >
      <BottomTabBarHeightContext.Provider value={tabBarHeight}>
        <TabBarLayoutContext.Provider value={tabBarLayout}>
          <Screen
            focused={isFocused}
            route={descriptor.route}
            navigation={descriptor.navigation}
            headerShown={headerShown}
            headerStatusBarHeight={headerStatusBarHeight}
            headerTransparent={headerTransparent}
            header={header({
              layout: SafeAreaProviderCompat.initialMetrics.frame,
              route: descriptor.route,
              navigation:
                descriptor.navigation as BottomTabNavigationProp<ParamListBase>,
              options: descriptor.options,
            })}
            style={[customSceneStyle, animationEnabled && sceneStyle]}
          >
            {descriptor.render()}
          </Screen>
        </TabBarLayoutContext.Provider>
      </BottomTabBarHeightContext.Provider>
    </MaybeScreen>
  );
});

const styles = StyleSheet.create({
  screens: {
    flex: 1,
    overflow: 'hidden',
  },
});
