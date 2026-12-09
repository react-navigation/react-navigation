import type {
  InitialState,
  NavigationState,
  PathConfigMap,
} from '@react-navigation/core';

import { checkSerializable } from './checkSerializable';
import { getStateBreadcrumb } from './getStateBreadcrumb';
import { isRecord, mapStateParams } from './mapStateParams';

type LinkingConfig = {
  screens?: PathConfigMap<{}> | undefined;
};

const isInitialState = (value: unknown): value is InitialState =>
  isRecord(value) &&
  Array.isArray(value.routes) &&
  value.routes.every(
    (route) =>
      isRecord(route) &&
      typeof route.name === 'string' &&
      (route.state == null || isInitialState(route.state))
  );

const stringifyParams = (
  params: Record<string, unknown>,
  config: Record<string, unknown>
) => {
  if (!isRecord(config.stringify)) {
    return;
  }

  for (const key of Object.keys(config.stringify)) {
    const stringify = config.stringify[key];

    if (typeof stringify !== 'function' || params[key] === undefined) {
      continue;
    }

    const value: unknown = stringify(params[key]);

    if (typeof value !== 'string') {
      throw new Error(
        `The linking stringifier for '${key}' must return a string.`
      );
    }

    params[key] = value;
  }
};

const parseParam = (parser: unknown, value: string): unknown => {
  const schema =
    (typeof parser === 'function' || isRecord(parser)) && '~standard' in parser
      ? parser['~standard']
      : undefined;

  if (
    isRecord(schema) &&
    schema.version === 1 &&
    typeof schema.validate === 'function'
  ) {
    const result: unknown = schema.validate(value);

    if (isRecord(result) && result.issues == null && 'value' in result) {
      return result.value;
    }

    throw new Error('The persisted param did not pass the linking parser.');
  }

  if (typeof parser === 'function') {
    return parser(value);
  }

  throw new Error('Invalid parser in the linking config.');
};

const parseParams = (
  params: Record<string, unknown>,
  config: Record<string, unknown>
) => {
  const { parse, stringify } = config;

  if (!isRecord(parse) || !isRecord(stringify)) {
    return;
  }

  // Only params with a custom `stringify` are persisted as strings,
  // other params keep their JSON value which the parser may not expect
  for (const key of Object.keys(parse)) {
    const parser = parse[key];

    if (
      parser != null &&
      typeof stringify[key] === 'function' &&
      typeof params[key] === 'string'
    ) {
      params[key] = parseParam(parser, params[key]);
    }
  }
};

export const serializer = {
  stringify(
    state: Readonly<NavigationState> | undefined,
    config?: LinkingConfig
  ): string | undefined {
    if (state === undefined) {
      return undefined;
    }

    const value = mapStateParams(state, config?.screens, stringifyParams);
    const result = checkSerializable(value);

    if (!result.serializable) {
      const location = getStateBreadcrumb(state, result.location);

      throw new Error(
        `The navigation state contains a value that cannot be serialized at ${location || 'the root'} (${result.reason}).`
      );
    }

    return JSON.stringify(value);
  },

  parse(value: string, config?: LinkingConfig): InitialState {
    const state = mapStateParams(
      JSON.parse(value),
      config?.screens,
      parseParams
    );

    if (!isInitialState(state)) {
      throw new Error('The persisted navigation state is invalid.');
    }

    return state;
  },
};
