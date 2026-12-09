import { expect, jest, test } from '@jest/globals';
import type { NavigationState } from '@react-navigation/core';

import { serializer } from '../serializer';

const date = new Date(0);
const isoDate = date.toISOString();

const dateConfig = {
  stringify: { date: (value: Date) => value.toISOString() },
  parse: { date: (value: string) => new Date(value) },
};

const createState = (
  routes: NavigationState['routes'],
  history?: unknown[]
): NavigationState => ({
  key: 'root',
  index: routes.length - 1,
  routeNames: routes.map((route) => route.name),
  routes,
  type: 'stack',
  stale: false,
  ...(history ? { history } : {}),
});

const stringify = (
  state: NavigationState,
  config?: Parameters<typeof serializer.stringify>[1]
) => {
  const value = serializer.stringify(state, config);

  if (value === undefined) {
    throw new Error('Expected the state to be stringified.');
  }

  return value;
};

test('returns undefined when there is no state', () => {
  expect(serializer.stringify(undefined)).toBeUndefined();
});

test('stringifies the state as JSON without a linking config', () => {
  const state = createState([
    { key: 'foo-1', name: 'foo', params: { id: 1, tags: ['a', 'b'] } },
  ]);

  expect(stringify(state)).toBe(JSON.stringify(state));
  expect(serializer.parse(stringify(state))).toEqual(state);
});

test('stringifies and parses params with a custom stringify and parse in the linking config', () => {
  const state = createState([
    { key: 'foo-1', name: 'foo', params: { date, id: 1 } },
  ]);

  const config = { screens: { foo: dateConfig } };
  const value = stringify(state, config);

  expect(JSON.parse(value).routes[0].params).toEqual({ date: isoDate, id: 1 });
  expect(serializer.parse(value, config).routes[0]?.params).toEqual({
    date,
    id: 1,
  });
});

test('only stringifies params of screens with a custom stringify', () => {
  const stringifyDate = jest.fn((value: Date) => value.toISOString());

  const state = createState([
    { key: 'foo-1', name: 'foo', params: { date } },
    { key: 'bar-1', name: 'bar', params: { date: 'today' } },
    { key: 'baz-1', name: 'baz', params: { date: 'today' } },
  ]);

  const value = stringify(state, {
    screens: {
      foo: { stringify: { date: stringifyDate } },
      bar: 'bar/:date',
    },
  });

  expect(stringifyDate).toHaveBeenCalledTimes(1);
  expect(JSON.parse(value).routes.map((route: any) => route.params)).toEqual([
    { date: isoDate },
    { date: 'today' },
    { date: 'today' },
  ]);
});

test("doesn't call the stringifier for params that aren't set", () => {
  const stringifyDate = jest.fn((value: Date) => value.toISOString());

  const state = createState([{ key: 'foo-1', name: 'foo', params: {} }]);

  stringify(state, {
    screens: { foo: { stringify: { date: stringifyDate } } },
  });

  expect(stringifyDate).not.toHaveBeenCalled();
});

test("doesn't call the stringifier for params that are undefined", () => {
  const stringifyDate = jest.fn((value: Date) => value.toISOString());

  const state = createState([
    { key: 'foo-1', name: 'foo', params: { date: undefined, id: 1 } },
  ]);

  const value = stringify(state, {
    screens: { foo: { stringify: { date: stringifyDate } } },
  });

  expect(stringifyDate).not.toHaveBeenCalled();
  expect(JSON.parse(value).routes[0].params).toEqual({ id: 1 });
});

test("doesn't modify the original state", () => {
  const params = { date };
  const state = createState([{ key: 'foo-1', name: 'foo', params }]);

  stringify(state, { screens: { foo: dateConfig } });

  expect(state.routes[0]?.params).toBe(params);
  expect(params.date).toBe(date);
});

test('stringifies and parses params in nested navigator states', () => {
  const state = createState([
    {
      key: 'foo-1',
      name: 'foo',
      state: {
        routes: [{ key: 'bar-1', name: 'bar', params: { date } }],
      },
    },
  ]);

  const config = { screens: { foo: { screens: { bar: dateConfig } } } };
  const value = stringify(state, config);

  expect(JSON.parse(value).routes[0].state.routes[0].params).toEqual({
    date: isoDate,
  });
  expect(serializer.parse(value, config).routes[0]?.state).toEqual({
    routes: [{ key: 'bar-1', name: 'bar', params: { date } }],
  });
});

test('stringifies and parses params for a nested screen in params', () => {
  const state = createState([
    {
      key: 'foo-1',
      name: 'foo',
      params: { screen: 'bar', params: { screen: 'baz', params: { date } } },
    },
  ]);

  const config = {
    screens: { foo: { screens: { bar: { screens: { baz: dateConfig } } } } },
  };

  const value = stringify(state, config);

  expect(JSON.parse(value).routes[0].params.params.params).toEqual({
    date: isoDate,
  });
  expect(serializer.parse(value, config).routes[0]?.params).toEqual({
    screen: 'bar',
    params: { screen: 'baz', params: { date } },
  });
});

