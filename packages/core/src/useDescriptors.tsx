import type {
  NavigationAction,
  NavigationState,
  ParamListBase,
  PartialState,
  Router,
} from '@react-navigation/routers';
import * as React from 'react';
import useLatestCallback from 'use-latest-callback';

import { isArrayEqual } from './isArrayEqual';
import { isRecordEqual } from './isRecordEqual';
import {
  type AddKeyedListener,
  type AddListener,
  NavigationBuilderContext,
  useNavigationBuilderContext,
} from './NavigationBuilderContext';
import { NavigationProvider } from './NavigationProvider';
import { SceneView } from './SceneView';
import { ThemeContext } from './theming/ThemeContext';
import type {
  Descriptor,
  EventMapBase,
  NavigationHelpers,
  NavigationProp,
  RouteConfig,
  RouteProp,
  Theme,
} from './types';
import type { NavigationEventEmitter } from './useEventEmitter';
import { useNavigationCache } from './useNavigationCache';
import { useRouteCache } from './useRouteCache';

export type ScreenConfigWithParent<
  State extends NavigationState,
  ScreenOptions extends {},
  EventMap extends EventMapBase,
> = {
  keys: (string | undefined)[];
  options: (ScreenOptionsOrCallback<ScreenOptions> | undefined)[] | undefined;
  layout: ScreenLayout<ScreenOptions> | undefined;
  props: RouteConfig<
    ParamListBase,
    string,
    State,
    ScreenOptions,
    EventMap,
    unknown
  >;
};

// FIXME: in unoptimized hermes, v8 development mode etc,
// closures can keep their scope alive, so we extract these functions outside
const createRender = (element: React.JSX.Element) => () => element;

const createClearOptions =
  <T,>(
    setOptions: (cb: (o: Record<string, T>) => Record<string, T>) => void,
    key: string
  ) =>
  () =>
    setOptions((o) => {
      if (key in o) {
        const { [key]: _, ...rest } = o;
        return rest;
      }

      return o;
    });

const createCacheUpdate =
  <T,>(cache: { current: T }, next: T) =>
  () => {
    cache.current = next;
  };

type ScreenLayout<ScreenOptions extends {}> = (props: {
  route: RouteProp<ParamListBase, string>;
  options: ScreenOptions;
  navigation: any;
  theme: Theme;
  children: React.ReactElement;
}) => React.ReactElement;

type ScreenOptionsOrCallback<ScreenOptions extends {}> =
  | ScreenOptions
  | ((props: {
      route: RouteProp<ParamListBase, string>;
      navigation: any;
      theme: Theme;
    }) => ScreenOptions);

type Options<
  State extends NavigationState,
  ScreenOptions extends {},
  EventMap extends EventMapBase,
> = {
  screens: Record<
    string,
    ScreenConfigWithParent<State, ScreenOptions, EventMap>
  >;
  state: State;
  navigation: NavigationHelpers<ParamListBase, State>;
  screenOptions: ScreenOptionsOrCallback<ScreenOptions> | undefined;
  screenLayout: ScreenLayout<ScreenOptions> | undefined;
  onAction: (action: NavigationAction) => boolean;
  canGoBack: (source?: string) => boolean;
  getState: () => State;
  setState: (state: State) => void;
  subscribe: (callback: () => void) => () => void;
  addListener: AddListener;
  addKeyedListener: AddKeyedListener;
  onRouteFocus: (key: string) => void;
  router: Router<State, NavigationAction>;
  emitter: NavigationEventEmitter<EventMap>;
};

type DescriptorCache<
  State extends NavigationState,
  ScreenOptions extends {},
  EventMap extends EventMapBase,
  ActionHelpers extends Record<string, (...args: any) => void>,
> = Record<
  string,
  {
    descriptor: Descriptor<
      ScreenOptions,
      NavigationProp<
        ParamListBase,
        string,
        State,
        ScreenOptions,
        EventMap,
        ActionHelpers
      >,
      RouteProp<ParamListBase>
    >;
    deps: unknown[];
  }
>;

/**
 * Hook to create descriptor objects for the child routes.
 *
 * A descriptor object provides 3 things:
 * - Helper method to render a screen
 * - Options specified by the screen for the navigator
 * - Navigation object intended for the route
 */
export function useDescriptors<
  State extends NavigationState,
  ActionHelpers extends Record<string, (...args: any) => void>,
  ScreenOptions extends {},
  EventMap extends EventMapBase,
