import {
  CommonActions,
  type CurrentRender,
  findFocusedRoute,
  getActionFromState as getActionFromStateDefault,
  getPathFromState as getPathFromStateDefault,
  getStateFromPath as getStateFromPathDefault,
  type NavigationContainerRef,
  type NavigationState,
  type ParamListBase,
  type PartialState,
  useNavigationIndependentTree,
} from '@react-navigation/core';
import isEqual from 'fast-deep-equal';
import * as React from 'react';

import { createMemoryHistory } from './createMemoryHistory';
import { ServerContext } from './server/ServerContext';
import type { LinkingOptions } from './types';
import type { Thenable } from './useThenable';

/**
 * History delta already applied by the browser when handling `popstate`
 * The value 'replace' means the delta is unknown, so we can only replace
 */
type PopStateDelta = number | 'replace';

type PathOptions = {
  config: LinkingOptions<ParamListBase>['config'];
  getStateFromPath: typeof getStateFromPathDefault;
  getPathFromState: typeof getPathFromStateDefault;
};

const getRoutesUntilIndex = (state: NavigationState) =>
  state.routes.slice(0, state.index + 1);

/**
 * Get the state object to construct the path from.
 *
 * We use the root state as the base, and fallback to existing `route.state`.
 * If a navigator mounts later, this ensures we don't remove it from URL.
 * It could happen during suspense, hydration, conditional rendering etc.
 */
const getStateForPath = (
  state: NavigationState | PartialState<NavigationState>,
  fallbackState: NavigationState | PartialState<NavigationState> | undefined
): Omit<PartialState<NavigationState>, 'stale'> => {
  const index = state.index ?? state.routes.length - 1;
  const route = state.routes[index];

  if (route == null) {
    return state;
  }

  const fallbackRoute = fallbackState?.routes[index];

  if (
    (fallbackRoute != null &&
      'key' in fallbackRoute &&
      typeof fallbackRoute?.key === 'string' &&
      typeof route?.key === 'string' &&
      fallbackRoute.key !== route.key) ||
    route.name !== fallbackRoute?.name
  ) {
    return state;
  }

  const childState = route.state
    ? getStateForPath(route.state, fallbackRoute.state)
    : fallbackRoute.state;

  if (route.state === childState) {
    return state;
  }

  return {
    ...state,
    routes: state.routes.map((item) =>
      item === route ? { ...item, state: childState } : item
    ),
  };
};

/**
 * Get the path for the state based on the linking options.
 */
const getPathForState = (
  state: NavigationState | PartialState<NavigationState>,
  { config, getStateFromPath, getPathFromState }: PathOptions
): string => {
  const route = findFocusedRoute(state);

  // If the `route` object contains a `path`, use that path as long as `route.name` and `params` still match
  // This makes sure that we preserve the original URL for wildcard routes
  if (route?.path) {
    let stateForPath: PartialState<NavigationState> | undefined;

    try {
      stateForPath = getStateFromPath(route.path, config);
    } catch (e) {
      console.error(e);

      stateForPath = undefined;
    }

    if (stateForPath) {
      const focusedRoute = findFocusedRoute(stateForPath);

      if (
        focusedRoute &&
        focusedRoute.name === route.name &&
        isEqual(focusedRoute.params, route.params)
      ) {
        return route.path;
      }
    }
  }

  return getPathFromState(state, config);
};

/**
 * Calculate total history length including both navigator history and route history
 */
const getTotalHistoryLength = (state: NavigationState): number => {
  const routes = getRoutesUntilIndex(state);

  const baseHistoryLength = state.history
    ? state.history.length
    : routes.length;

  const routeHistoryLength = routes.reduce((acc, r) => {
    return acc + (r.history ? r.history.length : 0);
  }, 0);

  return baseHistoryLength + routeHistoryLength;
};

/**
 * Find the matching navigation state that changed between 2 navigation states
 * e.g.: a -> b -> c -> d and a -> b -> c -> e -> f, if history in b changed, b is the matching state
 */