test('stringifies and parses params in a nested state in params', () => {
  const state = createState([
    {
      key: 'foo-1',
      name: 'foo',
      params: {
        state: { routes: [{ name: 'bar', params: { date } }] },
      },
    },
  ]);

  const config = { screens: { foo: { screens: { bar: dateConfig } } } };
  const value = stringify(state, config);

  expect(JSON.parse(value).routes[0].params.state.routes[0].params).toEqual({
    date: isoDate,
  });
  expect(serializer.parse(value, config).routes[0]?.params).toEqual({
    state: { routes: [{ name: 'bar', params: { date } }] },
  });
});

test('stringifies and parses params in route history entries', () => {
  const state = createState([
    {
      key: 'foo-1',
      name: 'foo',
      params: { date },
      history: [{ type: 'params', params: { date } }],
    },
  ]);

  const config = { screens: { foo: dateConfig } };
  const value = stringify(state, config);

  expect(JSON.parse(value).routes[0].history).toEqual([
    { type: 'params', params: { date: isoDate } },
  ]);
  expect(serializer.parse(value, config).routes[0]).toEqual(state.routes[0]);
});

test('stringifies and parses params in navigator history entries for the matching route', () => {
  const state = createState(
    [
      { key: 'foo-1', name: 'foo', params: { date } },
      { key: 'bar-1', name: 'bar', params: { date: 'today' } },
    ],
    [
      { type: 'route', key: 'foo-1', params: { date } },
      { type: 'route', key: 'bar-1', params: { date: 'today' } },
      { type: 'route', key: 'missing', params: { date: 'today' } },
    ]
  );

  const config = { screens: { foo: dateConfig, bar: 'bar' } };
  const value = stringify(state, config);

  expect(JSON.parse(value).history).toEqual([
    { type: 'route', key: 'foo-1', params: { date: isoDate } },
    { type: 'route', key: 'bar-1', params: { date: 'today' } },
    { type: 'route', key: 'missing', params: { date: 'today' } },
  ]);
  expect(serializer.parse(value, config).history).toEqual(state.history);
});

test('stringifies and parses nested params as a whole when they have a custom stringify and parse', () => {
  const nestedParse = jest.fn((value: string) => Number(value.slice(1)));

  const state = createState([
    {
      key: 'foo-1',
      name: 'foo',
      params: { screen: 'bar', params: { count: 5 } },
    },
  ]);

  const config = {
    screens: {
      foo: {
        stringify: { params: (value: object) => JSON.stringify(value) },
        parse: { params: (value: string) => JSON.parse(value) },
        screens: {
          bar: {
            stringify: { count: (value: number) => `#${value}` },
            parse: { count: nestedParse },
          },
        },
      },
    },
  };

  const value = stringify(state, config);

  expect(JSON.parse(value).routes[0].params).toEqual({
    screen: 'bar',
    params: '{"count":5}',
  });
  expect(serializer.parse(value, config).routes[0]?.params).toEqual({
    screen: 'bar',
    params: { count: 5 },
  });
  expect(nestedParse).not.toHaveBeenCalled();
});

test('throws when the state has a non-serializable value', () => {
  const state = createState([
    {
      key: 'foo-1',
      name: 'foo',
      state: {
        routes: [{ key: 'bar-1', name: 'bar', params: { callback: () => {} } }],
      },
    },
  ]);

  expect(() => stringify(state)).toThrow(
    'The navigation state contains a value that cannot be serialized at foo > bar > params.callback (Function).'
  );
});

test('throws when a param without a custom stringify is not serializable', () => {
  const state = createState([
    { key: 'foo-1', name: 'foo', params: { date, other: new Date(0) } },
  ]);

  expect(() => stringify(state, { screens: { foo: dateConfig } })).toThrow(
    'at foo > params.other (Date)'
  );
});

test('throws when a custom stringify returns a non-string value', () => {
  const state = createState([{ key: 'foo-1', name: 'foo', params: { date } }]);

  expect(() =>
    stringify(state, {
      screens: { foo: { stringify: { date: (value: Date) => value } } },
    })
  ).toThrow("The linking stringifier for 'date' must return a string.");
});

test('throws when params of a screen with a custom stringify have a custom prototype', () => {
  class Params {
    date = date;
  }

  const state = createState([
    { key: 'foo-1', name: 'foo', params: new Params() },
  ]);

  expect(() => stringify(state, { screens: { foo: dateConfig } })).toThrow(
    'at foo > params (Object with a custom prototype)'
  );
});

test('throws when params shared with a screen without a custom stringify are not serializable', () => {
  const params = { date };

  const state = createState([
    { key: 'foo-1', name: 'foo', params },
    { key: 'bar-1', name: 'bar', params },
  ]);

  expect(() =>
    stringify(state, { screens: { foo: dateConfig, bar: 'bar' } })
  ).toThrow('at bar > params.date (Date)');
});

