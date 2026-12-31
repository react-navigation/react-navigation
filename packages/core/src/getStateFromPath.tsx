import type { NavigationState, PartialState } from '@react-navigation/routers';

import { arrayStartsWith } from './arrayStartsWith';
import {
  combinePatternParts,
  getPatternParts,
  type PatternPartRepeat,
} from './getPatternParts';
import { isArrayEqual } from './isArrayEqual';
import * as queryString from './queryString';
import type { PathConfig, PathConfigMap } from './types';
import type {
  StandardSchemaV1,
  StandardSchemaValidationResult,
} from './utilities';
import { validatePathConfig } from './validatePathConfig';

type Options<ParamList extends {}> = {
  path?: string | undefined;
  initialRouteName?: string | undefined;
  screens: PathConfigMap<ParamList>;
};

type ParseConfigValue =
  | ((value: string) => unknown)
  | StandardSchemaV1<unknown, unknown>;

type ParseConfig = Record<string, ParseConfigValue | undefined>;

type RouteConfig = {
  screen: string;
  order: number;
  regex?: RegExp | undefined;
  pattern: string;
  segments: string[];
  parts: RoutePatternPart[];
  params: {
    screen: string;
    name: string;
    index: number;
    regex?: RegExp | undefined;
    repeat?: PatternPartRepeat;
  }[];
  routeNames: string[];
  parse?: ParseConfig | undefined;
  explicitParamNames?: Set<string> | undefined;
  pathParamNames: Set<string>;
  hasNestedScreens: boolean;
  shared: boolean;
};

type InitialRouteConfig = {
  initialRouteName: string;
  parentScreens: string[];
};

type ParsedRoute = {
  name: string;
  params?: Record<string, unknown> | undefined;
  path?: string | undefined;
};

type RoutePatternPart =
  | {
      type: 'static';
      segment: string;
      rank: number;
      pattern: string;
    }
  | {
      type: 'param';
      screen: string;
      segment: string;
      rank: number;
      name: string;
      pattern?: string;
      regex?: RegExp;
      optional?: boolean;
      repeat?: PatternPartRepeat;
    }
  | {
      type: 'wildcard';
      segment: '*';
      rank: number;
    };

type ConfigResources = {
  initialRoutes: InitialRouteConfig[];
  configs: RouteConfig[];
  configsMatchingEmptyPath: RouteConfig[];
  configsByScreen: Record<string, RouteConfig[]>;
  configsByPattern: Record<string, RouteConfig[]>;
  prefixRegex?: RegExp | undefined;
};

const INVALID_SCHEMA_RESULT_ERROR =
  'Invalid validation result from schema. It should be an object with either "value" or "issues" property and cannot be asynchronous.';

const INVALID_PARSER_ERROR =
  'Invalid parser. Expected a function or a Standard Schema V1 object.';

const PARAM_GROUP_PREFIX = 'param_';
const REST_GROUP_PREFIX = 'rest_';

const NESTED_SCREEN_PARAM_NAMES = [
  'screen',
  'params',
  'initial',
  'path',
  'merge',
  'pop',
];

const REGEX_SYNTAX_CHAR = /[|\\{}()[\]^$+*?.]/;
const HEX_DIGITS = '0123456789ABCDEF';

const getStaticSegmentPattern = (segment: string) => {
  let pattern = '';

  for (const char of segment) {
    const code = char.charCodeAt(0);

    let escaped = char;

    // A hyphen uses a hexadecimal escape because a regular backslash escape
    // isn't valid outside character classes when a regex uses Unicode mode.
    if (char === '-') {
      escaped = '\\x2d';
    } else if (char === '%') {
      // A `%` followed by 2 hexadecimal digits is an encoded character (e.g. `%41` is `A`)
      // So we only match a bare `%` when it isn't followed by 2 hex digits.
      escaped = '%(?![0-9A-F]{2})';
    } else {
      // Other characters with special meaning in a regex can use a regular
      // backslash escape so they are matched as literal characters.
      if (REGEX_SYNTAX_CHAR.test(char)) {
        escaped = `\\${char}`;
      }
    }

    // ASCII characters have a single-byte percent-encoded form that can be
    // built directly. Other characters need encodeURIComponent to encode all
    // bytes in their UTF-8 representation.
    const percentEncoded =
      char.length === 1 && code < 128
        ? `%${HEX_DIGITS.charAt(code >> 4)}${HEX_DIGITS.charAt(code & 15)}`
        : encodeURIComponent(char);

    pattern += `(?:${escaped}|${percentEncoded})`;
  }

  return pattern;
};

