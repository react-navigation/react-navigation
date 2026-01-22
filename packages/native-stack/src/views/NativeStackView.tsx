import {
  getHeaderTitle,
  Header,
  HeaderBackButton,
  HeaderBackContext,
  useHeaderHeight,
} from '@react-navigation/elements';
import {
  ActivityView,
  SafeAreaProviderCompat,
  Screen,
} from '@react-navigation/elements/internal';
import {
  type NavigationRoute,
  type ParamListBase,
  type StackNavigationState,
  useLinkBuilder,
} from '@react-navigation/native';
import * as React from 'react';
import { Animated, Platform, StyleSheet } from 'react-native';

import type {
  NativeStackDescriptor,
  NativeStackDescriptorMap,
  NativeStackNavigationHelpers,
} from '../types';
import { getModalRouteKeys } from '../utils/getModalRoutesKeys';
import { AnimatedHeaderHeightContext } from '../utils/useAnimatedHeaderHeight';

type Props = {
  state: StackNavigationState<ParamListBase>;
  navigation: NativeStackNavigationHelpers;
  descriptors: NativeStackDescriptorMap;
};

const TRANSPARENT_PRESENTATIONS = [
  'transparentModal',
  'containedTransparentModal',
];

export function NativeStackView({ state, descriptors }: Props) {
  const parentHeaderBack = React.use(HeaderBackContext);
  const { buildHref } = useLinkBuilder();

  const activeRoutes = state.routes.slice(0, state.index + 1);
  const modalRouteKeys = getModalRouteKeys(activeRoutes, descriptors);

  const lastOpaqueIndex = activeRoutes.findLastIndex((route) => {
    const presentation = descriptors[route.key]?.options.presentation;

    return (
      presentation == null || !TRANSPARENT_PRESENTATIONS.includes(presentation)
    );
  });

  const [savedNestedStateRouteKeys, setSavedNestedStateRouteKeys] =
    React.useState<string[]>([]);

  // Nested navigators clean up `route.state` when the screen is paused with `Activity`
  // So we remember routes which had state until they are removed
  const nestedStateRouteKeys = state.routes
    .filter(
      (route) =>
        route.state != null || savedNestedStateRouteKeys.includes(route.key)
    )
    .map((route) => route.key);

  if (
    nestedStateRouteKeys.some((key) => !savedNestedStateRouteKeys.includes(key))
  ) {
    setSavedNestedStateRouteKeys(nestedStateRouteKeys);
  }

  return (
    <SafeAreaProviderCompat>
      {state.routes.map((route, i) => {
        const isFocused = state.index === i;
        const previousKey = activeRoutes[i - 1]?.key;
        const nextKey = activeRoutes[i + 1]?.key;
        const previousDescriptor = previousKey
          ? descriptors[previousKey]
          : undefined;
        const descriptor = descriptors[route.key];

        if (descriptor == null) {
          throw new Error(
            `Couldn't find a descriptor for route '${route.key}'.`
          );
        }

        const { inactiveBehavior = 'pause' } = descriptor.options;

        const isVisible = i >= lastOpaqueIndex && i <= state.index;

        const isInactive = i > state.index;

        const isBeforeLast = i === activeRoutes.length - 2;

        const isNextScreenModal = nextKey
          ? modalRouteKeys.includes(nextKey)
          : false;

        const activityMode =
          // Render focused screens normally
          isFocused
            ? 'normal'
            : // Unpause preloaded and retained screens so updates are visible
              // This lets effects on those screens run
              inactiveBehavior === 'none' || isInactive || isVisible
              ? 'inert'
              : inactiveBehavior === 'unmount' &&
                  !isNextScreenModal &&
                  !isBeforeLast &&
                  !nestedStateRouteKeys.includes(route.key)
                ? 'unmounted'
                : 'paused';

        if (activityMode === 'unmounted') {
          return null;
        }

        const element = (
          <SceneView
            route={route}
            descriptor={descriptor}
            previousDescriptor={previousDescriptor}
            parentHeaderBack={parentHeaderBack}
            buildHref={buildHref}
            focused={isFocused}
            activityMode={activityMode}
            visible={isVisible}
          />
        );

        if (Platform.OS !== 'web' || !modalRouteKeys.includes(route.key)) {
          return <React.Fragment key={route.key}>{element}</React.Fragment>;
        }

        // Keep the dialog open if focused or if there's another modal on top
        const isDialogOpen = (isFocused || isNextScreenModal) && !isInactive;

        return (
          <Dialog key={route.key} open={isDialogOpen}>
            {element}
          </Dialog>
        );
      })}
    </SafeAreaProviderCompat>
  );
}