test('parses the state without a linking config', () => {
  expect(
    serializer.parse(
      '{"routes":[{"name":"foo","params":{"id":1},"state":{"routes":[{"name":"bar"}]}}]}'
    )
  ).toEqual({
    routes: [
      { name: 'foo', params: { id: 1 }, state: { routes: [{ name: 'bar' }] } },
    ],
  });
});

test('throws when the persisted value is not valid JSON', () => {
  expect(() => serializer.parse('{')).toThrow(SyntaxError);
});

test('throws when the persisted state has an invalid shape', () => {
  for (const value of [
    'null',
    '[]',
    '{}',
    '{"routes":{}}',
    '{"routes":[null]}',
    '{"routes":[{"key":"foo"}]}',
    '{"routes":[{"name":"foo","state":{"routes":4}}]}',
    '{"routes":[{"name":"foo","state":{"routes":[{"name":1}]}}]}',
  ]) {
    expect(() =>
      serializer.parse(value, { screens: { foo: dateConfig } })
    ).toThrow('The persisted navigation state is invalid.');
  }
});

test("doesn't parse params without a custom stringify", () => {
  const parseFlag = jest.fn((value: string) => value === 'true');

  const config = { screens: { foo: { parse: { flag: parseFlag } } } };

  expect(
    serializer.parse(
      stringify(
        createState([{ key: 'foo-1', name: 'foo', params: { flag: true } }]),
        config
      ),
      config
    ).routes[0]?.params
  ).toEqual({ flag: true });
  expect(parseFlag).not.toHaveBeenCalled();
});

test("doesn't parse persisted params that aren't strings", () => {
  expect(
    serializer.parse('{"routes":[{"name":"foo","params":{"date":0}}]}', {
      screens: { foo: dateConfig },
    }).routes[0]?.params
  ).toEqual({ date: 0 });
});

test('keeps params with a custom stringify and without a parse as strings', () => {
  const config = {
    screens: { foo: { stringify: dateConfig.stringify } },
  };

  expect(
    serializer.parse(
      stringify(
        createState([{ key: 'foo-1', name: 'foo', params: { date } }]),
        config
      ),
      config
    ).routes[0]?.params
  ).toEqual({ date: isoDate });
});

test('skips parsers that are undefined', () => {
  expect(
    serializer.parse('{"routes":[{"name":"foo","params":{"date":"today"}}]}', {
      screens: {
        foo: { stringify: dateConfig.stringify, parse: { date: undefined } },
      },
    }).routes[0]?.params
  ).toEqual({ date: 'today' });
});

test('parses params with a Standard Schema', () => {
  const schema = {
    '~standard': {
      version: 1 as const,
      vendor: 'test',
      validate: (value: unknown) => ({ value: new Date(String(value)) }),
    },
  };

  expect(
    serializer.parse(
      `{"routes":[{"name":"foo","params":{"date":"${isoDate}"}}]}`,
      {
        screens: {
          foo: { stringify: dateConfig.stringify, parse: { date: schema } },
        },
      }
    ).routes[0]?.params
  ).toEqual({ date });
});

test('uses the Standard Schema of a parser that is also a function', () => {
  const parser = Object.assign((_: string) => 'function', {
    '~standard': {
      version: 1 as const,
      vendor: 'test',
      validate: () => ({ value: 'schema' }),
    },
  });

  expect(
    serializer.parse('{"routes":[{"name":"foo","params":{"id":"1"}}]}', {
      screens: {
        foo: { stringify: { id: String }, parse: { id: parser } },
      },
    }).routes[0]?.params
  ).toEqual({ id: 'schema' });
});

test('throws when a Standard Schema reports issues', () => {
  const schema = {
    '~standard': {
      version: 1 as const,
      vendor: 'test',
      validate: () => ({ issues: [{ message: 'Invalid date' }] }),
    },
  };

  expect(() =>
    serializer.parse('{"routes":[{"name":"foo","params":{"date":"today"}}]}', {
      screens: {
        foo: { stringify: dateConfig.stringify, parse: { date: schema } },
      },
    })
  ).toThrow('The persisted param did not pass the linking parser.');
});

test('throws when a Standard Schema validates asynchronously', () => {
  const schema = {
    '~standard': {
      version: 1 as const,
      vendor: 'test',
      validate: async (value: unknown) => ({ value }),
    },
  };

  expect(() =>
    serializer.parse('{"routes":[{"name":"foo","params":{"date":"today"}}]}', {
      screens: {
        foo: { stringify: dateConfig.stringify, parse: { date: schema } },
      },
    })
  ).toThrow('The persisted param did not pass the linking parser.');
});

test('throws when a parser in the linking config is invalid', () => {
  expect(() =>
    serializer.parse('{"routes":[{"name":"foo","params":{"date":"today"}}]}', {
      screens: {
        foo: {
          stringify: dateConfig.stringify,
          parse: { date: 'date' },
        },
      },
    })
  ).toThrow('Invalid parser in the linking config.');
});
