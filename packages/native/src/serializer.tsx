import type {
  InitialState,
  NavigationState,
  PartialState,
  StandardSchemaV1,
} from '@react-navigation/core';

import { checkSerializable } from './checkSerializable';
import { getStateBreadcrumb } from './getStateBreadcrumb';

// FIXME: types such as `(value: Date) => string` can't be assigned to `(value: unknown) => string`,
// So we take the type from a object method to relax parameter checking.
type Stringify = { bivarianceHack(value: unknown): string }['bivarianceHack'];

type Parse = ((value: string) => unknown) | StandardSchemaV1<string, unknown>;

type ScreenConfig = {
  stringify?: Record<string, Stringify | undefined> | undefined;
  parse?: Record<string, Parse | undefined> | undefined;
  screens?: Record<string, Config> | undefined;
};

type Config = string | ScreenConfig | undefined;

type Transform = (options: {
  key: string;
  param: unknown;
  stringify: Stringify | undefined;
  parse: Parse | undefined;
}) => unknown;

const isInitialState = (value: unknown): value is InitialState =>
  typeof value === 'object' &&
  value !== null &&
  'routes' in value &&
  Array.isArray(value.routes) &&
  value.routes.every(
    (route) =>
      typeof route === 'object' &&
      route !== null &&
      typeof route.name === 'string' &&
      (route.state === undefined || isInitialState(route.state))
  );

const mapParams = <T extends { params?: unknown }>(
  item: T,
  config: Config,
  transform: Transform
): T => {
  if (
    typeof config !== 'object' ||
    typeof item.params !== 'object' ||
    item.params === null ||
    Array.isArray(item.params)
  ) {
    return item;
  }

  let params: Record<string, unknown> = { ...item.params };

  const { params: nested, state } = params;

  for (const key of Object.keys(params)) {
    if (params[key] !== undefined) {
      params[key] = transform({
        key,
        param: params[key],
        stringify: config.stringify?.[key],
        parse: config.parse?.[key],
      });
    }
  }

  if (typeof params.screen === 'string' && params.params === nested) {
    params = mapParams(params, config.screens?.[params.screen], transform);
  }

  if (params.state === state && isInitialState(params.state)) {
    params.state = mapState(params.state, config, transform);
  }

  return { ...item, params };
};

function mapState<T extends NavigationState | PartialState<NavigationState>>(
  state: T,
  config: Config,
  transform: Transform
): T {
  if (typeof config !== 'object' || config.screens == null) {
    return state;
  }

  const { screens } = config;

  const routes = state.routes.map((route) => {
    const config = screens[route.name];

    return {
      ...mapParams(route, config, transform),
      ...(route.history && {
        history: route.history.map((entry) =>
          entry.type === 'params' ? mapParams(entry, config, transform) : entry
        ),
      }),
      ...(route.state && { state: mapState(route.state, config, transform) }),
    };
  });

  const history = state.history?.map((entry) => {
    if (
      typeof entry !== 'object' ||
      entry === null ||
      !('type' in entry) ||
      entry.type !== 'route' ||
      !('key' in entry) ||
      typeof entry.key !== 'string' ||
      !('params' in entry)
    ) {
      return entry;
    }

    const route = state.routes.find((route) => route.key === entry.key);

    return route ? mapParams(entry, screens[route.name], transform) : entry;
  });

  return {
    ...state,
    routes,
    ...(history && { history }),
  };
}

export const serializer = {
  stringify(state: NavigationState, config: ScreenConfig | undefined): string {
    const value = mapState(state, config, ({ key, param, stringify }) => {
      if (stringify == null) {
        return param;
      }

      const result: unknown = stringify(param);

      if (typeof result !== 'string') {
        throw new Error(
          `The linking stringifier for '${key}' must return a string.`
        );
      }

      return result;
    });

    const result = checkSerializable(value);

    if (!result.serializable) {
      const location = getStateBreadcrumb(state, result.location);

      throw new Error(
        `The navigation state contains a value that cannot be serialized at ${location} (${result.reason}).`
      );
    }

    return JSON.stringify(value);
  },

  parse(value: string, config: ScreenConfig | undefined): InitialState {
    const state: unknown = JSON.parse(value);

    if (!isInitialState(state)) {
      throw new Error('The persisted navigation state is invalid.');
    }

    return mapState(state, config, ({ key, param, parse }) => {
      if (parse == null || typeof param !== 'string') {
        return param;
      }

      if (!('~standard' in parse)) {
        return parse(param);
      }

      const result = parse['~standard'].validate(param);

      if (!('value' in result) || result.issues != null) {
        throw new Error(
          `The persisted param '${key}' did not pass the linking parser.`
        );
      }

      return result.value;
    });
  },

  check(state: NavigationState, config: ScreenConfig | undefined) {
    return checkSerializable(
      mapState(state, config, ({ param, stringify }) =>
        stringify != null ? null : param
      )
    );
  },
};