const getExplicitParamNames = (parse?: ParseConfig) => {
  const names: string[] = [];

  if (parse) {
    for (const name in parse) {
      if (parse[name] != null) {
        names.push(name);
      }
    }
  }

  return names.length ? new Set(names) : undefined;
};

const getStandardSchema = (parser: ParseConfigValue) => {
  if (
    '~standard' in parser &&
    typeof parser['~standard'] === 'object' &&
    parser['~standard'] !== null &&
    'version' in parser['~standard'] &&
    parser['~standard'].version === 1 &&
    'validate' in parser['~standard'] &&
    typeof parser['~standard'].validate === 'function'
  ) {
    return parser['~standard'];
  }

  return undefined;
};

const getValidationResult = (
  schema: StandardSchemaV1<unknown, unknown>['~standard'],
  value: unknown
): StandardSchemaValidationResult<unknown> => {
  const result = schema.validate(value);

  if (
    result != null &&
    typeof result === 'object' &&
    ('value' in result || ('issues' in result && Array.isArray(result.issues)))
  ) {
    return result;
  }

  throw new Error(INVALID_SCHEMA_RESULT_ERROR);
};

/**
 * Utility to parse a path string to initial state object accepted by the container.
 * This is useful for deep linking when we need to handle the incoming URL.
 *
 * @example
 * ```js
 * getStateFromPath(
 *   '/chat/jane/42',
 *   {
 *     screens: {
 *       Chat: {
 *         path: 'chat/:author/:id',
 *         parse: { id: Number }
 *       }
 *     }
 *   }
 * )
 * ```
 * @param path Path string to parse and convert, e.g. /foo/bar?count=42.
 * @param options Extra options to fine-tune how to parse the path.
 */
