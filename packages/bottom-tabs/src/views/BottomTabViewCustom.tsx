import {
  ActivityView,
  Container,
  SafeAreaProviderCompat,
} from '@react-navigation/elements/internal';
import {
  type NavigationRoute,
  type ParamListBase,
  StackActions,
  type TabNavigationState,
} from '@react-navigation/native';
import * as React from 'react';
import {
  Animated,
  Platform,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native';

import {
  FadeTransition,
  ShiftTransition,
} from '../TransitionConfigs/TransitionPresets';
import type {
  BottomTabBarProps,
  BottomTabDescriptor,
  BottomTabDescriptorMap,
  BottomTabNavigationConfig,
  BottomTabNavigationHelpers,
  BottomTabNavigationOptions,
  BottomTabSceneStyleInterpolator,
} from '../types';
import { BottomTabAnimationContext } from '../utils/BottomTabAnimationContext';
import { TabBarLayoutCallbackContext } from '../utils/TabBarLayoutCallbackContext';
import { TabBarLayoutContext } from '../utils/TabBarLayoutContext';
import { useAnimatedHashMap } from '../utils/useAnimatedHashMap';
import { useTabBarPosition } from '../utils/useTabBarPosition';
import { BottomTabBar, getTabBarHeight } from './BottomTabBar';
import { Deferred } from './Deferred';
import { ScreenContent } from './ScreenContent';

type Props = BottomTabNavigationConfig & {
  state: TabNavigationState<ParamListBase>;
  navigation: BottomTabNavigationHelpers;
  descriptors: BottomTabDescriptorMap;
};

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

export function BottomTabViewCustom({
  tabBar = renderTabBarDefault,
  state,
  navigation,
  descriptors,
}: Props) {
  const { routes } = state;
  const focusedRoute = routes[state.index];

  if (focusedRoute == null) {
    throw new Error(`Couldn't find a route at index ${state.index}.`);
  }

  const focusedRouteKey = focusedRoute.key;
  const focusedOptions = descriptors[focusedRouteKey]?.options;

  const [loaded, setLoaded] = React.useState([focusedRouteKey]);

  if (!loaded.includes(focusedRouteKey)) {
    setLoaded([...loaded, focusedRouteKey]);
  }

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

  const tabAnims = useAnimatedHashMap(state);

  const previousRouteKeyRef = React.useRef(focusedRouteKey);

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
        const descriptor = descriptors[route.key];

        if (descriptor == null) {
          throw new Error(
            `Couldn't find a descriptor for route '${route.key}'.`
          );
        }

        const { options } = descriptor;
        const {
          animation = 'none',
          transitionSpec = NAMED_TRANSITIONS_PRESETS[animation].transitionSpec,
        } = options;

        let spec = transitionSpec;

        if (route.key !== previousRouteKey && route.key !== focusedRouteKey) {
          // Don't animate if the screen is not previous one or new one
          // This will avoid flicker for screens not involved in the transition
          spec = NAMED_TRANSITIONS_PRESETS.none.transitionSpec;
        }

        spec = spec ?? NAMED_TRANSITIONS_PRESETS.none.transitionSpec;

        const toValue =
          index === state.index ? 0 : index >= state.index ? 1 : -1;

        const tabAnimation = tabAnims[route.name];

        if (tabAnimation == null) {
          throw new Error(
            `Couldn't find an animation for route '${route.name}'.`
          );
        }

        return Animated[spec.animation](tabAnimation, {
          ...spec.config,
          toValue,
          useNativeDriver,
        });
      });

      Animated.parallel(animations).start(({ finished }) => {
        if (
          previousRouteKey &&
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
            ((prevRoute.state.index ?? prevRoute.state.routes.length - 1) > 0 ||
              prevRoute.state.routes[0]?.history?.length)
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

        if (finished && animations.length) {
          // Delay clearing `animating` state
          // This will give time for `popToTop` to get handled before pause
          timer = setTimeout(() => {
            setLastUpdate({ current: focusedRouteKey, animating: false });
          }, 32);
        }
      });
    };

    animateToIndex();

    previousRouteKeyRef.current = focusedRouteKey;

    return () => {
      clearTimeout(timer);
    };
  }, [focusedRouteKey, navigation, routeNamesStr, tabAnims]);

  const tabBarPosition = useTabBarPosition(focusedOptions ?? {});

  const sidebar = tabBarPosition === 'left' || tabBarPosition === 'right';

  const [tabBarWidth, setTabBarWidth] = React.useState(0);
  const [tabBarHeight, setTabBarHeight] = React.useState(() =>
    sidebar
      ? 0
      : getTabBarHeight({
          state,
          descriptors,
          dimensions: SafeAreaProviderCompat.initialMetrics.frame,
          insets: SafeAreaProviderCompat.initialMetrics.insets,
          style: focusedOptions?.tabBarStyle,
        })
  );

  const onTabBarLayout = React.useCallback(
    ({ width, height }: { width: number; height: number }) => {
      setTabBarWidth(width);
      setTabBarHeight(height);
    },
    []
  );

  const tabBarLayoutWidth = sidebar ? tabBarWidth : 0;
  const tabBarLayoutHeight = sidebar ? 0 : tabBarHeight;

  const tabBarLayout = React.useMemo(
    () => ({ width: tabBarLayoutWidth, height: tabBarLayoutHeight }),
    [tabBarLayoutWidth, tabBarLayoutHeight]
  );

  const insets = React.useMemo(() => {
    if (!focusedOptions?.tabBarTransparent) {
      return undefined;
    }

    switch (tabBarPosition) {
      case 'left':
        return { start: tabBarLayoutWidth };
      case 'right':
        return { end: tabBarLayoutWidth };
      case 'top':
        return { top: tabBarLayoutHeight };
      case 'bottom':
        return { bottom: tabBarLayoutHeight };
    }
  }, [
    focusedOptions?.tabBarTransparent,
    tabBarPosition,
    tabBarLayoutWidth,
    tabBarLayoutHeight,
  ]);

  const tabBarElement = (
    <TabBarLayoutCallbackContext.Provider key="tabbar" value={onTabBarLayout}>
      {tabBar({
        state: state,
        descriptors: descriptors,
        navigation: navigation,
      })}
    </TabBarLayoutCallbackContext.Provider>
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
      <Container key="screens" style={styles.screens}>
        {routes.map((route, index) => {
          const descriptor = descriptors[route.key];

          if (descriptor == null) {
            throw new Error(
              `Couldn't find a descriptor for route '${route.key}'.`
            );
          }

          const { lazy = true, inactiveBehavior = 'pause' } =
            descriptor.options;

          const isFocused = state.index === index;
          const isPreloaded = state.preloadedRouteKeys.includes(route.key);

          const tabAnimation = tabAnims[route.name];

          if (tabAnimation == null) {
            throw new Error(
              `Couldn't find an animation for route '${route.name}'.`
            );
          }

          const isAnimatingRoute =
            lastUpdate.animating &&
            (lastUpdate.previous === route.key ||
              lastUpdate.current === route.key);

          // For preloaded screens and if lazy is false,
          // Keep them active so that the effects can run
          const isActive =
            inactiveBehavior === 'none' ||
            isAnimatingRoute ||
            isPreloaded ||
            (lazy === false && !loaded.includes(route.key));

          return (
            <TabScene
              key={route.key}
              route={route}
              descriptor={descriptor}
              lazy={lazy}
              visible={isFocused || isPreloaded || loaded.includes(route.key)}
              isFocused={isFocused}
              isActive={isActive}
              isAnimatingRoute={isAnimatingRoute}
              tabAnimation={tabAnimation}
              insets={insets}
              tabBarLayout={tabBarLayout}
            />
          );
        })}
      </Container>
      {tabBarPosition === 'bottom' || tabBarPosition === 'right'
        ? tabBarElement
        : null}
    </SafeAreaProviderCompat>
  );
}

