import { expect, test } from '@jest/globals';
import type { NavigationState, StandardSchemaV1 } from '@react-navigation/core';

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

const createSchema = (
  validate: StandardSchemaV1<string, unknown>['~standard']['validate']
): StandardSchemaV1<string, unknown> => ({
  '~standard': { version: 1, vendor: 'test', validate },
});

test('stringifies the state as JSON without a linking config', () => {
  const state = createState([
    {
      key: 'foo-1',
      name: 'foo',
      params: { id: 1, tags: ['a', 'b'] },
      state: { routes: [{ key: 'bar-1', name: 'bar' }] },
    },
  ]);

  const value = serializer.stringify(state);

  expect(value).toBe(JSON.stringify(state));
  expect(serializer.parse(value)).toStrictEqual(state);
});

test('restores params with a custom stringify and parse in the linking config', () => {
  const state = createState([
    { key: 'foo-1', name: 'foo', params: { date, id: 1 } },
  ]);

  const config = { screens: { foo: dateConfig } };
  const value = serializer.stringify(state, config);

  expect(JSON.parse(value).routes[0].params).toEqual({ date: isoDate, id: 1 });
  expect(serializer.parse(value, config)).toStrictEqual(state);
});

test('only stringifies params of screens with a custom stringify', () => {
  const state = createState([
    { key: 'foo-1', name: 'foo', params: { date } },
    { key: 'bar-1', name: 'bar', params: { date: 'today' } },
    { key: 'baz-1', name: 'baz', params: { date: 'today' } },
  ]);

  const value = serializer.stringify(state, {
    screens: {
      foo: dateConfig,
      bar: 'bar/:date',
    },
  });

  expect(JSON.parse(value).routes.map((route: any) => route.params)).toEqual([
    { date: isoDate },
    { date: 'today' },
    { date: 'today' },
  ]);
});

test("doesn't stringify params that are missing or undefined", () => {
  const state = createState([
    { key: 'foo-1', name: 'foo', params: { date: undefined, id: 1 } },
    { key: 'foo-2', name: 'foo', params: { id: 2 } },
  ]);

  const value = serializer.stringify(state, { screens: { foo: dateConfig } });

  expect(JSON.parse(value).routes.map((route: any) => route.params)).toEqual([
    { id: 1 },
    { id: 2 },
  ]);
});

test('keeps the navigation state unchanged when persisting', () => {
  const params = { date };
  const state = createState([{ key: 'foo-1', name: 'foo', params }]);

  serializer.stringify(state, { screens: { foo: dateConfig } });

  expect(state.routes[0]?.params).toBe(params);
  expect(params.date).toBe(date);
});

test('restores params with a custom stringify and parse in nested navigator states', () => {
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
  const value = serializer.stringify(state, config);

  expect(JSON.parse(value).routes[0].state.routes[0].params).toEqual({
    date: isoDate,
  });
  expect(serializer.parse(value, config)).toStrictEqual(state);
});

test('restores params with a custom stringify and parse for a nested screen in params', () => {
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

  const value = serializer.stringify(state, config);

  expect(JSON.parse(value).routes[0].params.params.params).toEqual({
    date: isoDate,
  });
  expect(serializer.parse(value, config)).toStrictEqual(state);
});

test('restores array params of a screen with a custom stringify', () => {
  const state = createState([{ key: 'foo-1', name: 'foo', params: ['a'] }]);

  const config = { screens: { foo: dateConfig } };

  expect(
    serializer.parse(serializer.stringify(state, config), config)
  ).toStrictEqual(state);
});

test('restores params with a nested screen and no nested params', () => {
  const state = createState([
    { key: 'foo-1', name: 'foo', params: { screen: 'bar' } },
  ]);

  const config = { screens: { foo: { screens: { bar: dateConfig } } } };

  expect(
    serializer.parse(serializer.stringify(state, config), config)
  ).toStrictEqual(state);
});

test('restores params with a custom stringify and parse in a nested state in params', () => {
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
  const value = serializer.stringify(state, config);

  expect(JSON.parse(value).routes[0].params.state.routes[0].params).toEqual({
    date: isoDate,
  });
  expect(serializer.parse(value, config)).toStrictEqual(state);
});