type SceneViewProps = {
  route: NavigationRoute<ParamListBase, string>;
  descriptor: NativeStackDescriptor;
  previousDescriptor: NativeStackDescriptor | undefined;
  parentHeaderBack: React.ContextType<typeof HeaderBackContext>;
  buildHref: ReturnType<typeof useLinkBuilder>['buildHref'];
  focused: boolean;
  activityMode: 'normal' | 'inert' | 'paused';
  visible: boolean;
};

const SceneView = React.memo(function SceneView({
  route,
  descriptor,
  previousDescriptor,
  parentHeaderBack,
  buildHref,
  focused,
  activityMode,
  visible,
}: SceneViewProps) {
  const { options, navigation, render } = descriptor;

  const headerBack = previousDescriptor
    ? {
        title: getHeaderTitle(
          previousDescriptor.options,
          previousDescriptor.route.name
        ),
        href: buildHref(
          previousDescriptor.route.name,
          previousDescriptor.route.params
        ),
      }
    : parentHeaderBack;

  const canGoBack = headerBack != null;

  const {
    header,
    headerShown,
    headerBackIcon,
    headerLeft,
    headerTransparent,
    headerBackTitle,
    presentation,
    contentStyle,
    ...rest
  } = options;

  const content = (
    <Screen
      key={route.key}
      focused={focused}
      route={route}
      navigation={navigation}
      headerShown={headerShown}
      headerTransparent={headerTransparent}
      pageOverflowEnabled={presentation == null || presentation === 'card'}
      contentStyle={contentStyle}
      header={
        header !== undefined ? (
          header({
            back: headerBack,
            options,
            route,
            navigation,
          })
        ) : (
          <Header
            {...rest}
            back={headerBack}
            title={getHeaderTitle(options, route.name)}
            headerLeft={
              typeof headerLeft === 'function'
                ? ({ label, ...rest }) =>
                    headerLeft({
                      ...rest,
                      label: headerBackTitle ?? label,
                    })
                : headerLeft === undefined && canGoBack
                  ? ({ tintColor, label, ...rest }) => (
                      <HeaderBackButton
                        {...rest}
                        label={headerBackTitle ?? label}
                        tintColor={tintColor}
                        icon={headerBackIcon}
                        onPress={navigation.goBack}
                      />
                    )
                  : headerLeft
            }
            headerTransparent={headerTransparent}
          />
        )
      }
      style={{
        ...(presentation != null &&
        TRANSPARENT_PRESENTATIONS.includes(presentation)
          ? { backgroundColor: 'transparent' }
          : null),
      }}
    >
      <HeaderBackContext.Provider value={headerBack}>
        <AnimatedHeaderHeightProvider>{render()}</AnimatedHeaderHeightProvider>
      </HeaderBackContext.Provider>
    </Screen>
  );

  return (
    <ActivityView
      mode={activityMode}
      visible={visible}
      style={StyleSheet.absoluteFill}
    >
      {content}
    </ActivityView>
  );
});

const Dialog = ({
  open,
  children,
}: {
  open: boolean;
  children: React.ReactNode;
}) => {
  const dialogRef = React.useRef<HTMLDialogElement>(null);

  React.useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else {
      if (dialog.open) {
        dialog.close();
      }
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        maxWidth: '100%',
        maxHeight: '100%',
        margin: 0,
        padding: 0,
        border: 'none',
        background: 'transparent',
      }}
    >
      {children}
    </dialog>
  );
};

const AnimatedHeaderHeightProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const headerHeight = useHeaderHeight();
  const [animatedHeaderHeight] = React.useState(
    () => new Animated.Value(headerHeight)
  );

  React.useEffect(() => {
    animatedHeaderHeight.setValue(headerHeight);
  }, [animatedHeaderHeight, headerHeight]);

  return (
    <AnimatedHeaderHeightContext.Provider value={animatedHeaderHeight}>
      {children}
    </AnimatedHeaderHeightContext.Provider>
  );
};
