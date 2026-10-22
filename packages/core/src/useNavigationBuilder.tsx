import {
  CommonActions,
  type DefaultRouterOptions,
  type NavigationAction,
  type NavigationState,
  type ParamListBase,
  type PartialState,
  type Route,
  type Router,
  type RouterConfigOptions,
  type RouterFactory,
} from '@react-navigation/routers';
import deepEqual from 'fast-deep-equal';
import * as React from 'react';
import { isValidElementType } from 'react-is';
import useLatestCallback from 'use-latest-callback';

import { ConsumedParamsContext } from './ConsumedParamsContext';
import { deepFreeze } from './deepFreeze';
import { Group } from './Group';
import { isArrayEqual } from './isArrayEqual';
import { useNavigationBuilderContext } from './NavigationBuilderContext';
import { NavigationHelpersContext } from './NavigationHelpersContext';
import { IsScreenContext, NavigationRouteContext } from './NavigationProvider';
import { NavigationStateContext } from './NavigationStateContext';
import { PreventRemoveProvider } from './PreventRemoveProvider';
import { Screen } from './Screen';
import {
  type DefaultNavigatorOptions,
  type EventMapBase,
  type EventMapCore,
  type NavigatorScreenParams,
  PrivateValueStore,
  type RouteConfig,
} from './types';
import { UnhandledActionContext } from './UnhandledActionContext';
import { CanGoBackContext, CanGoBackRouteKeysContext } from './useCanGoBack';
import { useChildListeners } from './useChildListeners';
import { type ScreenConfigWithParent, useDescriptors } from './useDescriptors';
import { useEventEmitter } from './useEventEmitter';
import { useFocusedListenersChildrenAdapter } from './useFocusedListenersChildrenAdapter';
import { useFocusEvents } from './useFocusEvents';
import { FocusedRouteKeyContext } from './useIsFocused';
import { useKeyedChildListeners } from './useKeyedChildListeners';
import { useLazyValue } from './useLazyValue';
import { useNavigationHelpers } from './useNavigationHelpers';
import { NavigationStateListenerProvider } from './useNavigationState';
import { useOnAction } from './useOnAction';
import { useOnGetNavigation } from './useOnGetNavigation';
import { useOnGetState } from './useOnGetState';
import { useOnRouteFocus } from './useOnRouteFocus';
import { useRegisterNavigator } from './useRegisterNavigator';
import { useScheduleUpdate } from './useScheduleUpdate';

// This is to make TypeScript compiler happy
// eslint-disable-next-line @typescript-eslint/no-unused-expressions
PrivateValueStore;

type NavigatorRoute = {
  key: string;
  params?: NavigatorScreenParams<ParamListBase> | undefined;
};

const isNavigationState = (
  state: unknown
): state is NavigationState | PartialState<NavigationState> =>
  state != null &&
  typeof state === 'object' &&
  'routes' in state &&
  Array.isArray(state.routes);

const isScreen = (
  child: React.ReactElement<unknown>
): child is React.ReactElement<{
  name?: unknown;
  navigationKey?: unknown;
}> => {
  return child.type === Screen;
};

const isGroup = (
  child: React.ReactElement<unknown>
): child is React.ReactElement<{
  navigationKey?: unknown;
  screenOptions?: unknown;
  screenLayout?: unknown;
  children?: unknown;
}> => {
  return child.type === React.Fragment || child.type === Group;
};

const isValidKey = (key: unknown): key is string | undefined =>
  key === undefined || (typeof key === 'string' && key !== '');

/**
 * Extract route config object from React children elements.
 *
 * @param children React Elements to extract the config from.
 */
const getRouteConfigsFromChildren = <
  State extends NavigationState,
  ScreenOptions extends {},
  EventMap extends EventMapBase,