test('restores params with a custom stringify and parse in route history entries', () => {
  const state = createState([
    {
      key: 'foo-1',
      name: 'foo',
      params: { date },
      history: [{ type: 'params', params: { date } }],
    },
  ]);

  const config = { screens: { foo: dateConfig } };
  const value = serializer.stringify(state, config);

  expect(JSON.parse(value).routes[0].history).toEqual([
    { type: 'params', params: { date: isoDate } },
  ]);
  expect(serializer.parse(value, config)).toStrictEqual(state);
});

test('restores params with a custom stringify and parse in navigator history entries for the matching route', () => {
  const state = createState(
    [
      { key: 'foo-1', name: 'foo', params: { date } },
      { key: 'bar-1', name: 'bar', params: { date: 'today' } },
    ],
    [
      'foo-1',
      { type: 'route', key: 'foo-1', params: { date } },
      { type: 'route', key: 'bar-1', params: { date: 'today' } },
      { type: 'route', key: 'missing', params: { date: 'today' } },
    ]
  );

  const config = { screens: { foo: dateConfig, bar: 'bar' } };
  const value = serializer.stringify(state, config);

  expect(JSON.parse(value).history).toEqual([
    'foo-1',
    { type: 'route', key: 'foo-1', params: { date: isoDate } },
    { type: 'route', key: 'bar-1', params: { date: 'today' } },
    { type: 'route', key: 'missing', params: { date: 'today' } },
  ]);
  expect(serializer.parse(value, config)).toStrictEqual(state);
});

test('restores nested params as a whole when they have a custom stringify and parse', () => {
  const state = createState([
    {
      key: 'foo-1',
      name: 'foo',
      params: { screen: 'bar', params: { name: 'Jane' } },
    },
  ]);

  const config = {
    screens: {
      foo: {
        stringify: { params: (value: object) => JSON.stringify(value) },
        parse: { params: (value: string) => JSON.parse(value) },
        screens: {
          bar: {
            stringify: { name: (value: string) => value.toUpperCase() },
            parse: { name: (value: string) => value.toLowerCase() },
          },
        },
      },
    },
  };

  const value = serializer.stringify(state, config);

  expect(JSON.parse(value).routes[0].params).toEqual({
    screen: 'bar',
    params: '{"name":"Jane"}',
  });
  expect(serializer.parse(value, config)).toStrictEqual(state);
});

test('restores a nested state in params as a whole when it has a custom stringify and parse', () => {
  const state = createState([
    {
      key: 'foo-1',
      name: 'foo',
      params: {
        state: { routes: [{ name: 'bar', params: { name: 'Jane' } }] },
      },
    },
  ]);

  const config = {
    screens: {
      foo: {
        stringify: { state: (value: object) => JSON.stringify(value) },
        parse: { state: (value: string) => JSON.parse(value) },
        screens: {
          bar: {
            stringify: { name: (value: string) => value.toUpperCase() },
            parse: { name: (value: string) => value.toLowerCase() },
          },
        },
      },
    },
  };

  const value = serializer.stringify(state, config);

  expect(JSON.parse(value).routes[0].params).toEqual({
    state: '{"routes":[{"name":"bar","params":{"name":"Jane"}}]}',
  });
  expect(serializer.parse(value, config)).toStrictEqual(state);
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

  expect(() => serializer.stringify(state)).toThrow(
    'The navigation state contains a value that cannot be serialized at foo > bar > params.callback (Function).'
  );
});

test('throws when a param without a custom stringify is not serializable', () => {
  const state = createState([
    { key: 'foo-1', name: 'foo', params: { date, other: new Date(0) } },
  ]);

  expect(() =>
    serializer.stringify(state, { screens: { foo: dateConfig } })
  ).toThrow('at foo > params.other (Date)');
});

test('throws when a custom stringify returns a non-string value', () => {
  const state = createState([{ key: 'foo-1', name: 'foo', params: { date } }]);

  expect(() =>
    serializer.stringify(state, {
      // @ts-expect-error: stringifiers are typed to return strings, but JS users can return any value
      screens: { foo: { stringify: { date: (value: Date) => value } } },
    })
  ).toThrow("The linking stringifier for 'date' must return a string.");
});

