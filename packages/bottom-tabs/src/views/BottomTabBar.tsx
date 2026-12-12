import {
  getDefaultSidebarWidth,
  getLabel,
  useFrameSize,
} from '@react-navigation/elements';
import {
  CommonActions,
  NavigationProvider,
  type ParamListBase,
  type TabNavigationState,
  useLinkBuilder,
  useLocale,
  useTheme,
} from '@react-navigation/native';
import * as React from 'react';
import {
  Animated,
  type ColorValue,
  type LayoutChangeEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import {
  type EdgeInsets,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import type { TabBarItemLabelVisibilityMode } from 'react-native-screens';

import type {
  BottomTabBarProps,
  BottomTabDescriptor,
  BottomTabDescriptorMap,
  BottomTabNavigationHelpers,
} from '../types';
import { TabBarLayoutCallbackContext } from '../utils/TabBarLayoutCallbackContext';
import { useIsKeyboardShown } from '../utils/useIsKeyboardShown';
import { useTabBarPosition } from '../utils/useTabBarPosition';
import { BottomTabItem } from './BottomTabItem';

type Props = BottomTabBarProps & {
  style?: Animated.WithAnimatedValue<StyleProp<ViewStyle>>;
};

const TABBAR_HEIGHT_UIKIT = 49;
const TABBAR_HEIGHT_UIKIT_COMPACT = 32;
const SPACING_UIKIT = 15;
const SPACING_MATERIAL = 12;
const DEFAULT_MAX_TAB_ITEM_WIDTH = 125;

const useNativeDriver = Platform.OS !== 'web';

type Options = {
  state: TabNavigationState<ParamListBase>;
  descriptors: BottomTabDescriptorMap;
};

const shouldUseHorizontalLabels = ({
  state,
  descriptors,
  dimensions,
}: Options & {
  dimensions: { height: number; width: number };
}) => {
  const focusedRoute = state.routes[state.index];
  const tabBarLabelPosition =
    focusedRoute == null
      ? undefined
      : descriptors[focusedRoute.key]?.options.tabBarLabelPosition;

  if (tabBarLabelPosition) {
    switch (tabBarLabelPosition) {
      case 'beside-icon':
        return true;
      case 'below-icon':
        return false;
    }
  }

  if (dimensions.width >= 768) {
    // Screen size matches a tablet
    const maxTabWidth = state.routes.reduce((acc, route) => {
      const flattenedStyle = StyleSheet.flatten(
        descriptors[route.key]?.options.tabBarItemStyle
      );

      if (flattenedStyle) {
        if (typeof flattenedStyle.width === 'number') {
          return acc + flattenedStyle.width;
        } else if (typeof flattenedStyle.maxWidth === 'number') {
          return acc + flattenedStyle.maxWidth;
        }
      }

      return acc + DEFAULT_MAX_TAB_ITEM_WIDTH;
    }, 0);

    return maxTabWidth <= dimensions.width;
  } else {
    return dimensions.width > dimensions.height;
  }
};

const isCompact = ({
  state,
  descriptors,
  dimensions,
}: Options & { dimensions: { height: number; width: number } }): boolean => {
  const focusedRoute = state.routes[state.index];
  const { tabBarPosition, tabBarVariant } =
    focusedRoute == null ? {} : (descriptors[focusedRoute.key]?.options ?? {});

  if (
    tabBarPosition === 'left' ||
    tabBarPosition === 'right' ||
    tabBarVariant === 'material'
  ) {
    return false;
  }

  const isLandscape = dimensions.width > dimensions.height;
  const horizontalLabels = shouldUseHorizontalLabels({
    state,
    descriptors,
    dimensions,
  });

  if (
    Platform.OS === 'ios' &&
    !Platform.isPad &&
    !Platform.isTV &&
    isLandscape &&
    horizontalLabels
  ) {
    return true;
  }

  return false;
};

export const getTabBarHeight = ({
  state,
  descriptors,
  dimensions,
  insets,
  style,
}: Options & {
  insets: EdgeInsets;
  dimensions: { height: number; width: number };
  style: Animated.WithAnimatedValue<StyleProp<ViewStyle>> | undefined;
}) => {
  const focusedRoute = state.routes[state.index];
  const tabBarPosition =
    focusedRoute == null
      ? undefined
      : descriptors[focusedRoute.key]?.options.tabBarPosition;

  const flattenedStyle = StyleSheet.flatten(style);
  const customHeight =
    flattenedStyle && 'height' in flattenedStyle
      ? flattenedStyle.height
      : undefined;

  if (typeof customHeight === 'number') {
    return customHeight;
  }

  const inset = insets[tabBarPosition === 'top' ? 'top' : 'bottom'];

  if (isCompact({ state, descriptors, dimensions })) {
    return TABBAR_HEIGHT_UIKIT_COMPACT + inset;
  }

  return TABBAR_HEIGHT_UIKIT + inset;
};

export function BottomTabBar({ state, navigation, descriptors, style }: Props) {
  const { colors } = useTheme();
  const { direction } = useLocale();
  const { buildHref } = useLinkBuilder();

  const focusedRoute = state.routes[state.index];

  if (focusedRoute == null) {
    throw new Error(`Couldn't find a route at index ${state.index}.`);
  }

  const focusedDescriptor = descriptors[focusedRoute.key];

  if (focusedDescriptor == null) {
    throw new Error(
      `Couldn't find a descriptor for route '${focusedRoute.key}'.`
    );
  }

  const focusedOptions = focusedDescriptor.options;

  const {
    tabBarLabelPosition,
    tabBarLabelVisibilityMode,
    tabBarHideOnKeyboard = false,
    tabBarVisibilityAnimationConfig,
    tabBarVariant = 'uikit',
    tabBarStyle,
    tabBarBackground,
    tabBarTransparent,
    tabBarActiveTintColor,
    tabBarInactiveTintColor,
    tabBarActiveBackgroundColor,
    tabBarInactiveBackgroundColor,
  } = focusedOptions;

  const tabBarPosition = useTabBarPosition(focusedOptions);

  if (
    tabBarVariant === 'material' &&
    tabBarPosition !== 'left' &&
    tabBarPosition !== 'right'
  ) {
    throw new Error(
      "The 'material' variant for tab bar is only supported when 'tabBarPosition' is set to 'left' or 'right'."
    );
  }

  if (
    tabBarLabelPosition === 'below-icon' &&
    tabBarVariant === 'uikit' &&
    (tabBarPosition === 'left' || tabBarPosition === 'right')
  ) {
    throw new Error(
      "The 'below-icon' label position for tab bar is only supported when 'tabBarPosition' is set to 'top' or 'bottom' when using the 'uikit' variant."
    );
  }

  const insets = useSafeAreaInsets();
  const isKeyboardShown = useIsKeyboardShown();

  const shouldShowTabBar = !(tabBarHideOnKeyboard && isKeyboardShown);

  const visibilityAnimationConfigRef = React.useRef(
    tabBarVisibilityAnimationConfig
  );

  React.useEffect(() => {
    visibilityAnimationConfigRef.current = tabBarVisibilityAnimationConfig;
  });

  const [isTabBarHidden, setIsTabBarHidden] = React.useState(!shouldShowTabBar);

  const [visible] = React.useState(
    () => new Animated.Value(shouldShowTabBar ? 1 : 0)
  );

  React.useEffect(() => {
    const visibilityAnimationConfig = visibilityAnimationConfigRef.current;

    let animation;

    if (shouldShowTabBar) {
      const animate =
        visibilityAnimationConfig?.show?.animation === 'spring'
          ? Animated.spring
          : Animated.timing;

      animation = animate(visible, {
        toValue: 1,
        useNativeDriver,
        duration: 250,
        ...visibilityAnimationConfig?.show?.config,
      });

      animation.start(({ finished }) => {
        if (finished) {
          setIsTabBarHidden(false);
        }
      });
    } else {
      // eslint-disable-next-line @eslint-react/set-state-in-effect
      setIsTabBarHidden(true);

      const animate =
        visibilityAnimationConfig?.hide?.animation === 'spring'
          ? Animated.spring
          : Animated.timing;

      animation = animate(visible, {
        toValue: 0,
        useNativeDriver,
        duration: 200,
        ...visibilityAnimationConfig?.hide?.config,
      });

      animation.start();
    }

    return () => animation.stop();
  }, [visible, shouldShowTabBar]);

  const [layout, setLayout] = React.useState({
    height: 0,
  });

  const sidebar = tabBarPosition === 'left' || tabBarPosition === 'right';

  const onLayout = React.use(TabBarLayoutCallbackContext);

  const onMeasure = React.useCallback(
    (width: number, height: number) => {
      onLayout?.(
        !sidebar && isTabBarHidden ? { width: 0, height: 0 } : { width, height }
      );

      if (sidebar) {
        return;
      }

      setLayout((layout) => {
        if (height === layout.height) {
          return layout;
        } else {
          return { height };
        }
      });
    },
    [onLayout, sidebar, isTabBarHidden]
  );

  const handleLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;

    onMeasure(width, height);
  };

  const tabBarRef = React.useRef<React.ComponentRef<typeof View>>(null);

  React.useLayoutEffect(() => {
    tabBarRef.current?.measure((_x, _y, width, height) => {
      onMeasure(width, height);
    });
  }, [onMeasure, tabBarPosition]);

  const { routes } = state;

  const tabBarHeight = useFrameSize((dimensions) =>
    getTabBarHeight({
      state,
      descriptors,
      insets,
      dimensions,
      style: [tabBarStyle, style],
    })
  );

  const hasHorizontalLabels = useFrameSize((dimensions) =>
    shouldUseHorizontalLabels({
      state,
      descriptors,
      dimensions,
    })
  );

  const compact = useFrameSize((dimensions) =>
    isCompact({ state, descriptors, dimensions })
  );

  const spacing =
    tabBarVariant === 'material' ? SPACING_MATERIAL : SPACING_UIKIT;

  const minSidebarWidth = useFrameSize((size) =>
    sidebar && hasHorizontalLabels ? getDefaultSidebarWidth(size) : 0
  );

  const tabBarBackgroundElement = tabBarBackground?.();

  return (
    <Animated.View
      ref={tabBarRef}
      style={[
        tabBarPosition === 'left'
          ? styles.start
          : tabBarPosition === 'right'
            ? styles.end
            : tabBarPosition === 'top'
              ? styles.top
              : styles.bottom,
        (
          Platform.OS === 'web'
            ? tabBarPosition === 'right'
            : (direction === 'rtl' && tabBarPosition === 'left') ||
              (direction !== 'rtl' && tabBarPosition === 'right')
        )
          ? { borderLeftWidth: StyleSheet.hairlineWidth }
          : (
                Platform.OS === 'web'
                  ? tabBarPosition === 'left'
                  : (direction === 'rtl' && tabBarPosition === 'right') ||
                    (direction !== 'rtl' && tabBarPosition === 'left')
              )
            ? { borderRightWidth: StyleSheet.hairlineWidth }
            : tabBarPosition === 'top'
              ? { borderBottomWidth: StyleSheet.hairlineWidth }
              : { borderTopWidth: StyleSheet.hairlineWidth },
        {
          backgroundColor:
            tabBarBackgroundElement != null ? 'transparent' : colors.background,
          borderColor: colors.border,
        },
        sidebar
          ? {
              paddingTop:
                (hasHorizontalLabels ? spacing : spacing / 2) + insets.top,
              paddingBottom:
                (hasHorizontalLabels ? spacing : spacing / 2) + insets.bottom,
              paddingStart:
                spacing + (tabBarPosition === 'left' ? insets.left : 0),
              paddingEnd:
                spacing + (tabBarPosition === 'right' ? insets.right : 0),
              minWidth: minSidebarWidth,
            }
          : [
              {
                transform: [
                  {
                    translateY: visible.interpolate({
                      inputRange: [0, 1],
                      outputRange: [
                        layout.height +
                          insets[tabBarPosition === 'top' ? 'top' : 'bottom'] +
                          StyleSheet.hairlineWidth,
                        0,
                      ],
                    }),
                  },
                ],
                // Absolutely position the tab bar so that the content is below it
                // This is needed to avoid gap at bottom when the tab bar is hidden
                position: isTabBarHidden ? 'absolute' : undefined,
              },
              {
                height: tabBarHeight,
                paddingBottom: tabBarPosition === 'bottom' ? insets.bottom : 0,
                paddingTop: tabBarPosition === 'top' ? insets.top : 0,
                paddingHorizontal: Math.max(insets.left, insets.right),
              },
            ],
        {
          pointerEvents: isTabBarHidden ? 'none' : 'auto',
        },
        tabBarTransparent ? styles.transparent : null,
        tabBarStyle,
      ]}
      onLayout={handleLayout}
    >
      <View style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}>
        {tabBarBackgroundElement}
      </View>
      <View
        role="tablist"
        style={sidebar ? styles.sideContent : styles.bottomContent}
      >
        {routes.map((route, index) => {
          const focused = index === state.index;
          const descriptor = descriptors[route.key];

          if (descriptor == null) {
            throw new Error(
              `Couldn't find a descriptor for route '${route.key}'.`
            );
          }

          const { options } = descriptor;

          const label =
            typeof options.tabBarLabel === 'function'
              ? options.tabBarLabel
              : getLabel(
                  { label: options.tabBarLabel, title: options.title },
                  route.name
                );

          const accessibilityLabel =
            options.tabBarAccessibilityLabel !== undefined
              ? options.tabBarAccessibilityLabel
              : typeof label === 'string'
                ? Platform.OS === 'android'
                  ? `${label}, ${index + 1} of ${routes.length}`
                  : `${label}, ${focused ? 'selected' : 'unselected'}`
                : undefined;

          return (
            <BottomTabBarItem
              key={route.key}
              route={route}
              descriptor={descriptor}
              navigation={navigation}
              navigatorKey={state.key}
              href={buildHref(route.name, route.params)}
              focused={focused}
              label={label}
              accessibilityLabel={accessibilityLabel}
              hasHorizontalLabels={hasHorizontalLabels}
              compact={compact}
              sidebar={sidebar}
              tabBarVariant={tabBarVariant}
              spacing={spacing}
              tabBarActiveTintColor={tabBarActiveTintColor}
              tabBarInactiveTintColor={tabBarInactiveTintColor}
              tabBarActiveBackgroundColor={tabBarActiveBackgroundColor}
              tabBarInactiveBackgroundColor={tabBarInactiveBackgroundColor}
              tabBarLabelVisibilityMode={tabBarLabelVisibilityMode}
            />
          );
        })}
      </View>
    </Animated.View>
  );
}