>(
  children: React.ReactNode,
  groupKeys: string[] = [],
  groupOptions?: ScreenConfigWithParent<
    State,
    ScreenOptions,
    EventMap
  >['options'],
  groupLayout?: ScreenConfigWithParent<State, ScreenOptions, EventMap>['layout']
) => {
  const configs = React.Children.toArray(children).reduce<
    ScreenConfigWithParent<State, ScreenOptions, EventMap>[]
  >((acc, child) => {
    if (React.isValidElement(child)) {
      if (isScreen(child)) {
        // We can only extract the config from `Screen` elements
        // If something else was rendered, it's probably a bug

        if (typeof child.props !== 'object' || child.props === null) {
          throw new Error(`Got an invalid element for screen.`);
        }

        if (typeof child.props.name !== 'string' || child.props.name === '') {
          throw new Error(
            `Got an invalid name (${JSON.stringify(
              child.props.name
            )}) for the screen. It must be a non-empty string.`
          );
        }

        if (
          child.props.navigationKey !== undefined &&
          (typeof child.props.navigationKey !== 'string' ||
            child.props.navigationKey === '')
        ) {
          throw new Error(
            `Got an invalid 'navigationKey' prop (${JSON.stringify(
              child.props.navigationKey
            )}) for the screen '${
              child.props.name
            }'. It must be a non-empty string or 'undefined'.`
          );
        }

        acc.push({
          keys: [...groupKeys, child.props.navigationKey],
          options: groupOptions,
          layout: groupLayout,
          props: child.props as RouteConfig<
            ParamListBase,
            string,
            State,
            ScreenOptions,
            EventMap,
            unknown
          >,
        });

        return acc;
      }

      if (isGroup(child)) {
        if (!isValidKey(child.props.navigationKey)) {
          throw new Error(
            `Got an invalid 'navigationKey' prop (${JSON.stringify(
              child.props.navigationKey
            )}) for the group. It must be a non-empty string or 'undefined'.`
          );
        }

        // When we encounter a fragment or group, we need to dive into its children to extract the configs
        // This is handy to conditionally define a group of screens
        acc.push(
          ...getRouteConfigsFromChildren<State, ScreenOptions, EventMap>(
            child.props.children as React.ReactNode,
            child.props.navigationKey != null
              ? [...groupKeys, child.props.navigationKey]
              : groupKeys,
            // FIXME
            // @ts-expect-error: add validation
            child.type !== Group
              ? groupOptions
              : groupOptions != null
                ? [...groupOptions, child.props.screenOptions]
                : [child.props.screenOptions],
            typeof child.props.screenLayout === 'function'
              ? child.props.screenLayout
              : groupLayout
          )
        );

        return acc;
      }
    }

    throw new Error(
      `A navigator can only contain 'Screen', 'Group' or 'React.Fragment' as its direct children (found ${
        React.isValidElement(child)
          ? `'${
              typeof child.type === 'string' ? child.type : child.type?.name
            }'${
              child.props != null &&
              typeof child.props === 'object' &&
              'name' in child.props &&
              child.props?.name
                ? ` for the screen '${child.props.name}'`
                : ''
            }`
          : typeof child === 'object'
            ? JSON.stringify(child)
            : `'${String(child)}'`
      }). To render this component in the navigator, pass it in the 'component' prop to 'Screen'.`
    );
  }, []);

  if (process.env.NODE_ENV !== 'production') {
    configs.forEach((config) => {
      const { name, children, component, getComponent } = config.props;

      if (
        children != null ||
        component !== undefined ||
        getComponent !== undefined
      ) {
        if (children != null && component !== undefined) {
          throw new Error(
            `Got both 'component' and 'children' props for the screen '${name}'. You must pass only one of them.`
          );
        }

        if (children != null && getComponent !== undefined) {
          throw new Error(
            `Got both 'getComponent' and 'children' props for the screen '${name}'. You must pass only one of them.`
          );
        }

        if (component !== undefined && getComponent !== undefined) {
          throw new Error(
            `Got both 'component' and 'getComponent' props for the screen '${name}'. You must pass only one of them.`
          );
        }

        if (children != null && typeof children !== 'function') {
          throw new Error(
            `Got an invalid value for 'children' prop for the screen '${name}'. It must be a function returning a React Element.`
          );
        }

        if (component !== undefined && !isValidElementType(component)) {
          throw new Error(
            `Got an invalid value for 'component' prop for the screen '${name}'. It must be a valid React Component.`
          );
        }

        if (getComponent !== undefined && typeof getComponent !== 'function') {
          throw new Error(
            `Got an invalid value for 'getComponent' prop for the screen '${name}'. It must be a function returning a React Component.`
          );
        }

        if (typeof component === 'function') {
          if (component.name === 'component') {
            // Inline anonymous functions passed in the `component` prop will have the name of the prop
            // It's relatively safe to assume that it's not a component since it should also have PascalCase name
            // We won't catch all scenarios here, but this should catch a good chunk of incorrect use.
            console.warn(
              `Looks like you're passing an inline function for 'component' prop for the screen '${name}' (e.g. component={() => <SomeComponent />}). Passing an inline function will cause the component state to be lost on re-render and cause perf issues since it's re-created every render. You can pass the function as children to 'Screen' instead to achieve the desired behaviour.`
            );
          } else if (/^[a-z]/.test(component.name)) {
            console.warn(
              `Got a component with the name '${component.name}' for the screen '${name}'. React Components must start with an uppercase letter. If you're passing a regular function and not a component, pass it as children to 'Screen' instead. Otherwise capitalize your component's name.`
            );
          }
        }
      } else {
        throw new Error(
          `Couldn't find a 'component', 'getComponent' or 'children' prop for the screen '${name}'. This can happen if you passed 'undefined'. You likely forgot to export your component from the file it's defined in, or mixed up default import and named import when importing.`
        );
      }
    });
  }

  return configs;
};

