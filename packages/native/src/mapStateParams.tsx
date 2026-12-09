type Config = Record<string, unknown>;

type Transform = (params: Record<string, unknown>, config: Config) => void;

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

export const isPlainObject = (o: object): o is Record<string, unknown> => {
  const prototype = Object.getPrototypeOf(o);

  return (
    prototype === null ||
    prototype === Object.prototype ||
    Object.getPrototypeOf(prototype) === null
  );
};

const getScreenConfig = (screens: unknown, name: unknown) => {
  const config =
    isRecord(screens) && typeof name === 'string' ? screens[name] : undefined;

  return isRecord(config) ? config : undefined;
};

const mapParams = (
  params: unknown,
  config: Config | undefined,
  transform: Transform
): unknown => {
  // Params that can't be copied as-is are returned unchanged,
  // so that `checkSerializable` still reports them on the original object
  if (
    config == null ||
    !isRecord(params) ||
    !isPlainObject(params) ||
    Reflect.ownKeys(params).length !== Object.keys(params).length
  ) {
    return params;
  }

  const result = { ...params };

  transform(result, config);

  // A param with a custom `stringify` is serialized as a whole,
  // so the nested screen configs don't apply to its value
  const stringify = isRecord(config.stringify) ? config.stringify : undefined;

  if (
    typeof result.screen === 'string' &&
    result.params != null &&
    typeof stringify?.params !== 'function'
  ) {
    result.params = mapParams(
      result.params,
      getScreenConfig(config.screens, result.screen),
      transform
    );
  }

  if (result.state != null && typeof stringify?.state !== 'function') {
    result.state = mapStateParams(result.state, config.screens, transform);
  }

  return result;
};

const mapHistoryEntry = (
  entry: unknown,
  type: 'route' | 'params',
  config: Config | undefined,
  transform: Transform
) =>
  config != null &&
  isRecord(entry) &&
  entry.type === type &&
  entry.params != null
    ? { ...entry, params: mapParams(entry.params, config, transform) }
    : entry;

/**
 * Copy the state, and call `transform` with a copy of each params object
 * and the linking config of its screen, so the copy can be changed in place.
 */
export function mapStateParams(
  state: unknown,
  screens: unknown,
  transform: Transform
): unknown {
  if (!isRecord(state) || !Array.isArray(state.routes) || !isRecord(screens)) {
    return state;
  }

  const configs = new Map<unknown, Config>();

  const routes = state.routes.map((route: unknown) => {
    if (!isRecord(route)) {
      return route;
    }

    const config = getScreenConfig(screens, route.name);

    if (config == null) {
      return route;
    }

    if (typeof route.key === 'string') {
      configs.set(route.key, config);
    }

    const result = { ...route };

    if (route.params != null) {
      result.params = mapParams(route.params, config, transform);
    }

    if (Array.isArray(route.history)) {
      result.history = route.history.map((entry) =>
        mapHistoryEntry(entry, 'params', config, transform)
      );
    }

    if (route.state != null) {
      result.state = mapStateParams(route.state, config.screens, transform);
    }

    return result;
  });

  const result: Record<string, unknown> = { ...state, routes };

  if (Array.isArray(state.history)) {
    result.history = state.history.map((entry) =>
      mapHistoryEntry(
        entry,
        'route',
        isRecord(entry) ? configs.get(entry.key) : undefined,
        transform
      )
    );
  }

  return result;
}