>({
  screens,
  state,
  navigation,
  screenOptions,
  screenLayout,
  onAction,
  canGoBack,
  getState,
  setState,
  subscribe,
  addListener,
  addKeyedListener,
  onRouteFocus,
  router,
  emitter,
}: Options<State, ScreenOptions, EventMap>) {
  const theme = React.use(ThemeContext);

  const [options, setOptions] = React.useState<
    Record<string, Partial<ScreenOptions> | undefined>
  >({});
  const {
    onDispatchAction,
    onEmitEvent,
    onOptionsChange,
    scheduleUpdate,
    flushUpdates,
    getIsStateEmitted,
    withStackTrace,
  } = useNavigationBuilderContext();

  const context = React.useMemo(
    () => ({
      navigation,
      onAction,
      canGoBack,
      addListener,
      addKeyedListener,
      onRouteFocus,
      onDispatchAction,
      onEmitEvent,
      onOptionsChange,
      getIsStateEmitted,
      scheduleUpdate,
      flushUpdates,
      withStackTrace,
    }),
    [
      navigation,
      onAction,
      canGoBack,
      addListener,
      addKeyedListener,
      onRouteFocus,
      onDispatchAction,
      onEmitEvent,
      onOptionsChange,
      getIsStateEmitted,
      scheduleUpdate,
      flushUpdates,
      withStackTrace,
    ]
  );

  const navigations = useNavigationCache<
    State,
    ScreenOptions,
    EventMap,
    ActionHelpers
  >({
    routes: state.routes,
    canGoBack,
    getState,
    navigation,
    setOptions,
    router,
    emitter,
  });

  const cachedRoutes = useRouteCache(state.routes);

  const getFocusedRouteKey = useLatestCallback(
    () => state.routes[state.index]?.key
  );

  const cache = React.useMemo<{
    current: DescriptorCache<State, ScreenOptions, EventMap, ActionHelpers>;
  }>(() => ({ current: {} }), []);

  const getOptions = (
    route: RouteProp<ParamListBase, string>,
    navigation: NavigationProp<
      ParamListBase,
      string,
      State,
      ScreenOptions,
      EventMap
    >,
    overrides: Partial<ScreenOptions> | undefined
  ) => {
    const config = screens[route.name];
    const screen = config?.props;

    const optionsList = [
      // The default `screenOptions` passed to the navigator
      screenOptions,
      // The `screenOptions` props passed to `Group` elements
      ...((config?.options
        ? config.options.filter(Boolean)
        : []) as ScreenOptionsOrCallback<ScreenOptions>[]),
      // The `options` prop passed to `Screen` elements,
      screen?.options,
      // The options set via `navigation.setOptions`
      overrides,
    ];

    return optionsList.reduce<ScreenOptions>(
      (acc, curr) =>
        Object.assign(
          acc,
          // @ts-expect-error: we check for function but TS still complains
          typeof curr !== 'function' ? curr : curr({ route, navigation, theme })
        ),
      {} as ScreenOptions
    );
  };

  const render = (
    route: RouteProp<ParamListBase, string>,
    navigation: NavigationProp<
      ParamListBase,
      string,
      State,
      ScreenOptions,
      EventMap
    >,
    customOptions: ScreenOptions,
    routeState: NavigationState | PartialState<NavigationState> | undefined,
    layout: ScreenLayout<ScreenOptions> | undefined
  ) => {
    const config = screens[route.name];
    const screen = config?.props;

    if (screen == null) {
      throw new Error(`Couldn't find a screen named '${route.name}'.`);
    }

    const clearOptions = createClearOptions(setOptions, route.key);

    let element = (
      <SceneView
        navigation={navigation}
        route={route}
        screen={screen}
        routeState={routeState}
        getFocusedRouteKey={getFocusedRouteKey}
        getState={getState}
        setState={setState}
        subscribe={subscribe}
        options={customOptions}
        clearOptions={clearOptions}
      />
    );

    if (layout != null) {
      element = layout({
        route,
        navigation,
        options: customOptions,
        // @ts-expect-error: in practice `theme` will be defined
        theme,
        children: element,
      });
    }

    return (
      <NavigationBuilderContext.Provider key={route.key} value={context}>
        <NavigationProvider navigation={navigation} route={route}>
          {element}
        </NavigationProvider>
      </NavigationBuilderContext.Provider>
    );
  };

  const next: DescriptorCache<State, ScreenOptions, EventMap, ActionHelpers> =
    {};

  const descriptors: Record<string, (typeof next)[string]['descriptor']> = {};

  for (const [i, route] of cachedRoutes.entries()) {
    const navigation = navigations[route.key];
    const overrides = options[route.key];

    if (navigation == null) {
      throw new Error(
        `Couldn't find a navigation object for route '${route.key}'.`
      );
    }

    const customOptions = getOptions(route, navigation, overrides);

    const routeState = state.routes[i]?.state;
    const config = screens[route.name];
    const screen = config?.props;

    const layout =
      // The `layout` prop passed to `Screen` elements,
      screen?.layout ??
      // The `screenLayout` props passed to `Group` elements
      config?.layout ??
      // The default `screenLayout` passed to the navigator
      screenLayout;

    const deps = [
      route,
      navigation,
      routeState,
      screen?.component,
      screen?.getComponent,
      screen?.children,
      layout,
      context,
      theme,
      getFocusedRouteKey,
      getState,
      setState,
      subscribe,
    ];

    const previous = cache.current[route.key];

    if (
      previous &&
      isArrayEqual(previous.deps, deps) &&
      isRecordEqual(previous.descriptor.options, customOptions)
    ) {
      next[route.key] = previous;
      descriptors[route.key] = previous.descriptor;

      continue;
    }

    const element = render(
      route,
      navigation,
      customOptions,
      routeState,
      layout
    );

    const descriptor = {
      route,
      navigation,
      render: createRender(element),
      options: customOptions,
    };

    descriptors[route.key] = descriptor;
    next[route.key] = {
      descriptor,
      deps,
    };
  }

  React.useInsertionEffect(createCacheUpdate(cache, next));

  return descriptors;
}