export function getStateFromPath<ParamList extends {}>(
  path: string,
  options?: Options<ParamList>,
  previous?: NavigationState
): PartialState<NavigationState> | undefined {
  const {
    initialRoutes,
    configs,
    configsMatchingEmptyPath,
    configsByScreen,
    configsByPattern,
    prefixRegex,
  } = getConfigResources(options);

  const screens = options?.screens;

  // The fragment (e.g. `#top` in `myapp://user/42#top`) is not part of the path or the query
  const pathWithoutFragment = path.replace(/#.*$/, '');

  // When a matched config is shared, the same pattern can resolve to multiple branches
  // pick the one that best matches the current navigation state
  const resolveSharedConfig = (config: RouteConfig) => {
    if (config.shared) {
      const candidates = configsByPattern[config.pattern];

      if (candidates) {
        return selectSharedConfig(config, candidates, previous, initialRoutes);
      }
    }

    return config;
  };

  let remaining = pathWithoutFragment
    .replace(/\/+/g, '/') // Replace multiple slash (//) with single ones
    .replace(/^\//, '') // Remove extra leading slash
    .replace(/\?.*$/, '') // Remove query params which we will handle later
    .replace(/%[0-9a-f]{2}/gi, (m) => m.toUpperCase()); // Normalize percent-encoding as hex digits are case-insensitive

  // Make sure there is a trailing slash
  remaining = remaining.endsWith('/') ? remaining : `${remaining}/`;

  if (prefixRegex) {
    const prefixMatch = remaining.match(prefixRegex);

    if (prefixMatch == null) {
      return undefined;
    }

    // If the path only has the prefix (e.g. `/app` for `path: 'app'`), we treat it as the empty path
    remaining = remaining.slice(prefixMatch[0].length) || '/';
  }

  if (screens === undefined) {
    // When no config is specified, use the path segments as route names
    const routes: ParsedRoute[] = [];

    for (const segment of remaining.split('/')) {
      if (!segment) {
        continue;
      }

      try {
        routes.push({ name: decodeURIComponent(segment) });
      } catch {
        return undefined;
      }
    }

    if (routes.length) {
      return createNestedStateObject(
        pathWithoutFragment,
        routes,
        initialRoutes
      );
    }

    return undefined;
  }

  if (remaining === '/') {
    // We need to add special handling of empty path so navigation to empty path also works
    // When handling empty path, we should only look at the root level config
    for (const match of configs) {
      if (match.pattern !== '') {
        continue;
      }

      const config = resolveSharedConfig(match);

      const state = createNestedStateObject(
        pathWithoutFragment,
        config.routeNames.map((name) => ({ name })),
        initialRoutes,
        config
      );

      if (state) {
        return state;
      }
    }

    for (const config of configsMatchingEmptyPath) {
      const routes = matchAgainstConfig('', config, configsByScreen);

      if (routes) {
        let selectedConfig = resolveSharedConfig(config);
        let selectedRoutes = routes;

        if (selectedConfig !== config) {
          const rematchedRoutes = matchAgainstConfig(
            '',
            selectedConfig,
            configsByScreen
          );

          if (rematchedRoutes === undefined) {
            selectedConfig = config;
          } else {
            selectedRoutes = rematchedRoutes;
          }
        }

        const state = createNestedStateObject(
          pathWithoutFragment,
          selectedRoutes,
          initialRoutes,
          selectedConfig
        );

        if (state) {
          return state;
        }
      }
    }

    return undefined;
  }

  // We decode the segments once here instead of once per config
  // A malformed segment becomes `null`, since it can't match a static segment without a literal `%`
  const decodedSegments = remaining
    .split('/')
    .filter(Boolean)
    .map((segment) => {
      try {
        return decodeURIComponent(segment);
      } catch {
        return null;
      }
    });

  for (const config of configs) {
    // Regex matching is expensive, so skip configs that can't match this path.
    if (!canMatchStaticSegments(config.parts, decodedSegments)) {
      continue;
    }

    // We match the whole path against the regex instead of segments
    // This makes sure matches such as wildcard will catch any unmatched routes, even if nested
    const routes = matchAgainstConfig(remaining, config, configsByScreen);

    if (routes === undefined) {
      continue;
    }

    let selectedConfig = resolveSharedConfig(config);
    let selectedRoutes = routes;

    if (selectedConfig !== config) {
      const rematchedRoutes = matchAgainstConfig(
        remaining,
        selectedConfig,
        configsByScreen
      );

      if (rematchedRoutes === undefined) {
        selectedConfig = config;
      } else {
        selectedRoutes = rematchedRoutes;
      }
    }

    const state = createNestedStateObject(
      pathWithoutFragment,
      selectedRoutes,
      initialRoutes,
      selectedConfig
    );

    if (state !== undefined) {
      return state;
    }
  }

  return undefined;
}

const canMatchStaticSegments = (
  parts: RoutePatternPart[],
  decodedSegments: (string | null)[]
) => {
  for (const [i, part] of parts.entries()) {
    if (part.type === 'param' && !part.optional && !part.repeat) {
      continue;
    }

    // We stop comparing at a wildcard or an optional or repeated param,
    // since we can't tell how many path segments it matches
    if (part.type !== 'static') {
      return true;
    }

    // We skip segments that contain a literal `%`, and leave them to the regex
    // They can match a path segment with a bare `%` (e.g. `100%`), which we can't decode
    if (!part.segment.includes('%') && part.segment !== decodedSegments[i]) {
      return false;
    }
  }

  return parts.length === decodedSegments.length;
};

/**
 * Reference to the last used config resources. This is used to avoid recomputing the config resources when the options are the same.
 */
const cachedConfigResources = new WeakMap<Options<{}>, ConfigResources>();

function getConfigResources<ParamList extends {}>(
  options: Options<ParamList> | undefined
) {
  if (!options) {
    return prepareConfigResources();
  }

  const cached = cachedConfigResources.get(options);

  if (cached) {
    return cached;
  }

  validatePathConfig(options);

  const resources = prepareConfigResources(options);

  cachedConfigResources.set(options, resources);

  return resources;
}

function prepareConfigResources(options?: Options<{}>) {
  const initialRoutes = getInitialRoutes(options);
  const configs = getSortedNormalizedConfigs(initialRoutes, options?.screens);
  const prefix = options?.path?.replace(/\/+/g, '/').replace(/^\//, '');

  let prefixRegex: RegExp | undefined;

  if (prefix) {
    const normalizedPrefix = prefix.endsWith('/') ? prefix : `${prefix}/`;
    const prefixPattern = normalizedPrefix
      .split('/')
      .map(getStaticSegmentPattern)
      .join('/');

    prefixRegex = new RegExp(`^${prefixPattern}`);
  }

  const configsByScreen: Record<string, RouteConfig[]> = {};
  const configsByPattern: Record<string, RouteConfig[]> = {};
  const configsMatchingEmptyPath: RouteConfig[] = [];

  for (const c of configs) {
    if (
      c.parts.length > 0 &&
      c.parts.every(
        (part) =>
          part.type === 'param' &&
          (part.optional || part.repeat === 'zero-or-more')
      )
    ) {
      configsMatchingEmptyPath.push(c);
    }

    (configsByScreen[c.screen] ??= []).push(c);

    const existing = configsByPattern[c.pattern];

    if (existing) {
      checkForDuplicatedConfigs(existing[existing.length - 1], c);
      existing.push(c);
    } else {
      configsByPattern[c.pattern] = [c];
    }
  }

  return {
    initialRoutes,
    configs,
    configsMatchingEmptyPath,
    configsByScreen,
    configsByPattern,
    prefixRegex,
  };
}

function getInitialRoutes(options?: Options<{}>) {
  const initialRoutes: InitialRouteConfig[] = [];

  if (options?.initialRouteName) {
    initialRoutes.push({
      initialRouteName: options.initialRouteName,
      parentScreens: [],
    });
  }

  return initialRoutes;
}

function getSortedNormalizedConfigs(
  initialRoutes: InitialRouteConfig[],
  screens: Record<string, string | PathConfig<{}>> = {}
) {
  // Create a normalized configs array which will be easier to use
  const configs: RouteConfig[] = [];

  for (const key in screens) {
    setupNormalizedConfigs(key, screens, initialRoutes, configs, [], [], []);
  }

  for (let order = 0; order < configs.length; order++) {
    const config = configs[order];

    if (config) {
      config.order = order;
    }
  }

  return configs.sort((a, b) => {
    // Sort config from most specific to least specific:
    // - static segments
    // - params with regex
    // - regular params
    // - one-or-more params
    // - the end of the pattern
    // - zero-or-more params
    // - wildcard

    // If 2 patterns are same, move the one with less route names up
    // This is an error state, so it's only useful for consistent error messages
    if (a.pattern === b.pattern && isArrayEqual(a.segments, b.segments)) {
      if (
        a.routeNames.length > b.routeNames.length &&
        arrayStartsWith(a.routeNames, b.routeNames)
      ) {
        return -1;
      }

      if (
        b.routeNames.length > a.routeNames.length &&
        arrayStartsWith(b.routeNames, a.routeNames)
      ) {
        return 1;
      }

      return a.routeNames.length - b.routeNames.length || a.order - b.order;
    }

    for (let i = 0; i < Math.max(a.segments.length, b.segments.length); i++) {
      const rank = (a.parts[i]?.rank ?? 5) - (b.parts[i]?.rank ?? 5);

      if (rank !== 0) {
        return rank;
      }
    }

    return a.order - b.order;
  });
}

const getSegmentRank = (segment: string | undefined) => {
  if (segment === undefined) {
    return 5;
  }

  if (segment === '*') {
    return 8;
  }

  if (!segment.startsWith(':')) {
    return 0;
  }

  const regex = segment.includes('(');

  if (segment.endsWith('+')) {
    return regex ? 3 : 4;
  }

  if (segment.endsWith('*')) {
    return regex ? 6 : 7;
  }

  return regex ? 1 : 2;
};

// Throw if two configs resolve to the same pattern but conflicting screens
function checkForDuplicatedConfigs(
  existing: RouteConfig | undefined,
  config: RouteConfig
) {
  if (!existing) {
    return;
  }

  const a = existing.routeNames;
  const b = config.routeNames;

  // It's not a problem if the path string omitted from an innermost screen
  // For example, it's ok if a path resolves to `A > B > C` or `A > B`
  const intersects =
    a.length > b.length ? arrayStartsWith(a, b) : arrayStartsWith(b, a);

  if (!intersects && (!existing.shared || !config.shared)) {
    throw new Error(
      `Found conflicting screens with the same pattern. The pattern '${
        config.pattern
      }' resolves to both '${a.join(' > ')}' and '${b.join(
        ' > '
      )}'. Patterns must be unique and cannot resolve to more than one screen unless shared: true is specified.`
    );
  }
}

const matchAgainstConfig = (
  remaining: string,
  config: RouteConfig,
  configsByScreen: Record<string, RouteConfig[]>
) => {
  if (!config.regex) {
    return undefined;
  }

  const match = remaining.match(config.regex);

  if (!match) {
    return undefined;
  }

  let validationFailed = false;
  const matchedRoutes: ParsedRoute[] = [];

  for (const [index, routeName] of config.routeNames.entries()) {
    // Check matching name, route names and pattern in case same screen is used
    // at different levels or branches in config
    const routeConfig = configsByScreen[routeName]?.find(
      (c) =>
        index === c.routeNames.length - 1 &&
        arrayStartsWith(config.routeNames, c.routeNames) &&
        arrayStartsWith(config.segments, c.segments)
    );

    let params: Record<string, unknown> | undefined;
    let hasParams = false;

    if (routeConfig && match.groups) {
      params = {};

      for (const param of routeConfig.params) {
        if (param.screen !== routeName) {
          continue;
        }

        let value = match.groups[`${PARAM_GROUP_PREFIX}${param.index}`];

        if (param.repeat && value != null) {
          value = value.replace(/\/$/, '');
        }

        let decoded: string;
        let decodedSegments: string[] | undefined;

        try {
          if (param.repeat) {
            if (value == null) {
              decodedSegments = [];
            } else {
              decodedSegments = value.split('/').map(decodeURIComponent);
            }

            decoded = decodedSegments.join('/');
          } else {
            if (value == null) {
              params[param.name] = undefined;
              hasParams = true;
              continue;
            }

            decoded = decodeURIComponent(value);
          }
        } catch {
          return undefined;
        }

        // Percent-encoded values are matched permissively
        // So validate the decoded value against the custom regex
        if (param.regex) {
          const regex = param.regex;
          const values = decodedSegments ?? [decoded];
          const rawValues = param.repeat ? (value?.split('/') ?? []) : [value];

          if (
            values.some(
              (item, index) =>
                (param.repeat || item !== rawValues[index]) && !regex.test(item)
            )
          ) {
            return undefined;
          }
        }

        const parser = routeConfig.parse?.[param.name];

        if (!parser) {
          params[param.name] = decoded;
          hasParams = true;
          continue;
        }

        const schema = getStandardSchema(parser);

        if (schema) {
          const result = getValidationResult(schema, decoded);

          if (result.issues) {
            validationFailed = true;
            break;
          }

          params[param.name] = result.value;
          hasParams = true;
          continue;
        }

        if (typeof parser === 'function') {
          params[param.name] = parser(decoded);
          hasParams = true;
          continue;
        }

        throw new Error(INVALID_PARSER_ERROR);
      }

      if (validationFailed) {
        // A failed param validation invalidates the whole nested route chain for this config.
        break;
      }
    }

    if (params && hasParams) {
      matchedRoutes.push({ name: routeName, params });
    } else {
      matchedRoutes.push({ name: routeName });
    }
  }

  if (validationFailed) {
    return undefined;
  }

  return matchedRoutes;
};

const getRoutePatternParts = (
  path: string,
  screen: string
): RoutePatternPart[] =>
  getPatternParts(path).map((part) => {
    const rank = getSegmentRank(part.segment);

    if (part.name) {
      return {
        type: 'param',
        screen,
        segment: part.segment,
        rank,
        name: part.name,
        ...(part.pattern
          ? {
              pattern: part.pattern,
              regex: new RegExp(`^(?:${part.pattern})$`),
            }
          : null),
        ...(part.optional ? { optional: true } : null),
        ...(part.repeat ? { repeat: part.repeat } : null),
      };
    }

    if (part.segment === '*') {
      return {
        type: 'wildcard',
        segment: part.segment,
        rank,
      };
    }

    return {
      type: 'static',
      segment: part.segment,
      rank,
      pattern: getStaticSegmentPattern(part.segment),
    };
  });

const setupNormalizedConfigs = (
  screen: string,
  routeConfig: Record<string, string | PathConfig<{}>>,
  initials: InitialRouteConfig[],
  configs: RouteConfig[],
  parts: RoutePatternPart[],
  parentScreens: string[],
  routeNames: string[]
): void => {
  routeNames.push(screen);

  parentScreens.push(screen);

  const config = routeConfig[screen];

  if (typeof config === 'string') {
    const configParts = combinePatternParts(
      parts,
      getRoutePatternParts(config, screen)
    );

    configs.push(createConfigItem(screen, [...routeNames], configParts));
  } else if (typeof config === 'object') {
    // if an object is specified as the value (e.g. Foo: { ... }),
    // it can have `path` property and
    // it could have `screens` prop which has nested configs
    const nestedScreens =
      'screens' in config
        ? (config.screens as Record<string, string | PathConfig<{}>>)
        : undefined;
    const hasNestedScreens = !!nestedScreens;
    const currentParts =
      typeof config.path === 'string'
        ? combinePatternParts(
            parts,
            getRoutePatternParts(config.path, screen),
            config.exact
          )
        : parts;

    if (typeof config.path === 'string') {
      // We should add alias configs after the main config
      // So unless they are more specific, main config will be matched first
      const aliasConfigs = [];

      if (config.alias) {
        for (const alias of config.alias) {
          if (typeof alias === 'string') {
            aliasConfigs.push(
              createConfigItem(
                screen,
                [...routeNames],
                combinePatternParts(parts, getRoutePatternParts(alias, screen)),
                config.parse,
                hasNestedScreens,
                false
              )
            );
          } else if (typeof alias === 'object') {
            aliasConfigs.push(
              createConfigItem(
                screen,
                [...routeNames],
                combinePatternParts(
                  parts,
                  getRoutePatternParts(alias.path, screen),
                  alias.exact
                ),
                alias.parse,
                hasNestedScreens,
                alias.shared === true
              )
            );
          }
        }
      }

      configs.push(
        createConfigItem(
          screen,
          [...routeNames],
          currentParts,
          config.parse,
          hasNestedScreens,
          config.shared === true
        )
      );

      configs.push(...aliasConfigs);
    }

    if (
      typeof config !== 'string' &&
      typeof config.path !== 'string' &&
      config.alias?.length
    ) {
      throw new Error(
        `Screen '${screen}' doesn't specify a 'path'. A 'path' needs to be specified in order to use 'alias'.`
      );
    }

    if (nestedScreens) {
      // property `initialRouteName` without `screens` has no purpose
      if (
        'initialRouteName' in config &&
        typeof config.initialRouteName === 'string'
      ) {
        initials.push({
          initialRouteName: config.initialRouteName,
          parentScreens,
        });
      }

      for (const nestedConfig in nestedScreens) {
        setupNormalizedConfigs(
          nestedConfig,
          nestedScreens,
          initials,
          configs,
          currentParts,
          [...parentScreens],
          routeNames
        );
      }
    }
  }

  routeNames.pop();
};

const createConfigItem = (
  screen: string,
  routeNames: string[],
  parts: RoutePatternPart[],
  parse?: ParseConfig,
  hasNestedScreens = false,
  shared = false
): RouteConfig => {
  let regex: RegExp | undefined;

  const segments: string[] = [];
  const params: RouteConfig['params'] = [];
  const pathParamNames = new Set<string>();

  if (parts.length) {
    let regexString = '^(';
    let index = 0;

    for (const part of parts) {
      segments.push(part.segment);

      if (part.type === 'param') {
        // A custom regex may not match the percent-encoded form of the value
        // So also accept segments containing an encoded character and validate them after decoding
        let reg = '[^/]+';

        if (part.pattern) {
          const encodedReg = `(?=[^/]*%[0-9A-F]{2})[^/]+`;

          if (part.repeat) {
            // We don't limit a repeated param's pattern to a single segment here,
            // since doing it for every segment gets slow for long paths
            // Instead, we check each segment against the pattern after matching
            reg = `(?:${encodedReg})|(?![^/]*%[0-9A-F]{2})(?:${part.pattern})`;
          } else {
            const rest = `${REST_GROUP_PREFIX}${index}`;

            // A custom regex can match `/`, but a param should only match a single segment
            // So we capture the rest of the path after the segment in a lookahead,
            // and require the same text right after the pattern's match
            reg = `(?=[^/]+(?<${rest}>\\/[\\s\\S]*)$)(?:${part.pattern})(?=\\k<${rest}>$)|${encodedReg}`;
          }
        }

        if (part.repeat) {
          const repeatedReg = `(?:(?:${reg})\\/)+`;

          regexString += `(?<${PARAM_GROUP_PREFIX}${index}>${repeatedReg})${
            part.repeat === 'zero-or-more' ? '?' : ''
          }`;
        } else {
          regexString += `(((?<${PARAM_GROUP_PREFIX}${index}>${reg})\\/)${part.optional ? '?' : ''})`;
        }

        params.push({
          index,
          screen: part.screen,
          name: part.name,
          regex: part.regex,
          ...(part.repeat ? { repeat: part.repeat } : {}),
        });

        if (part.screen === screen) {
          pathParamNames.add(part.name);
        }
      } else if (part.type === 'wildcard') {
        regexString += `.*\\/`;
      } else {
        regexString += `${part.pattern}\\/`;
      }

      index++;
    }

    regexString += ')$';
    regex = new RegExp(regexString);
  }

  const pattern = segments.join('/');

  return {
    screen,
    order: 0,
    regex,
    pattern,
    segments,
    parts,
    params,
    routeNames,
    parse,
    explicitParamNames: getExplicitParamNames(parse),
    pathParamNames,
    hasNestedScreens,
    shared,
  };
};

const selectSharedConfig = (
  match: RouteConfig,
  candidates: RouteConfig[],
  previous: NavigationState | PartialState<NavigationState> | undefined,
  initialRoutes: InitialRouteConfig[]
) => {
  // Walk the previous state down to the focused leaf to get the active route path
  const focusedRouteNames: string[] = [];

  let current = previous;

  while (current?.routes.length) {
    const index =
      typeof current.index === 'number'
        ? current.index
        : current.routes.length - 1;

    const route = current.routes[index];

    if (route == null) {
      break;
    }

    focusedRouteNames.push(route.name);
    current = route.state;
  }

  // Rank a candidate by how far it aligns with the focused path, then by
  // how many of its levels match a configured initial route
  const score = (routeNames: string[]) => {
    let focused = 0;

    while (
      routeNames[focused] !== undefined &&
      routeNames[focused] === focusedRouteNames[focused]
    ) {
      focused++;
    }

    let initial = 0;

    for (const config of initialRoutes) {
      if (
        arrayStartsWith(routeNames, config.parentScreens) &&
        routeNames[config.parentScreens.length] === config.initialRouteName
      ) {
        initial++;
      }
    }

    return { focused, initial };
  };

  let selected = match;
  let best = { focused: -1, initial: -1 };

  for (const candidate of candidates) {
    if (!candidate.shared) {
      continue;
    }

    const { focused, initial } = score(candidate.routeNames);

    const better =
      focused !== best.focused
        ? focused > best.focused
        : initial !== best.initial
          ? initial > best.initial
          : candidate.order < selected.order;

    if (better) {
      selected = candidate;
      best = { focused, initial };
    }
  }

  return selected;
};

// Try to find an initial route connected with the one passed
const findInitialRoute = (
  routeName: string,
  parentScreens: string[],
  initialRoutes: InitialRouteConfig[]
): string | undefined => {
  for (const config of initialRoutes) {
    if (parentScreens.length === config.parentScreens.length) {
      let sameParents = true;
      for (let i = 0; i < parentScreens.length; i++) {
        const parentScreen = parentScreens[i];
        const configParentScreen = config.parentScreens[i];

        if (
          parentScreen == null ||
          configParentScreen == null ||
          parentScreen.localeCompare(configParentScreen) !== 0
        ) {
          sameParents = false;
          break;
        }
      }
      if (sameParents) {
        return routeName !== config.initialRouteName
          ? config.initialRouteName
          : undefined;
      }
    }
  }
  return undefined;
};

// returns state object with values depending on whether
// it is the end of state and if there is initialRoute for this level
const createStateObject = (
  initialRoute: string | undefined,
  route: ParsedRoute,
  isEmpty: boolean
): PartialState<NavigationState> => {
  if (isEmpty) {
    if (initialRoute) {
      return {
        index: 1,
        routes: [{ name: initialRoute }, route],
      };
    } else {
      return {
        routes: [route],
      };
    }
  } else {
    if (initialRoute) {
      return {
        index: 1,
        routes: [{ name: initialRoute }, { ...route, state: { routes: [] } }],
      };
    } else {
      return {
        routes: [{ ...route, state: { routes: [] } }],
      };
    }
  }
};

const createNestedStateObject = (
  path: string,
  routes: ParsedRoute[],
  initialRoutes: InitialRouteConfig[],
  routeConfig?: RouteConfig
): PartialState<NavigationState> | undefined => {
  const focusedRoute = routes[routes.length - 1];

  if (focusedRoute == null) {
    return undefined;
  }

  focusedRoute.path = path.replace(/\/$/, '');

  const queryParams = parseQueryParams(
    path,
    routeConfig?.parse,
    routeConfig?.pathParamNames,
    routeConfig?.explicitParamNames,
    routeConfig?.hasNestedScreens,
    focusedRoute.params
  );

  if (!queryParams.valid) {
    return undefined;
  }

  if (queryParams.params) {
    focusedRoute.params = { ...focusedRoute.params, ...queryParams.params };
  }

  let route = routes.shift();

  if (route == null) {
    return undefined;
  }

  const parentScreens: string[] = [];

  let initialRoute = findInitialRoute(route.name, parentScreens, initialRoutes);

  parentScreens.push(route.name);

  const state = createStateObject(initialRoute, route, routes.length === 0);

  if (routes.length > 0) {
    let nestedState = state;

    let nextRoute = routes.shift();

    while (nextRoute != null) {
      route = nextRoute;
      initialRoute = findInitialRoute(route.name, parentScreens, initialRoutes);

      const nestedStateIndex =
        nestedState.index ?? nestedState.routes.length - 1;
      const nestedRoute = nestedState.routes[nestedStateIndex];

      if (nestedRoute == null) {
        throw new Error(`Couldn't find a route at index ${nestedStateIndex}.`);
      }

      nestedRoute.state = createStateObject(
        initialRoute,
        route,
        routes.length === 0
      );

      if (routes.length > 0) {
        if (nestedRoute.state == null) {
          throw new Error(
            `Couldn't find nested state for route '${route.name}'.`
          );
        }

        nestedState = nestedRoute.state;
      }

      parentScreens.push(route.name);
      nextRoute = routes.shift();
    }
  }

  return state;
};

const parseQueryParams = (
  path: string,
  parseConfig?: ParseConfig,
  pathParamNames: Set<string> = new Set(),
  explicitParamNames?: Set<string>,
  hasNestedScreens = false,
  routeParams?: object
):
  | { valid: true; params?: Record<string, unknown> | undefined }
  | { valid: false } => {
  const queryIndex = path.indexOf('?');
  const query = queryIndex === -1 ? undefined : path.slice(queryIndex + 1);
  const params: Record<string, unknown> = query ? queryString.parse(query) : {};

  // Path params should always win over same-named query params.
  for (const name of pathParamNames) {
    // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
    delete params[name];
  }

  if (parseConfig) {
    for (const name in parseConfig) {
      const parser = parseConfig[name];

      if (!parser || pathParamNames.has(name)) {
        continue;
      }

      const schema = getStandardSchema(parser);

      if (!Object.hasOwn(params, name)) {
        if (!schema) {
          continue;
        }

        const result = getValidationResult(schema, undefined);

        if (result.issues) {
          return { valid: false };
        }

        if (result.value !== undefined) {
          params[name] = result.value;
        }

        continue;
      }

      if (schema) {
        const result = getValidationResult(schema, params[name]);

        if (result.issues) {
          return { valid: false };
        }

        params[name] = result.value;
        continue;
      }

      const value = Array.isArray(params[name])
        ? params[name][0]
        : params[name];

      if (typeof value !== 'string') {
        // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
        delete params[name];
        continue;
      }

      if (typeof parser === 'function') {
        params[name] = parser(value);
        continue;
      }

      throw new Error(INVALID_PARSER_ERROR);
    }
  }

  if (
    hasNestedScreens &&
    !explicitParamNames?.has('screen') &&
    (typeof params.screen === 'string' ||
      (routeParams != null &&
        'screen' in routeParams &&
        typeof routeParams.screen === 'string'))
  ) {
    for (const name of NESTED_SCREEN_PARAM_NAMES) {
      if (!explicitParamNames?.has(name)) {
        // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
        delete params[name];
      }
    }
  }

  return {
    valid: true,
    params: Object.keys(params).length ? params : undefined,
  };
};