const findMatchingState = <T extends NavigationState>(
  a: T | undefined,
  b: T | undefined
): [T | undefined, T | undefined] => {
  if (a === undefined || b === undefined || a.key !== b.key) {
    return [undefined, undefined];
  }

  const aHistoryLength = getTotalHistoryLength(a);
  const bHistoryLength = getTotalHistoryLength(b);

  const aRoute = a.routes[a.index];
  const bRoute = b.routes[b.index];

  if (aRoute == null || bRoute == null) {
    return [a, b];
  }

  const aChildState = aRoute.state as T | undefined;
  const bChildState = bRoute.state as T | undefined;

  // Stop here if this is the state object that changed:
  // - total history length is different (including route.history)
  // - focused routes are different
  // - route.history length is different
  // - one of them doesn't have child state
  // - child state keys are different
  if (
    aHistoryLength !== bHistoryLength ||
    aRoute.key !== bRoute.key ||
    (aRoute.history?.length || 0) !== (bRoute.history?.length || 0) ||
    aChildState === undefined ||
    bChildState === undefined ||
    aChildState.key !== bChildState.key
  ) {
    return [a, b];
  }

  return findMatchingState(aChildState, bChildState);
};

/**
 * Calculate the history delta between 2 navigation states.
 * If no common navigation state is found, only replace the history entry.
 */
const getHistoryDelta = (
  previous: NavigationState | undefined,
  next: NavigationState | undefined
): PopStateDelta => {
  const [previousFocused, nextFocused] = findMatchingState(previous, next);

  return previousFocused && nextFocused
    ? getTotalHistoryLength(nextFocused) -
        getTotalHistoryLength(previousFocused)
    : 'replace';
};

/**
 * Check if navigator history matches between committed and latest state.
 */
const hasMatchingBackHistory = (
  current: NavigationState,
  latest: NavigationState
): boolean => {
  if (current.history !== undefined || latest.history !== undefined) {
    return isEqual(current.history, latest.history);
  }

  return current.routes
    .slice(0, Math.min(current.index, latest.index) + 1)
    .every((route, i) => route.key === latest.routes[i]?.key);
};

/**
 * Check if the state change is popping the last route or history entry.
 */
const isPoppingLastEntry = (
  current: NavigationState,
  record: NavigationState
): boolean => {
  const currentRoute = current.routes[current.index];
  const recordRoute = record.routes[record.index];

  if (currentRoute == null || recordRoute == null) {
    return false;
  }

  const currentRouteHistory = currentRoute.history;
  const recordRouteHistory = recordRoute.history ?? [];

  if (currentRouteHistory?.length) {
    return (
      currentRoute.key === recordRoute.key &&
      currentRouteHistory.length === recordRouteHistory.length + 1
    );
  }

  if (current.history && record.history) {
    return current.history.length === record.history.length + 1;
  }

  const currentRoutes = getRoutesUntilIndex(current);
  const recordRoutes = getRoutesUntilIndex(record);

  if (currentRoutes.length === recordRoutes.length + 1) {
    return recordRoutes.every((route, i) => {
      const currentRoute = currentRoutes[i];

      return currentRoute != null && route.key === currentRoute.key;
    });
  }

  return false;
};

/**
 * Run async function in series as it's called.
 */
const series = (cb: () => Promise<void>) => {
  let queue = Promise.resolve();

  const callback = () => {
    // eslint-disable-next-line promise/no-callback-in-promise
    queue = queue.then(cb).catch((e) => {
      console.error(e);
    });
  };

  return callback;
};

const linkingHandlers = new Set<symbol>();

