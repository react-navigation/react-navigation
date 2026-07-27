import {
  BaseRouter,
  type CommonNavigationAction,
  type DefaultRouterOptions,
  type NavigationState,
  type Route,
  type Router,
} from '@react-navigation/routers';

export type MockActions = CommonNavigationAction | { type: 'NOOP' | 'UPDATE' };

export const MockRouterKey = { current: 0 };

export function MockRouter(options: DefaultRouterOptions) {
  const router: Router<NavigationState, MockActions> = {
    type: 'test',

    getInitialState({ routeNames, routeParamList }) {
      const index =
        options.initialRouteName === undefined
          ? 0
          : routeNames.indexOf(options.initialRouteName);

      return {
        stale: false,
        type: 'test',
        key: String(MockRouterKey.current++),
        index,
        routeNames,
        routes: routeNames.map((name) => ({
          name,
          key: name,
          params: routeParamList[name],
        })),
      };
    },

    getRehydratedState(partialState, { routeNames, routeParamList }) {
      const state = partialState;

      if (state.stale === false) {
        return state;
      }

      const routes = state.routes
        .filter((route) => routeNames.includes(route.name))
        .map(
          (route) =>
            ({
              ...route,
              key: route.key || `${route.name}-${MockRouterKey.current++}`,
              params:
                routeParamList[route.name] !== undefined
                  ? {
                      ...routeParamList[route.name],
                      ...route.params,
                    }
                  : route.params,
            }) as Route<string>
        );

      if (routes.length === 0) {
        const initialRouteName = routeNames[0];

        if (initialRouteName == null) {
          throw new Error("Couldn't find an initial route name.");
        }

        routes.push({
          name: initialRouteName,
          key: `${initialRouteName}-${MockRouterKey.current++}`,
          params: routeParamList[initialRouteName],
        });
      }

      const previousIndex = state.index;
      const index = Math.min(
        Math.max(
          previousIndex != null
            ? routes.findIndex(
                (route) => route.name === state.routes[previousIndex]?.name
              )
            : 0,
          0
        ),
        routes.length - 1
      );

      return {
        stale: false,
        type: 'test',
        key: String(MockRouterKey.current++),
        index,
        routeNames,
        routes,
      };
    },

    getStateForRouteNamesChange(state, { routeNames }) {
      const routes = state.routes.filter((route) =>
        routeNames.includes(route.name)
      );

      if (routes.length === 0) {
        const initialRouteName = routeNames[0];

        if (initialRouteName == null) {
          throw new Error("Couldn't find an initial route name.");
        }

        routes.push({
          name: initialRouteName,
          key: `${initialRouteName}-${MockRouterKey.current++}`,
        });
      }

      return {
        ...state,
        routeNames,
        routes,
        index: Math.min(state.index, routes.length - 1),
      };
    },

    getStateForRouteFocus(state, key) {
      const index = state.routes.findIndex((r) => r.key === key);

      if (index === -1 || index === state.index) {
        return state;
      }

      return { ...state, index };
    },

    getStateForAction(state, action, { routeParamList }) {
      switch (action.type) {
        case 'UPDATE':
          return { ...state };

        case 'NOOP':
          return state;

        case 'NAVIGATE': {
          if (!state.routeNames.includes(action.payload.name)) {
            return null;
          }

          let index = state.routes.findIndex(
            (route) => route.name === action.payload.name
          );

          let routes;

          if (index === -1) {
            routes = [
              ...state.routes,
              {
                name: action.payload.name,
                key: `${action.payload.name}-${MockRouterKey.current++}`,
                params:
                  action.payload.params !== undefined
                    ? {
                        ...routeParamList[action.payload.name],
                        ...action.payload.params,
                      }
                    : routeParamList[action.payload.name],
              },
            ];
            index = routes.length - 1;
          } else {
            routes =
              action.payload.params !== undefined
                ? state.routes.map((route, i) =>
                    i === index
                      ? {
                          ...route,
                          params: {
                            ...route.params,
                            ...action.payload.params,
                          },
                        }
                      : route
                  )
                : state.routes;
          }

          return {
            ...state,
            index,
            routes,
          };
        }

        case 'GO_BACK': {
          const index =
            action.source !== undefined
              ? state.routes.findIndex((route) => route.key === action.source)
              : state.index;

          if (index <= 0) {
            return null;
          }

          return {
            ...state,
            index: index - 1,
          };
        }

        case 'RESET': {
          const resetState = BaseRouter.getStateForAction(state, action);

          if (resetState === null) {
            return null;
          }

          return {
            ...resetState,
            index: resetState.index ?? 0,
          };
        }

        default:
          return BaseRouter.getStateForAction(state, action);
      }
    },

    shouldActionChangeFocus(action: CommonNavigationAction) {
      return action.type === 'NAVIGATE';
    },
  };

  return router;
}