type TabSceneProps = {
  route: NavigationRoute<ParamListBase, string>;
  descriptor: BottomTabDescriptor;
  lazy: boolean;
  visible: boolean;
  isFocused: boolean;
  isActive: boolean;
  isAnimatingRoute: boolean;
  tabAnimation: Animated.Value;
  insets: React.ComponentProps<typeof ScreenContent>['insets'];
  tabBarLayout: { width: number; height: number };
};

const TabScene = React.memo(function TabScene({
  route,
  descriptor,
  lazy,
  visible,
  isFocused,
  isActive,
  isAnimatingRoute,
  tabAnimation,
  tabBarLayout,
  insets,
}: TabSceneProps) {
  const { navigation, options, render } = descriptor;

  const {
    animation = 'none',
    sceneStyleInterpolator = NAMED_TRANSITIONS_PRESETS[animation]
      .sceneStyleInterpolator,
    sceneStyle: customSceneStyle,
  } = options;

  const animationEnabled = hasAnimation(descriptor.options);

  const content = (
    <AnimatedScreenContent
      key={route.key}
      progress={tabAnimation}
      animationEnabled={animationEnabled}
      sceneStyleInterpolator={sceneStyleInterpolator}
      style={[StyleSheet.absoluteFill, customSceneStyle]}
    >
      <ScreenContent
        isFocused={isFocused}
        route={route}
        navigation={navigation}
        options={options}
        insets={insets}
      >
        <TabBarLayoutContext.Provider value={tabBarLayout}>
          {render()}
        </TabBarLayoutContext.Provider>
      </ScreenContent>
    </AnimatedScreenContent>
  );

  return (
    <Deferred lazy={lazy} visible={visible}>
      <ActivityView
        mode={isFocused ? 'normal' : isActive ? 'inert' : 'paused'}
        visible={isFocused || isAnimatingRoute}
        style={{
          ...StyleSheet.absoluteFill,
          zIndex: isFocused ? 0 : -1,
        }}
      >
        {content}
      </ActivityView>
    </Deferred>
  );
});

function AnimatedScreenContent({
  progress,
  animationEnabled,
  sceneStyleInterpolator,
  children,
  style,
}: {
  progress: Animated.Value;
  animationEnabled: boolean;
  sceneStyleInterpolator?: BottomTabSceneStyleInterpolator | undefined;
  children: React.ReactNode;
  style: StyleProp<ViewStyle>;
}) {
  const interpolationProps = React.useMemo(() => {
    return {
      current: { progress },
    };
  }, [progress]);

  const { sceneStyle } = sceneStyleInterpolator?.(interpolationProps) ?? {};

  return (
    <Animated.View
      style={[styles.scene, style, animationEnabled && sceneStyle]}
    >
      <BottomTabAnimationContext.Provider value={interpolationProps}>
        {children}
      </BottomTabAnimationContext.Provider>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screens: {
    flex: 1,
    overflow: 'hidden',
  },
  scene: {
    flex: 1,
    pointerEvents: 'box-none',
  },
});