test('throws when params shared with a screen without a custom stringify are not serializable', () => {
  const params = { date };

  const state = createState([
    { key: 'foo-1', name: 'foo', params },
    { key: 'bar-1', name: 'bar', params },
  ]);

  expect(() =>
    serializer.stringify(state, { screens: { foo: dateConfig, bar: 'bar' } })
  ).toThrow('at bar > params.date (Date)');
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
  const config = {
    screens: { foo: { parse: { flag: (value: string) => value === 'true' } } },
  };

  expect(
    serializer.parse(
      serializer.stringify(
        createState([{ key: 'foo-1', name: 'foo', params: { flag: 'true' } }]),
        config
      ),
      config
    ).routes[0]?.params
  ).toEqual({ flag: 'true' });
});

test('restores params persisted before a custom stringify was added', () => {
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
      serializer.stringify(
        createState([{ key: 'foo-1', name: 'foo', params: { date } }]),
        config
      ),
      config
    ).routes[0]?.params
  ).toEqual({ date: isoDate });
});

test('parses params with a Standard Schema', () => {
  const schema = createSchema((value) => ({ value: new Date(String(value)) }));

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

test('validates params with the Standard Schema when the parser is also a function', () => {
  const parser = Object.assign(
    (_: string) => 'function',
    createSchema(() => ({ value: 'schema' }))
  );

  expect(
    serializer.parse('{"routes":[{"name":"foo","params":{"id":"1"}}]}', {
      screens: {
        foo: { stringify: { id: String }, parse: { id: parser } },
      },
    }).routes[0]?.params
  ).toEqual({ id: 'schema' });
});

test('throws when a Standard Schema reports issues', () => {
  const schema = createSchema(() => ({
    issues: [{ message: 'Invalid date' }],
  }));

  expect(() =>
    serializer.parse('{"routes":[{"name":"foo","params":{"date":"today"}}]}', {
      screens: {
        foo: { stringify: dateConfig.stringify, parse: { date: schema } },
      },
    })
  ).toThrow('The persisted param did not pass the linking parser.');
});

test('throws when a Standard Schema validates asynchronously', () => {
  const schema = createSchema(async (value) => ({ value }));

  expect(() =>
    serializer.parse('{"routes":[{"name":"foo","params":{"date":"today"}}]}', {
      screens: {
        foo: { stringify: dateConfig.stringify, parse: { date: schema } },
      },
    })
  ).toThrow('The persisted param did not pass the linking parser.');
});

test("doesn't report params with a custom stringify as non-serializable", () => {
  expect(
    serializer.check(
      createState([
        {
          key: 'foo-1',
          name: 'foo',
          params: { date, filter: { compare: () => 0 } },
        },
      ]),
      {
        screens: {
          foo: {
            stringify: {
              date: dateConfig.stringify.date,
              filter: (value: object) => String(value),
            },
          },
        },
      }
    )
  ).toEqual({ serializable: true });
});

test('reports a function param without a custom stringify', () => {
  expect(
    serializer.check(
      createState([
        {
          key: 'foo-1',
          name: 'foo',
          params: { date, callback: () => 42 },
        },
      ]),
      { screens: { foo: dateConfig } }
    )
  ).toEqual({
    serializable: false,
    location: ['routes', 0, 'params', 'callback'],
    reason: 'Function',
  });
});

test('reports a Date param when the screen has no linking config', () => {
  expect(
    serializer.check(
      createState([{ key: 'bar-1', name: 'bar', params: { date } }]),
      { screens: { foo: dateConfig } }
    )
  ).toEqual({
    serializable: false,
    location: ['routes', 0, 'params', 'date'],
    reason: 'Date',
  });
});

test('reports a Date param when the screen config is a path string', () => {
  expect(
    serializer.check(
      createState([{ key: 'foo-1', name: 'foo', params: { date } }]),
      { screens: { foo: 'foo/:date' } }
    )
  ).toEqual({
    serializable: false,
    location: ['routes', 0, 'params', 'date'],
    reason: 'Date',
  });
});
