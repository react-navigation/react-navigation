import {
  CommonActions,
  type NavigationAction,
  type NavigationState,
  type ParamListBase,
  type Router,
} from '@react-navigation/routers';
import * as React from 'react';

import { useNavigationBuilderContext } from './NavigationBuilderContext';
import { NavigationContext } from './NavigationProvider';
import type { EventMapBase, NavigationHelpers, NavigationProp } from './types';
import type { NavigationEventEmitter } from './useEventEmitter';

type Options<
  State extends NavigationState,
  ScreenOptions extends {},
  EventMap extends Record<string, any>,
> = {
  routes: State['routes'];
  getState: () => State;
  navigation: NavigationHelpers<ParamListBase, State> &
    Partial<NavigationProp<ParamListBase, string, any, any, any>>;
  canGoBack: (source?: string) => boolean;
  setOptions: (
    cb: (
      options: Record<string, Partial<ScreenOptions> | undefined>
    ) => Record<string, Partial<ScreenOptions> | undefined>
  ) => void;
  router: Router<State, NavigationAction>;
  emitter: NavigationEventEmitter<EventMap>;
};

type NavigationItem<
  State extends NavigationState,
  ScreenOptions extends {},
  EventMap extends Record<string, any>,
  ActionHelpers extends Record<string, (...args: any) => void>,
> = NavigationProp<
  ParamListBase,
  string,
  State,
  ScreenOptions,
  EventMap,
  ActionHelpers
>;

type NavigationCache<
  State extends NavigationState,
  ScreenOptions extends {},
  EventMap extends Record<string, any>,
  ActionHelpers extends Record<string, (...args: any) => void>,
> = Record<
  string,
  NavigationItem<State, ScreenOptions, EventMap, ActionHelpers>
>;

function useNavigationItemCache<
  State extends NavigationState,
  ScreenOptions extends {},
  EventMap extends EventMapBase,
  ActionHelpers extends Record<string, (...args: any) => void>,
>({
  getState,
  navigation,
  canGoBack,
  setOptions,
  router,
  emitter,
}: Omit<Options<State, ScreenOptions, EventMap>, 'routes'>) {
  const { withStackTrace } = useNavigationBuilderContext();

  const parentNavigation = React.use(NavigationContext);

  // Cache object which holds navigation objects for each screen
  // We use `React.useMemo` instead of `React.useRef` coz we want to invalidate it when deps change
  // In reality, these deps will rarely change, if ever
  return React.useMemo<{
    current: NavigationCache<State, ScreenOptions, EventMap, ActionHelpers>;
    routeNames: Record<string, string>;
    create: (
      route: State['routes'][number]
    ) => NavigationItem<State, ScreenOptions, EventMap, ActionHelpers>;
  }>(
    () => ({
      current: {},
      routeNames: {},
      create: (route) => {
        const dispatch = (
          thunk:
            | NavigationAction
            | ((state: State) => NavigationAction | null | undefined)
        ) => {
          withStackTrace(dispatch, () => {
            React.startTransition(() => {
              const action =
                typeof thunk === 'function' ? thunk(getState()) : thunk;

              if (action != null) {
                navigation.dispatch({ source: route.key, ...action });
              }
            });
          });
        };

        const actions = {
          ...router.actionCreators,
          ...CommonActions,
        };

        const helpers = Object.keys(actions).reduce<Record<string, () => void>>(
          (acc, name) => {
            const helper = (...args: any) =>
              withStackTrace(helper, () =>
                // @ts-expect-error: name is a valid key, but TypeScript is dumb
                dispatch(actions[name](...args))
              );

            acc[name] = helper;

            return acc;
          },
          {}
        );

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { emit, ...rest } = navigation;

        const item: NavigationItem<
          State,
          ScreenOptions,
          EventMap,
          ActionHelpers
        > = {
          ...rest,
          ...helpers,
          // FIXME: too much work to fix the types for now
          ...(emitter.create(route.key) as any),
          dispatch,
          canGoBack: () => canGoBack(route.key),
          getParent: (routeName) => {
            if (routeName === route.name) {
              // If the passed route name is the same as the current route's name,
              // we return the cached navigation object for the route
              return item;
            }

            if (routeName !== undefined) {
              const parent = parentNavigation?.getParent(routeName);

              if (parent === undefined) {
                throw new Error(
                  `Couldn't find a navigation object for '${routeName}' in current or any parent screens. Is your component inside the correct screen?`
                );
              }

              return parent;
            }

            return parentNavigation;
          },
          setOptions: (options: Partial<ScreenOptions>) => {
            setOptions((o) => ({
              ...o,
              [route.key]: { ...o[route.key], ...options },
            }));
          },
          isFocused: () => {
            const state = rest.getState();

            if (state.routes[state.index]?.key !== route.key) {
              return false;
            }

            // If the current screen is focused, we also need to check if parent navigator is focused
            // This makes sure that we return the focus state in the whole tree, not just this navigator
            return navigation ? navigation.isFocused() : true;
          },
        };

        return item;
      },
    }),
    [
      getState,
      parentNavigation,
      navigation,
      canGoBack,
      setOptions,
      router,
      emitter,
      withStackTrace,
    ]
  );
}

/**
 * Hook to cache navigation objects for each screen in the navigator.
 * It's important to cache them to make sure navigation objects don't change between renders.
 * This lets us apply optimizations like `React.memo` to minimize re-rendering screens.
 */
export function useNavigationCache<
  State extends NavigationState,
  ScreenOptions extends {},
  EventMap extends EventMapBase,
  ActionHelpers extends Record<string, (...args: any) => void>,
>({ routes, ...rest }: Options<State, ScreenOptions, EventMap>) {
  const cache = useNavigationItemCache<
    State,
    ScreenOptions,
    EventMap,
    ActionHelpers
  >(rest);

  const next = React.useMemo(() => {
    return routes.reduce<typeof cache.current>((acc, route) => {
      const previous =
        cache.routeNames[route.key] === route.name
          ? cache.current[route.key]
          : undefined;

      acc[route.key] = previous ?? cache.create(route);

      return acc;
    }, {});
  }, [cache, routes]);

  React.useInsertionEffect(() => {
    cache.current = next;
    cache.routeNames = Object.fromEntries(
      routes.map((route) => [route.key, route.name])
    );
  }, [cache, next, routes]);

  return next;
}
