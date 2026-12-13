import type {
  InitialState,
  NavigationState,
  StandardSchemaV1,
} from '@react-navigation/core';

import { checkSerializable } from './checkSerializable';
import { getStateBreadcrumb } from './getStateBreadcrumb';

// FIXME: The method syntax makes the param bivariant,
// so stringifiers typed for specific params (e.g. `(value: Date) => string`)
// can be assigned, and called with the unknown param values from the state
type Stringify = { bivarianceHack(value: unknown): string }['bivarianceHack'];

type Parse = ((value: string) => unknown) | StandardSchemaV1<string, unknown>;

type ScreenConfig = {
  stringify?: Record<string, Stringify | undefined> | undefined;
  parse?: Record<string, Parse | undefined> | undefined;
  screens?: Record<string, string | ScreenConfig | undefined> | undefined;
};

type State = Readonly<{
  routes: readonly Readonly<{
    key?: string | undefined;
    name: string;
    params?: unknown;
    history?:
      | readonly Readonly<{ type: string; params?: unknown }>[]
      | undefined;
    state?: State | undefined;
  }>[];
  history?: readonly unknown[] | undefined;
}>;

type Transform = (
  value: unknown,
  stringify: Stringify,
  parse: Parse | undefined,
  key: string
) => unknown;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const isInitialState = (value: unknown): value is InitialState =>
  isRecord(value) &&
  Array.isArray(value.routes) &&
  value.routes.every(
    (route) =>
      isRecord(route) &&
      typeof route.name === 'string' &&
      (route.state == null || isInitialState(route.state))
  );

const mapParams = (
  params: unknown,
  config: ScreenConfig,
  transform: Transform
): unknown => {
  if (!isRecord(params)) {
    return params;
  }

  const result = { ...params };

  for (const [key, stringify] of Object.entries(config.stringify ?? {})) {
    if (stringify != null && result[key] !== undefined) {
      result[key] = transform(result[key], stringify, config.parse?.[key], key);
    }
  }

  const screenConfig =
    typeof result.screen === 'string'
      ? config.screens?.[result.screen]
      : undefined;

  // A param with a custom `stringify` is serialized as a whole,
  // so the nested screen configs don't apply to its value
  if (
    typeof screenConfig === 'object' &&
    result.params != null &&
    config.stringify?.params == null
  ) {
    result.params = mapParams(result.params, screenConfig, transform);
  }

  if (isInitialState(result.state) && config.stringify?.state == null) {
    result.state = mapState(result.state, config, transform);
  }

  return result;
};

/**
 * Copy the state, and call `transform` for each param with a custom `stringify`
 * in the linking config of its screen, to get the value to use in the copy.
 */
function mapState<T extends State>(
  state: T,
  { screens }: ScreenConfig = {},
  transform: Transform
): T {
  if (screens == null) {
    return state;
  }

  const configs = new Map<unknown, ScreenConfig>();

  const routes = state.routes.map((route) => {
    const config = screens[route.name];

    if (typeof config !== 'object') {
      return route;
    }

    if (typeof route.key === 'string') {
      configs.set(route.key, config);
    }

    const result = { ...route };

    if (route.params != null) {
      result.params = mapParams(route.params, config, transform);
    }

    if (route.history != null) {
      result.history = route.history.map((entry) =>
        entry.type === 'params' && entry.params != null
          ? { ...entry, params: mapParams(entry.params, config, transform) }
          : entry
      );
    }

    if (route.state != null) {
      result.state = mapState(route.state, config, transform);
    }

    return result;
  });

  const history = state.history?.map((entry) => {
    if (!isRecord(entry) || entry.type !== 'route' || entry.params == null) {
      return entry;
    }

    const config = configs.get(entry.key);

    return config != null
      ? { ...entry, params: mapParams(entry.params, config, transform) }
      : entry;
  });

  return {
    ...state,
    routes,
    ...(history && { history }),
  };
}

const parseParam = (parser: Parse, value: string): unknown => {
  if (!('~standard' in parser)) {
    return parser(value);
  }

  const result = parser['~standard'].validate(value);

  if (!('value' in result) || result.issues != null) {
    throw new Error('The persisted param did not pass the linking parser.');
  }

  return result.value;
};

export const serializer = {
  stringify(state: Readonly<NavigationState>, config?: ScreenConfig): string {
    const value = mapState(state, config, (param, stringify, _, key) => {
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

  parse(value: string, config?: ScreenConfig): InitialState {
    const state: unknown = JSON.parse(value);

    if (!isInitialState(state)) {
      throw new Error('The persisted navigation state is invalid.');
    }

    // Params persisted before their custom `stringify` was added
    // keep their JSON value which the parser may not expect
    return mapState(state, config, (param, _, parser) =>
      parser != null && typeof param === 'string'
        ? parseParam(parser, param)
        : param
    );
  },

  check(state: Readonly<NavigationState>, config?: ScreenConfig) {
    // Param values with a custom `stringify` in the linking config
    // are excluded from the check as serialization is user-defined
    return checkSerializable(mapState(state, config, () => null));
  },
};