const getStateFromParams = (
  params: NavigatorRoute['params'],
  type: string
): NavigationState | PartialState<NavigationState> | undefined => {
  const state = params?.state;

  if (isNavigationState(state)) {
    if (state.type != null && state.type !== type) {
      if (process.env.NODE_ENV !== 'production') {
        console.error(
          `The state passed in the params is for a navigator of type '${state.type}', but it was passed to a navigator of type '${type}'. This can happen if the state was meant for a different navigator. The state will be discarded.`
        );
      }

      return undefined;
    }

    return state;
  } else if (typeof params?.screen === 'string' && params?.initial !== false) {
    return {
      routes: [
        {
          name: params.screen,
          params: params.params,
          path: params.path,
        },
      ],
    };
  }

  return undefined;
};

/**
 * Hook for building navigators.
 *
 * @param createRouter Factory method which returns router object.
 * @param options Options object containing `children` and additional options for the router.
 * @returns An object containing `state`, `navigation`, `descriptors` objects.
 */
export function useNavigationBuilder<
  State extends NavigationState,
  RouterOptions extends DefaultRouterOptions,
  ActionHelpers extends Record<string, (...args: any) => void>,
  ScreenOptions extends {},
  EventMap extends Record<string, any>,
>(
  createRouter: RouterFactory<State, NavigationAction, RouterOptions>,
  options: DefaultNavigatorOptions<
    ParamListBase,
    State,
    ScreenOptions,
    EventMap,
    any
  > &
    RouterOptions
) {
  const navigatorKey = useRegisterNavigator();

  const route = React.use(NavigationRouteContext) as NavigatorRoute | undefined;

  const consumedParams = React.use(ConsumedParamsContext);

  const isNestedParamsConsumed =
    typeof route?.params === 'object' && route.params != null
      ? consumedParams?.has(route.params)
      : false;

  const {
    children,
    layout,
    screenOptions,
    screenLayout,
    screenListeners,
    router: routerOverrides,
    ...rest
  } = options;

  const {
    routeConfigs,
    routeNames,
    screens,
    routeKeyList,
    routeParamList,
    routeGetIdList,
  } = React.useMemo(() => {
    const routeConfigs = getRouteConfigsFromChildren<
      State,
      ScreenOptions,
      EventMap
    >(children);

    const routeNames = routeConfigs.map((config) => config.props.name);

    if (!routeNames.length) {
      throw new Error(
        "Couldn't find any screens for the navigator. Have you defined any screens as its children?"
      );
    }

    const screens: Record<
      string,
      ScreenConfigWithParent<State, ScreenOptions, EventMap>
    > = {};

    const routeKeyList: Record<string, (string | undefined)[]> = {};
    const routeParamList: Record<string, object | undefined> = {};
    const routeGetIdList: RouterConfigOptions['routeGetIdList'] = {};

    for (const config of routeConfigs) {
      const name = config.props.name;

      if (name in screens) {
        throw new Error(
          `A navigator cannot contain multiple 'Screen' components with the same name (found duplicate screen named '${name}')`
        );
      }

      screens[name] = config;
      routeKeyList[name] = config.keys;
      routeParamList[name] = config.props.initialParams;

      Object.assign(routeGetIdList, { [name]: config.props.getId });
    }

    return {
      routeConfigs,
      routeNames,
      screens,
      routeKeyList,
      routeParamList,
      routeGetIdList,
    };
  }, [children]);

  const router = useLazyValue<Router<State, any>>(() => {
    if (
      rest.initialRouteName != null &&
      routeConfigs.every(
        (config) => config.props.name !== rest.initialRouteName
      )
    ) {
      throw new Error(
        `Couldn't find a screen named '${rest.initialRouteName}' to use as 'initialRouteName'.`
      );
    }

    const original = createRouter(rest as unknown as RouterOptions);

    if (routerOverrides != null) {
      const overrides = routerOverrides(original);

      return {
        ...original,
        ...overrides,
      };
    }

    return original;
  });

  const isStateValid = React.useCallback(
    (state: NavigationState | PartialState<NavigationState>) =>
      state.type === undefined || state.type === router.type,
    [router.type]
  );

  const isStateInitialized = React.useCallback(
    <T extends NavigationState>(
      state: T | PartialState<T> | undefined
    ): state is T =>
      state !== undefined && state.stale === false && isStateValid(state),
    [isStateValid]
  );

  const doesStateHaveOnlyInvalidRoutes = React.useCallback(
    (state: NavigationState | PartialState<NavigationState>) =>
      state.routes.every((r) => !routeNames.includes(r.name)),
    [routeNames]
  );

  const {
    state: currentState,
    getState: getCurrentState,
    setState: setCurrentState,
    subscribe,
    setKey,
    getKey,
    getIsInitial,
  } = React.use(NavigationStateContext);

  const {
    onEmitEvent,
    getIsStateEmitted,
    canGoBack: canGoBackParent,
  } = useNavigationBuilderContext();

  const mountStateRef = React.useRef<'initial' | 'mounted' | 'unmounted'>(
    'initial'
  );

  const previousStateRef = React.useRef(currentState);
  const savedStateRef = React.useRef<State | PartialState<State> | undefined>(
    undefined
  );

  const setState = useLatestCallback(
    (state: State | PartialState<State> | undefined) => {
      if (mountStateRef.current !== 'mounted') {
        // Store the state locally, so we can use it in these cases:
        // - If the navigator is in `Activity`, its state gets cleaned up when it's hidden
        //   So we use this state to restore it when it's shown again
        // - If a screen navigates in an effect when the navigator mounts
        //   Child effects run first, so the navigation happens before the navigator's mount effect
        //   Then we use this state in the mount effect instead of the outdated state from render
        savedStateRef.current = state;
      }

      if (mountStateRef.current === 'unmounted') {
        // State might have been already cleaned up due to unmount
        // We don't want to update `route.state` in parent
        // Otherwise it will be reused if a new navigator gets mounted
        return;
      }

      setCurrentState(state);
    }
  );

  const lastState =
    (mountStateRef.current !== 'mounted' ||
      !isStateInitialized(currentState)) &&
    // If the state object differs from previously committed state, we have new state
    // e.g. because of a reset
    // So we need to use it before checking if we should reuse the saved state.
    (currentState === previousStateRef.current ||
      (mountStateRef.current === 'unmounted' && currentState === undefined))
      ? // If the navigator is hidden with `Activity`, its state gets cleaned up due to effect cleanup.
        // So we reuse the saved state to avoid remounting screens when the navigator is shown again.
        savedStateRef.current
      : undefined;

  const [
    stateBeforeInitialization,
    initializedState,
    isFirstStateInitialization,
    paramsUsedForInitialization,
  ] = React.useMemo((): [
    PartialState<State> | undefined,
    State | undefined,
    boolean,
    object | undefined,
  ] => {
    if (lastState && isStateValid(lastState)) {
      const state: State = isStateInitialized(lastState)
        ? lastState
        : router.getRehydratedState(lastState, {
            routeNames,
            routeParamList,
            routeGetIdList,
          });

      return [undefined, state, false, undefined];
    }

    const initialRouteParamList = routeNames.reduce<
      Record<string, object | undefined>
    >((acc, curr) => {
      const { initialParams } = screens[curr]?.props ?? {};
      const initialParamsFromParams =
        route?.params?.state == null &&
        route?.params?.initial !== false &&
        route?.params?.screen === curr
          ? route.params.params
          : undefined;

      acc[curr] =
        initialParams !== undefined || initialParamsFromParams !== undefined
          ? {
              ...initialParams,
              ...initialParamsFromParams,
            }
          : undefined;

      return acc;
    }, {});

    // If the current state isn't initialized on first render, we initialize it
    // We also need to re-initialize it if the state passed from parent was changed (maybe due to reset)
    // Otherwise assume that the state was provided as initial state
    // So we need to rehydrate it to make it usable
    if (
      (currentState === undefined || !isStateValid(currentState)) &&
      route?.params?.state == null &&
      !(
        typeof route?.params?.screen === 'string' &&
        route?.params?.initial !== false
      ) &&
      !isNestedParamsConsumed
    ) {
      return [
        undefined,
        router.getInitialState({
          routeNames,
          routeParamList: initialRouteParamList,
          routeGetIdList,
        }),
        true,
        undefined,
      ];
    } else {
      const paramsForState = isNestedParamsConsumed ? undefined : route?.params;
      const stateFromParams = paramsForState
        ? getStateFromParams(paramsForState, router.type)
        : undefined;

      const stateBeforeInitialization = (stateFromParams ?? currentState) as
        | PartialState<State>
        | undefined;

      const hydratedState =
        stateBeforeInitialization == null
          ? router.getInitialState({
              routeNames,
              routeParamList: initialRouteParamList,
              routeGetIdList,
            })
          : router.getRehydratedState(stateBeforeInitialization, {
              routeNames,
              routeParamList: initialRouteParamList,
              routeGetIdList,
            });

      if (
        stateBeforeInitialization != null &&
        isStateValid(stateBeforeInitialization) &&
        options.routeNamesChangeBehavior === 'lastUnhandled' &&
        doesStateHaveOnlyInvalidRoutes(stateBeforeInitialization)
      ) {
        return [stateBeforeInitialization, hydratedState, true, paramsForState];
      }

      return [
        undefined,
        hydratedState,
        false,
        // Current state is already initialized
        // So params weren't used, and need to be handled later
        isStateInitialized(currentState) ? undefined : paramsForState,
      ];
    }
    // We explicitly don't include routeNames, route.params etc. in the dep list
    // below. We want to avoid forcing a new state to be calculated in those cases
    // Instead, we handle changes to these in the nextState code below. Note
    // that some changes to routeConfigs are explicitly ignored, such as changes
    // to initialParams
    // eslint-disable-next-line @eslint-react/exhaustive-deps
  }, [currentState, lastState, router, isStateValid]);

  const previousRouteKeyListRef = React.useRef(routeKeyList);

  React.useInsertionEffect(() => {
    previousRouteKeyListRef.current = routeKeyList;
  });

  const previousRouteKeyList = previousRouteKeyListRef.current;

  // Names of the screens whose navigation key changed since the last render
  const routeKeyChanges = Object.keys(routeKeyList).filter((name) => {
    const current = routeKeyList[name];
    const previous = previousRouteKeyList[name];

    return (
      current != null && previous != null && !isArrayEqual(current, previous)
    );
  });

  const [unhandledState, setUnhandledState] = React.useState<
    NavigationState | PartialState<NavigationState> | undefined
  >(stateBeforeInitialization);

  // An unhandled state is state that didn't have any valid routes
  // So it was unhandled, i.e. not used for initializing the state
  // It's possible that they were absent due to conditional render
  // Store this state so we can reuse it if the routes change later
  if (
    options.routeNamesChangeBehavior === 'lastUnhandled' &&
    stateBeforeInitialization &&
    unhandledState !== stateBeforeInitialization
  ) {
    setUnhandledState(stateBeforeInitialization);
  }

  let state =
    // If the state isn't initialized, or stale, use the state we initialized instead
    // The state won't update until there's a change needed in the state we have initialized locally
    // So it'll be `undefined` or stale until the first navigation event happens
    lastState === undefined && isStateInitialized(currentState)
      ? (currentState as State)
      : (initializedState as State);

  let nextState: State = state;
  let shouldClearUnhandledState = false;

  if (unhandledState != null && !isStateValid(unhandledState)) {
    // The stored unhandled state is for a different type of navigator
    // It can't be used with this navigator, so we discard it
    setUnhandledState(undefined);
  } else if (
    // Previously unhandled state is now valid again
    // And current state no longer has any valid routes
    // We should reuse the unhandled state instead of re-calculating the state
    unhandledState?.routes.every((r) => routeNames.includes(r.name)) &&
    state?.routes.every((r) => !routeNames.includes(r.name))
  ) {
    shouldClearUnhandledState = true;
    nextState = router.getRehydratedState(
      unhandledState as PartialState<State>,
      {
        routeNames,
        routeParamList,
        routeGetIdList,
      }
    );
  } else if (
    !isArrayEqual(state.routeNames, routeNames) ||
    routeKeyChanges.length !== 0
  ) {
    // When the list of route names change, the router should handle it to remove invalid routes
    nextState = router.getStateForRouteNamesChange(state, {
      routeNames,
      routeParamList,
      routeGetIdList,
      routeKeyChanges,
    });
  }

  let didConsumeNestedParams = route?.params === paramsUsedForInitialization;

  if (route?.params && !didConsumeNestedParams) {
    let action: CommonActions.Action | undefined;

    if (isNavigationState(route.params.state) && !isNestedParamsConsumed) {
      didConsumeNestedParams = true;

      const stateFromParams = getStateFromParams(route.params, router.type);

      if (stateFromParams != null) {
        if (
          options.routeNamesChangeBehavior === 'lastUnhandled' &&
          doesStateHaveOnlyInvalidRoutes(stateFromParams)
        ) {
          if (stateFromParams !== unhandledState) {
            setUnhandledState(stateFromParams);
          }
        } else {
          // If the route was updated with new state, we should reset to it
          action = CommonActions.reset(stateFromParams);
        }
      }
    } else if (
      typeof route.params.screen === 'string' &&
      ((route.params.initial === false && isFirstStateInitialization) ||
        !isNestedParamsConsumed)
    ) {
      didConsumeNestedParams = true;

      if (
        options.routeNamesChangeBehavior === 'lastUnhandled' &&
        !routeNames.includes(route.params.screen)
      ) {
        const state = getStateFromParams(route.params, router.type);

        if (state != null && !deepEqual(state, unhandledState)) {
          setUnhandledState(state);
        }
      } else {
        // If the route was updated with new screen name and/or params, we should navigate there
        action = {
          type: 'NAVIGATE',
          payload: {
            name: route.params.screen,
            params: route.params.params,
            path: route.params.path,
            merge: route.params.merge,
            pop: route.params.pop,
          },
        } as const;
      }
    }

    // The update should be limited to current navigator only, so we call the router manually
    const updatedState = action
      ? router.getStateForAction(nextState, action, {
          routeNames,
          routeParamList,
          routeGetIdList,
        })
      : null;

    if (
      process.env.NODE_ENV !== 'production' &&
      action != null &&
      updatedState === null
    ) {
      const names = routeNames.map((name) => `'${name}'`).join(', ');

      console.error(
        `The 'state' or 'screen' passed in the params couldn't be applied to the navigator with the screens: ${names}. This can happen if the params contain names of screens that don't exist in the navigator. The navigation specified in the params will be ignored.`
      );
    }

    nextState =
      updatedState !== null
        ? router.getRehydratedState(updatedState, {
            routeNames,
            routeParamList,
            routeGetIdList,
          })
        : nextState;
  }

  React.useInsertionEffect(() => {
    if (
      consumedParams &&
      didConsumeNestedParams &&
      typeof route?.params === 'object' &&
      route.params != null
    ) {
      consumedParams.set(route.params, true);
    }
  }, [consumedParams, didConsumeNestedParams, route?.params]);

  const shouldUpdate = state !== nextState;

  useScheduleUpdate(() => {
    if (shouldUpdate) {
      // Schedule an update if the state needs to be updated
      setState(nextState);

      if (shouldClearUnhandledState) {
        setUnhandledState(undefined);
      }
    }
  });

  // The up-to-date state will come in next render, but we don't need to wait for it
  // We can't use the outdated state since the screens have changed, which will cause error due to mismatched config
  // So we override the state object we return to use the latest state as soon as possible
  state = nextState;

  React.useInsertionEffect(() => {
    savedStateRef.current = state;
    previousStateRef.current = currentState;
  });

  React.useInsertionEffect(() => {
    return () => {
      // An initially hidden Activity doesn't run passive effects or their cleanup.
      // We mark actual unmount here so queued updates can't write state into a replacement navigator.
      mountStateRef.current = 'unmounted';
    };
  }, []);

  React.useEffect(() => {
    const savedState = savedStateRef.current ?? state;

    // In strict mode, React will double-invoke effects.
    // So we need to reset the status if component was not unmounted
    mountStateRef.current = 'mounted';

    setKey(navigatorKey);

    if (!getIsInitial() || getIsStateEmitted()) {
      // We need to notify the state update in these scenarios:
      // 1. If it's not the initial render of the component containing the navigator
      // 2. If the container has already emitted state before the navigator mounted
      //
      // This will make sure that the container gets notified of state changes due to new mounts
      // This is necessary for proper screen tracking, URL updates etc.
      //
      // During hydration, a nested navigator may mount after the container's initial state event.
      // Or mount could be delayed due to conditional rendering, suspense etc.
      // So only checking for the initial render is not enough.
      // We also need to propagate the navigator's initial state when it mounts later,
      // so the container is notified that the nested state is now available.
      setState(savedState);
    }

    return () => {
      // We need to clean up state for this navigator on unmount
      if (getCurrentState() !== undefined && getKey() === navigatorKey) {
        setCurrentState(undefined);
      }

      mountStateRef.current = 'unmounted';
    };
    // eslint-disable-next-line @eslint-react/exhaustive-deps
  }, []);

  const getState = useLatestCallback((): State => {
    const currentState =
      mountStateRef.current === 'unmounted'
        ? savedStateRef.current
        : getCurrentState();

    return deepFreeze(
      (isStateInitialized(currentState)
        ? currentState
        : initializedState) as State
    );
  });

  const emitter = useEventEmitter<EventMapCore<State>>((e) => {
    const routeNames = [];

    let route: Route<string> | undefined;

    if (e.target) {
      route = state.routes.find((route) => route.key === e.target);

      if (route?.name) {
        routeNames.push(route.name);
      }
    } else {
      route = state.routes[state.index];
      routeNames.push(
        ...Object.keys(screens).filter((name) => route?.name === name)
      );
    }

    if (route == null) {
      return;
    }

    const hasPerScreenListeners = routeNames.some(
      (name) => screens[name]?.props.listeners != null
    );

    if (screenListeners != null || hasPerScreenListeners) {
      const descriptor = descriptors[route.key];

      if (descriptor == null) {
        throw new Error(`Couldn't find a descriptor for route '${route.key}'.`);
      }

      const navigation = descriptor.navigation;

      const listeners = ([] as (((e: any) => void) | undefined)[])
        .concat(
          // Get an array of listeners for all screens + common listeners on navigator
          ...[
            screenListeners,
            ...routeNames.map((name) => {
              const { listeners } = screens[name]?.props ?? {};
              return listeners;
            }),
          ].map((listeners) => {
            const map =
              typeof listeners === 'function'
                ? listeners({ route: route as any, navigation })
                : listeners;

            return map
              ? Object.keys(map)
                  .filter((type) => type === e.type)
                  .map((type) => map?.[type])
              : undefined;
          })
        )
        // We don't want same listener to be called multiple times for same event
        // So we remove any duplicate functions from the array
        .filter((cb, i, self) => cb && self.lastIndexOf(cb) === i);

      listeners.forEach((listener) => listener?.(e));
    }
  }, onEmitEvent);

  useFocusEvents({ state, emitter });

  React.useEffect(() => {
    emitter.emit({ type: 'state', data: { state } });
  }, [emitter, state]);

  const { listeners: childListeners, addListener } = useChildListeners();

  const { keyedListeners, addKeyedListener } = useKeyedChildListeners();

  const onAction = useOnAction({
    router,
    getState,
    setState,
    key: route?.key,
    actionListeners: childListeners.action,
    beforeRemoveListeners: keyedListeners.beforeRemove,
    routerConfigOptions: {
      routeNames,
      routeParamList,
      routeGetIdList,
    },
    emitter,
  });

  const onRouteFocus = useOnRouteFocus({
    router,
    key: route?.key,
    getState,
    setState,
  });

  const onUnhandledActionParent = React.use(UnhandledActionContext);

  const onUnhandledAction = useLatestCallback((action: NavigationAction) => {
    if (
      options.routeNamesChangeBehavior === 'lastUnhandled' &&
      action.type === 'NAVIGATE' &&
      action.payload != null &&
      'name' in action.payload &&
      typeof action.payload.name === 'string' &&
      !routeNames.includes(action.payload.name)
    ) {
      const state = {
        routes: [
          {
            name: action.payload.name,
            params:
              'params' in action.payload &&
              typeof action.payload.params === 'object' &&
              action.payload.params !== null
                ? action.payload.params
                : undefined,
            path:
              'path' in action.payload &&
              typeof action.payload.path === 'string'
                ? action.payload.path
                : undefined,
          },
        ],
      };

      setUnhandledState(state);
    }

    onUnhandledActionParent?.(action);
  });

  const canGoBack = useLatestCallback((source?: string) => {
    const state = getState();

    return (
      router.getStateForAction(
        state,
        { ...CommonActions.goBack(), source },
        {
          routeNames: state.routeNames,
          routeParamList: {},
          routeGetIdList: {},
        }
      ) !== null ||
      canGoBackParent?.(
        // If the `source` belonged to the current navigator,
        // rewrite the `source` to the parent screen's key when checking
        // This mirrors the way actions bubble up to the parent
        source !== undefined && state.routes.some((r) => r.key === source)
          ? route?.key
          : source
      ) ||
      false
    );
  });

  const parentCanGoBack = React.use(CanGoBackContext);
  const canGoBackRouteKeysRef = React.useRef<Set<string>>(undefined);

  // TODO: this can affect rendering performance of all navigators
  const canGoBackRouteKeys = React.useMemo(() => {
    if (parentCanGoBack) {
      return undefined;
    }

    const keys = new Set<string>();
    const options = {
      routeNames: state.routeNames,
      routeParamList: {},
      routeGetIdList: {},
    };

    for (const route of state.routes) {
      if (
        router.getStateForAction(
          state,
          { ...CommonActions.goBack(), source: route.key },
          options
        ) !== null
      ) {
        keys.add(route.key);
      }
    }

    const previous = canGoBackRouteKeysRef.current;

    return previous &&
      keys.size === previous.size &&
      Array.from(keys).every((key) => previous.has(key))
      ? previous
      : keys;
  }, [parentCanGoBack, router, state]);

  React.useInsertionEffect(() => {
    canGoBackRouteKeysRef.current = canGoBackRouteKeys;
  }, [canGoBackRouteKeys]);

  const navigation = useNavigationHelpers<
    State,
    ActionHelpers,
    NavigationAction,
    EventMap
  >({
    onAction,
    onUnhandledAction,
    canGoBack,
    getState,
    emitter,
    router,
  });

  useFocusedListenersChildrenAdapter({
    navigation,
    focusedListeners: childListeners.focus,
  });

  useOnGetState({
    getState,
    getStateListeners: keyedListeners.getState,
  });

  useOnGetNavigation({ navigation });

  const descriptors = useDescriptors<
    State,
    ActionHelpers,
    ScreenOptions,
    EventMap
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
    onRouteFocus,
    addListener,
    addKeyedListener,
    router,
    // @ts-expect-error: this should have both core and custom events, but too much work right now
    emitter,
  });

  const render = (children: React.ReactNode) => {
    const focusedRoute = state.routes[state.index];

    if (focusedRoute == null) {
      throw new Error(`Couldn't find a route at index ${state.index}.`);
    }

    const element =
      layout != null
        ? layout({
            state,
            descriptors,
            navigation,
            children,
          })
        : children;

    return (
      <NavigationHelpersContext.Provider value={navigation}>
        <NavigationStateListenerProvider
          isSynced={!shouldUpdate}
          state={state}
          getState={getState}
          subscribe={subscribe}
        >
          <FocusedRouteKeyContext.Provider value={focusedRoute.key}>
            <CanGoBackRouteKeysContext.Provider value={canGoBackRouteKeys}>
              <PreventRemoveProvider>
                <IsScreenContext.Provider value={false}>
                  {element}
                </IsScreenContext.Provider>
              </PreventRemoveProvider>
            </CanGoBackRouteKeysContext.Provider>
          </FocusedRouteKeyContext.Provider>
        </NavigationStateListenerProvider>
      </NavigationHelpersContext.Provider>
    );
  };

  return {
    state,
    navigation,
    descriptors,
    render,
  };
}