export function useLinking<ParamList extends ParamListBase>(
  ref: React.RefObject<NavigationContainerRef<ParamList> | null>,
  {
    enabled = true,
    config,
    getStateFromPath = getStateFromPathDefault,
    getPathFromState = getPathFromStateDefault,
    getActionFromState = getActionFromStateDefault,
  }: LinkingOptions<ParamList>
) {
  const independent = useNavigationIndependentTree();

  React.useEffect(() => {
    if (process.env.NODE_ENV === 'production') {
      return undefined;
    }

    if (independent) {
      return undefined;
    }

    if (enabled !== false && linkingHandlers.size) {
      console.error(
        [
          'Looks like you have configured linking in multiple places. This is likely an error since deep links should only be handled in one place to avoid conflicts. Make sure that:',
          "- You don't have multiple NavigationContainers in the app each with 'linking' enabled",
          '- Only a single instance of the root component is rendered',
        ]
          .join('\n')
          .trim()
      );
    }

    const handler = Symbol();

    if (enabled !== false) {
      linkingHandlers.add(handler);
    }

    return () => {
      linkingHandlers.delete(handler);
    };
  }, [enabled, independent]);

  const server = React.use(ServerContext);

  const [history] = React.useState(() => {
    if (server || typeof window === 'undefined') {
      return undefined;
    }

    return createMemoryHistory();
  });

  // We store these options in ref to avoid re-creating getInitialState and re-subscribing listeners
  // This lets user avoid wrapping the items in `React.useCallback` or `React.useMemo`
  // Not re-creating `getInitialState` is important coz it makes it easier for the user to use in an effect
  const enabledRef = React.useRef(enabled);
  const configRef = React.useRef(config);
  const getStateFromPathRef = React.useRef(getStateFromPath);
  const getPathFromStateRef = React.useRef(getPathFromState);
  const getActionFromStateRef = React.useRef(getActionFromState);

  React.useEffect(() => {
    enabledRef.current = enabled;
    configRef.current = config;
    getStateFromPathRef.current = getStateFromPath;
    getPathFromStateRef.current = getPathFromState;
    getActionFromStateRef.current = getActionFromState;
  });

  // Navigators write their state here during render on the server
  // Only the container handling the location gets it, so other containers don't overwrite it
  const [currentRender] = React.useState<CurrentRender | undefined>(() =>
    server && enabled && !independent ? {} : undefined
  );

  if (server && currentRender) {
    // Effects don't run on the server, so the URL is never updated to match the rendered state
    // Instead we let the server get the path, so it can redirect if it doesn't match the location
    // Mutating values like this is not safe in concurrent mode, but it doesn't apply to SSR
    server.getPath = () =>
      currentRender.state
        ? getPathForState(currentRender.state, {
            config,
            getStateFromPath,
            getPathFromState,
          })
        : undefined;
  }

  const validateRoutesNotExistInRootState = React.useCallback(
    (
      state: PartialState<NavigationState> | undefined,
      rootState: NavigationState | undefined
    ) => {
      // Make sure that the routes in the state exist in the root navigator
      // Otherwise there's an error in the linking configuration
      return state?.routes.some((r) => !rootState?.routeNames.includes(r.name));
    },
    []
  );

  const getInitialState = React.useCallback(() => {
    let value: PartialState<NavigationState> | undefined;

    if (enabledRef.current) {
      const location = server
        ? server.location
        : typeof window !== 'undefined'
          ? window.location
          : undefined;

      const path = location ? location.pathname + location.search : undefined;

      if (path) {
        try {
          value = getStateFromPathRef.current(path, configRef.current);
        } catch (e) {
          console.error(e);

          value = undefined;
        }
      }
    }

    const thenable: Thenable<PartialState<NavigationState> | undefined> = {
      then(onfulfilled) {
        return Promise.resolve(onfulfilled ? onfulfilled(value) : value);
      },
    };

    return thenable;
    // eslint-disable-next-line @eslint-react/exhaustive-deps
  }, []);

  const previousIndexRef = React.useRef<number | undefined>(undefined);
  const previousStateRef = React.useRef<NavigationState | undefined>(undefined);
  const pendingPopStateRef = React.useRef<
    { state: NavigationState | undefined; delta: PopStateDelta } | undefined
  >(undefined);

  React.useEffect(() => {
    if (!history) {
      return;
    }

    previousIndexRef.current = history.index;

    return history.listen(() => {
      const navigation = ref.current;

      if (!navigation || !enabled) {
        return;
      }

      const { location } = window;

      const path = location.pathname + location.search;
      const index = history.index;

      const previousIndex = previousIndexRef.current ?? 0;

      previousIndexRef.current = index;

      const rollbackHistory = () => {
        const delta = previousIndex - index;

        if (delta === 0) {
          return;
        }

        history
          .go(delta)
          // eslint-disable-next-line promise/always-return
          ?.then(() => {
            previousIndexRef.current = history.index;
          })
          .catch(() => {
            // The navigation was interrupted
          });
      };

      const rollbackHistoryIfPrevented = (
        callback: () => void,
        pendingDelta: PopStateDelta
      ) => {
        let removePrevented = false;
        let actionChangedState = false;

        const unsubscribeEvent = navigation.addListener(
          '__unsafe_event__',
          (e) => {
            if (e.data.type === 'beforeRemove' && e.data.defaultPrevented) {
              removePrevented = true;
            }
          }
        );

        // After preventing remove, user may synchronously continue navigation
        // This is common when showing a confirmation dialog
        // If this action produces an update, we don't want to rollback the history
        const unsubscribeAction = navigation.addListener(
          '__unsafe_action__',
          (e) => {
            if (!e.data.noop) {
              actionChangedState = true;
            }
          }
        );

        try {
          callback();
        } finally {
          unsubscribeEvent();
          unsubscribeAction();
        }

        if (actionChangedState) {
          // The change may be committed later, e.g. with transitions
          // Remember the delta so it can be subtracted when syncing the commit
          pendingPopStateRef.current = {
            state: navigation.getRootState(),
            delta: pendingDelta,
          };
        } else if (removePrevented) {
          rollbackHistory();
        }
      };

      const dispatch = (
        action: Parameters<typeof navigation.dispatch>[0],
        pendingDelta: PopStateDelta
      ) => {
        rollbackHistoryIfPrevented(
          () => navigation.dispatch(action),
          pendingDelta
        );
      };

      const resetRoot = (
        state: Parameters<typeof navigation.resetRoot>[0],
        pendingDelta: PopStateDelta
      ) => {
        rollbackHistoryIfPrevented(
          () => navigation.resetRoot(state),
          pendingDelta
        );
      };

      // When browser back/forward is clicked, we first need to check if state object for this index exists
      // If it does we'll reset to that state object
      // Otherwise, we'll handle it like a regular deep link
      const record = history.get(index);

      if (record?.path === path && record?.state) {
        const pending = pendingPopStateRef.current;

        // Use the state synced to browser history or the result of a pending traversal,
        // since the store may already contain another navigation that hasn't committed yet.
        const currentState = pending?.state ?? previousStateRef.current;

        const [currentFocused, recordFocused] = findMatchingState(
          currentState,
          record.state
        );

        const [latestFocused] = findMatchingState(
          navigation.getRootState(),
          record.state
        );

        const [pendingFocused] = findMatchingState(
          previousStateRef.current,
          pending?.state
        );

        const currentRoute = currentFocused?.routes[currentFocused.index];
        const latestRoute =
          latestFocused &&
          getRoutesUntilIndex(latestFocused).find(
            (route) => route.key === currentRoute?.key
          );

        if (
          previousIndex - index === 1 &&
          currentFocused &&
          recordFocused &&
          latestFocused &&
          currentFocused.key === latestFocused.key &&
          // Only combine pending browser history deltas within the same navigator,
          // as history lengths from different navigators aren't comparable.
          (!pending?.state || pendingFocused?.key === currentFocused.key) &&
          // We don't want to dispatch `goBack` if route history has grown since,
          // as we can't specify the entry to go back from.
          // We can only specify route to go back from with `source`.
          // Entries removed since are fine, they were already popped by a back action.
          (latestRoute?.history?.length ?? 0) <=
            (currentRoute?.history?.length ?? 0) &&
          hasMatchingBackHistory(currentFocused, latestFocused) &&
          isPoppingLastEntry(currentFocused, recordFocused)
        ) {
          // If we detect that the state change is popping the last entry
          // Dispatch a back action instead of resetting to the state
          // This makes sure changes to history state since the entry was added don't get lost
          dispatch(
            {
              ...CommonActions.goBack(),
              target: currentFocused.key,
              // If another back action already removed the source, go back
              // from the current route in the same navigator instead.
              source: latestRoute?.key,
            },
            // Stack on any delta from a previous `popstate` that hasn't committed yet
            pending?.delta === 'replace' ? 'replace' : (pending?.delta ?? 0) - 1
          );
        } else {
          // The browser already moved from the current state to the record's state
          // We measure the delta from the last synced state,
          // since that's what the pending delta gets subtracted from when syncing the commit
          resetRoot(
            record.state,
            getHistoryDelta(previousStateRef.current, record.state)
          );
        }

        return;
      }

      const rootState = navigation.getRootState();

      let state: PartialState<NavigationState> | undefined;

      try {
        state = getStateFromPathRef.current(path, configRef.current, rootState);
      } catch (e) {
        console.error(e);

        state = undefined;
      }

      // Make sure that the routes in the state exist in the root navigator
      // Otherwise there's an error in the linking configuration
      if (state && validateRoutesNotExistInRootState(state, rootState)) {
        return;
      }

      // We should only dispatch an action when going forward
      // Otherwise the action will likely add items to history, which would mess things up
      const action =
        state && index > previousIndex
          ? getActionFromStateRef.current(state, configRef.current)
          : undefined;

      if (action !== undefined) {
        try {
          dispatch(
            {
              target: rootState?.key,
              ...action,
            },
            'replace'
          );
        } catch (e) {
          // Ignore any errors from deep linking.
          // This could happen in case of malformed links, navigation object not being initialized etc.
          console.warn(
            `An error occurred when trying to handle the link '${path}': ${
              typeof e === 'object' && e != null && 'message' in e
                ? e.message
                : e
            }`
          );
        }
      } else {
        // If current path didn't return any state, we should revert to initial state
        resetRoot(state, 'replace');
      }
    });
  }, [enabled, history, ref, validateRoutesNotExistInRootState]);

  React.useEffect(() => {
    if (!enabled || !history) {
      return;
    }

    const getPathForRoute = (
      route: ReturnType<typeof findFocusedRoute>,
      state: NavigationState | PartialState<NavigationState>
    ): string => {
      let path = getPathForState(state, {
        config: configRef.current,
        getStateFromPath: getStateFromPathRef.current,
        getPathFromState: getPathFromStateRef.current,
      });

      const previousRoute = previousStateRef.current
        ? findFocusedRoute(previousStateRef.current)
        : undefined;

      // Preserve the hash if the route didn't change
      if (
        previousRoute &&
        route &&
        'key' in previousRoute &&
        'key' in route &&
        previousRoute.key === route.key
      ) {
        path = path + location.hash;
      }

      return path;
    };

    if (ref.current) {
      // We need to record the current metadata on the first render if they aren't set
      // This will allow the initial state to be in the history entry
      const state = ref.current.getRootState();

      if (state) {
        const stateForPath = getStateForPath(state, ref.current.getState());

        const route = findFocusedRoute(stateForPath);
        const path = getPathForRoute(route, stateForPath);

        if (previousStateRef.current === undefined) {
          previousStateRef.current = state;
        }

        history.replace({ path, state });
        previousIndexRef.current = history.index;
      }
    }

    const onUpdate = async () => {
      const navigation = ref.current;

      if (!navigation || !enabled) {
        return;
      }

      const previousState = previousStateRef.current;
      const state = navigation.getRootState();

      // root state may not available, for example when root navigators switch inside the container
      if (!state) {
        return;
      }

      // Skip if the state hasn't changed since we last synced it
      if (previousState === state) {
        return;
      }

      const stateForPath = getStateForPath(state, navigation.getState());

      const route = findFocusedRoute(stateForPath);
      const path = getPathForRoute(route, stateForPath);

      const pendingPopStateDelta = pendingPopStateRef.current?.delta;

      previousStateRef.current = state;
      pendingPopStateRef.current = undefined;

      // To detect the kind of state change, we need to:
      // - Find the common focused navigation state in previous and current state
      // - If only the route keys changed, compare history/routes.length to check if we go back/forward/replace
      // - If no common focused navigation state found, it's a replace
      const delta = getHistoryDelta(previousState, state);

      if (
        delta !== 'replace' &&
        // If the delta from `popstate` is unknown, we can only replace
        pendingPopStateDelta !== 'replace'
      ) {
        const historyDelta =
          delta -
          // Subtract the delta already applied by the browser to sync only the remaining changes
          (pendingPopStateDelta ?? 0);

        if (historyDelta > 0) {
          // If history length is increased, we should pushState
          // Note that path might not actually change here, for example, drawer open should pushState
          history.push({ path, state });
        } else if (historyDelta < 0) {
          // If history length is decreased, i.e. entries were removed, we want to go back

          const nextIndex = history.backIndex({ path });
          const currentIndex = history.index;

          try {
            if (
              nextIndex !== -1 &&
              nextIndex < currentIndex &&
              // We should only go back if the entry exists and it's less than current index
              history.get(nextIndex)
            ) {
              // An existing entry for this path exists and it's less than current index, go back to that
              await history.go(nextIndex - currentIndex);
            } else {
              // We couldn't find an existing entry to go back to, so we'll go back by the delta
              // This won't be correct if multiple routes were pushed in one go before
              // Usually this shouldn't happen and this is a fallback for that
              await history.go(historyDelta);
            }

            // Store the updated state as well as fix the path if incorrect
            history.replace({ path, state });
          } catch (e) {
            // The navigation was interrupted
          }
        } else {
          // If history length is unchanged, we want to replaceState
          history.replace({ path, state });
        }
      } else {
        // If no common navigation state was found, assume it's a replace
        // This would happen if the user did a reset/conditionally changed navigators
        history.replace({ path, state });
      }

      previousIndexRef.current = history.index;
    };

    // We debounce onUpdate coz we don't want multiple state changes to be handled at one time
    // This could happen since `history.go(n)` is asynchronous
    // If `pushState` or `replaceState` were called before `history.go(n)` completes, it'll mess stuff up
    const handleUpdate = series(onUpdate);

    return ref.current?.addListener('state', handleUpdate);
  }, [enabled, history, ref]);

  return {
    getInitialState,
    currentRender,
  };
}