type BottomTabBarItemProps = {
  route: TabNavigationState<ParamListBase>['routes'][number];
  descriptor: BottomTabDescriptor;
  navigation: BottomTabNavigationHelpers;
  navigatorKey: string;
  href: string | undefined;
  focused: boolean;
  label: React.ComponentProps<typeof BottomTabItem>['label'];
  accessibilityLabel: string | undefined;
  hasHorizontalLabels: boolean;
  compact: boolean;
  sidebar: boolean;
  tabBarVariant: 'uikit' | 'material';
  spacing: number;
  tabBarActiveTintColor: ColorValue | undefined;
  tabBarInactiveTintColor: ColorValue | undefined;
  tabBarActiveBackgroundColor: ColorValue | undefined;
  tabBarInactiveBackgroundColor: ColorValue | undefined;
  tabBarLabelVisibilityMode: TabBarItemLabelVisibilityMode | undefined;
};

const BottomTabBarItem = React.memo(function BottomTabBarItem({
  route,
  descriptor,
  navigation,
  navigatorKey,
  href,
  focused,
  label,
  accessibilityLabel,
  hasHorizontalLabels,
  compact,
  sidebar,
  tabBarVariant,
  spacing,
  tabBarActiveTintColor,
  tabBarInactiveTintColor,
  tabBarActiveBackgroundColor,
  tabBarInactiveBackgroundColor,
  tabBarLabelVisibilityMode,
}: BottomTabBarItemProps) {
  const { options } = descriptor;

  const onPress = () => {
    const isRepeatedPress = focused && options.tabBarSelectionEnabled !== false;

    const event = navigation.emit({
      type: 'tabPress',
      target: route.key,
      canPreventDefault: true,
      data: {
        behavior: {
          scrollToTop:
            isRepeatedPress &&
            options.tabBarRepeatedPressBehavior?.scrollToTop !== false,
          popToTop:
            isRepeatedPress &&
            options.tabBarRepeatedPressBehavior?.popToTop !== false,
        },
      },
    });

    if (
      !focused &&
      !event.defaultPrevented &&
      options.tabBarSelectionEnabled !== false
    ) {
      React.startTransition(() => {
        navigation.dispatch({
          ...CommonActions.navigate(route.name, route.params),
          target: navigatorKey,
        });
      });
    }
  };

  const onLongPress = () => {
    navigation.emit({
      type: 'tabLongPress',
      target: route.key,
    });
  };

  return (
    <NavigationProvider navigation={descriptor.navigation} route={route}>
      <BottomTabItem
        href={href}
        route={route}
        descriptor={descriptor}
        focused={focused}
        horizontal={hasHorizontalLabels}
        compact={compact}
        sidebar={sidebar}
        variant={tabBarVariant}
        onPress={onPress}
        onLongPress={onLongPress}
        accessibilityLabel={accessibilityLabel}
        testID={options.tabBarButtonTestID}
        allowFontScaling={options.tabBarAllowFontScaling}
        activeTintColor={tabBarActiveTintColor}
        inactiveTintColor={tabBarInactiveTintColor}
        activeBackgroundColor={tabBarActiveBackgroundColor}
        inactiveBackgroundColor={tabBarInactiveBackgroundColor}
        rippleColor={options.tabBarRippleColor}
        button={options.tabBarButton}
        icon={options.tabBarIcon}
        badge={options.tabBarBadge}
        badgeStyle={options.tabBarBadgeStyle}
        label={label}
        labelVisibilityMode={tabBarLabelVisibilityMode}
        labelStyle={options.tabBarLabelStyle}
        iconSize={options.tabBarIconSize}
        iconStyle={options.tabBarIconStyle}
        style={[
          sidebar
            ? {
                marginVertical: hasHorizontalLabels
                  ? tabBarVariant === 'material'
                    ? 0
                    : 1
                  : spacing / 2,
              }
            : styles.bottomItem,
          options.tabBarItemStyle,
        ]}
      />
    </NavigationProvider>
  );
});

const styles = StyleSheet.create({
  start: {
    top: 0,
    bottom: 0,
    start: 0,
  },
  end: {
    top: 0,
    bottom: 0,
    end: 0,
  },
  top: {
    start: 0,
    end: 0,
    top: 0,
    elevation: 8,
  },
  bottom: {
    start: 0,
    end: 0,
    bottom: 0,
    elevation: 8,
  },
  transparent: {
    position: 'absolute',
    backgroundColor: 'transparent',
    borderTopWidth: 0,
    borderBottomWidth: 0,
    borderLeftWidth: 0,
    borderRightWidth: 0,
    elevation: 0,
    zIndex: 1,
  },
  bottomContent: {
    flex: 1,
    flexDirection: 'row',
  },
  sideContent: {
    flex: 1,
    flexDirection: 'column',
  },
  bottomItem: {
    flex: 1,
  },
});
