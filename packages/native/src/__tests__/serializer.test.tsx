import { expect, test } from '@jest/globals';
import type { NavigationState } from '@react-navigation/core';

import { serializer } from '../serializer';

test('stringifies the state as JSON without a linking config', () => {
  const state: NavigationState = {
    key: 'stack-0',
    index: 0,
    routeNames: ['Foo'],
    routes: [
      {
        key: 'Foo-0',
        name: 'Foo',
        params: { id: 1, tags: ['a', 'b'] },
        state: { routes: [{ key: 'Bar-0', name: 'Bar' }] },
      },
    ],
    type: 'stack',
    stale: false,
  };

  const value = serializer.stringify(state, undefined);

  expect(value).toBe(JSON.stringify(state));
  expect(serializer.parse(value, undefined)).toStrictEqual(state);
});

test('restores params with custom stringify and parse in the linking config', () => {
  const state: NavigationState = {
    key: 'stack-0',
    index: 0,
    routeNames: ['Foo'],
    routes: [
      { key: 'Foo-0', name: 'Foo', params: { date: new Date(0), id: 1 } },
    ],
    type: 'stack',
    stale: false,
  };

  const config = {
    screens: {
      Foo: {
        stringify: { date: (value: Date) => value.toISOString() },
        parse: { date: (value: string) => new Date(value) },
      },
    },
  };

  const value = serializer.stringify(state, config);

  expect(JSON.parse(value)).toEqual({
    key: 'stack-0',
    index: 0,
    routeNames: ['Foo'],
    routes: [
      {
        key: 'Foo-0',
        name: 'Foo',
        params: { date: '1970-01-01T00:00:00.000Z', id: 1 },
      },
    ],
    type: 'stack',
    stale: false,
  });

  expect(serializer.parse(value, config)).toStrictEqual(state);
});

test('only stringifies params of screens with custom stringify', () => {
  const state: NavigationState = {
    key: 'stack-0',
    index: 2,
    routeNames: ['Foo', 'Bar', 'Baz'],
    routes: [
      { key: 'Foo-0', name: 'Foo', params: { date: new Date(0) } },
      { key: 'Bar-0', name: 'Bar', params: { date: 'today' } },
      { key: 'Baz-0', name: 'Baz', params: { date: 'today' } },
    ],
    type: 'stack',
    stale: false,
  };

  const value = serializer.stringify(state, {
    screens: {
      Foo: {
        stringify: { date: (value: Date) => value.toISOString() },
      },
      Bar: 'bar/:date',
    },
  });

  expect(JSON.parse(value)).toEqual({
    key: 'stack-0',
    index: 2,
    routeNames: ['Foo', 'Bar', 'Baz'],
    routes: [
      {
        key: 'Foo-0',
        name: 'Foo',
        params: { date: '1970-01-01T00:00:00.000Z' },
      },
      { key: 'Bar-0', name: 'Bar', params: { date: 'today' } },
      { key: 'Baz-0', name: 'Baz', params: { date: 'today' } },
    ],
    type: 'stack',
    stale: false,
  });
});

test("doesn't stringify params that are missing or undefined", () => {
  const state: NavigationState = {
    key: 'stack-0',
    index: 1,
    routeNames: ['Foo'],
    routes: [
      { key: 'Foo-0', name: 'Foo', params: { date: undefined, id: 1 } },
      { key: 'Foo-1', name: 'Foo', params: { id: 2 } },
    ],
    type: 'stack',
    stale: false,
  };

  const value = serializer.stringify(state, {
    screens: {
      Foo: {
        stringify: { date: (value: Date) => value.toISOString() },
      },
    },
  });

  expect(JSON.parse(value)).toEqual({
    key: 'stack-0',
    index: 1,
    routeNames: ['Foo'],
    routes: [
      { key: 'Foo-0', name: 'Foo', params: { id: 1 } },
      { key: 'Foo-1', name: 'Foo', params: { id: 2 } },
    ],
    type: 'stack',
    stale: false,
  });
});

test('restores array params of a screen with custom stringify', () => {
  const state: NavigationState = {
    key: 'stack-0',
    index: 0,
    routeNames: ['Foo'],
    routes: [{ key: 'Foo-0', name: 'Foo', params: ['a'] }],
    type: 'stack',
    stale: false,
  };

  const config = {
    screens: {
      Foo: {
        stringify: { date: (value: Date) => value.toISOString() },
        parse: { date: (value: string) => new Date(value) },
      },
    },
  };

  expect(
    serializer.parse(serializer.stringify(state, config), config)
  ).toStrictEqual(state);
});

test('keeps the navigation state unchanged when persisting', () => {
  const date = new Date(0);
  const params = { date };

  const state: NavigationState = {
    key: 'stack-0',
    index: 0,
    routeNames: ['Foo'],
    routes: [{ key: 'Foo-0', name: 'Foo', params }],
    type: 'stack',
    stale: false,
  };

  serializer.stringify(state, {
    screens: {
      Foo: {
        stringify: { date: (value: Date) => value.toISOString() },
      },
    },
  });

  expect(state.routes[0]?.params).toBe(params);
  expect(params.date).toBe(date);
});

test('restores params shared by routes of screens with different custom stringify and parse', () => {
  const params = { date: new Date(0) };

  const state: NavigationState = {
    key: 'stack-0',
    index: 1,
    routeNames: ['Foo', 'Bar'],
    routes: [
      { key: 'Foo-0', name: 'Foo', params },
      { key: 'Bar-0', name: 'Bar', params },
    ],
    type: 'stack',
    stale: false,
  };

  const config = {
    screens: {
      Foo: {
        stringify: { date: (value: Date) => value.toISOString() },
        parse: { date: (value: string) => new Date(value) },
      },
      Bar: {
        stringify: { date: (value: Date) => String(value.getTime()) },
        parse: { date: (value: string) => new Date(Number(value)) },
      },
    },
  };

  const value = serializer.stringify(state, config);

  expect(JSON.parse(value)).toEqual({
    key: 'stack-0',
    index: 1,
    routeNames: ['Foo', 'Bar'],
    routes: [
      {
        key: 'Foo-0',
        name: 'Foo',
        params: { date: '1970-01-01T00:00:00.000Z' },
      },
      { key: 'Bar-0', name: 'Bar', params: { date: '0' } },
    ],
    type: 'stack',
    stale: false,
  });

  expect(serializer.parse(value, config)).toStrictEqual(state);
});

test('restores params in nested navigator states with custom stringify and parse', () => {
  const state: NavigationState = {
    key: 'stack-0',
    index: 0,
    routeNames: ['Foo'],
    routes: [
      {
        key: 'Foo-0',
        name: 'Foo',
        state: {
          routes: [
            { key: 'Bar-0', name: 'Bar', params: { date: new Date(0) } },
          ],
        },
      },
    ],
    type: 'stack',
    stale: false,
  };

  const config = {
    screens: {
      Foo: {
        screens: {
          Bar: {
            stringify: { date: (value: Date) => value.toISOString() },
            parse: { date: (value: string) => new Date(value) },
          },
        },
      },
    },
  };

  const value = serializer.stringify(state, config);

  expect(JSON.parse(value)).toEqual({
    key: 'stack-0',
    index: 0,
    routeNames: ['Foo'],
    routes: [
      {
        key: 'Foo-0',
        name: 'Foo',
        state: {
          routes: [
            {
              key: 'Bar-0',
              name: 'Bar',
              params: { date: '1970-01-01T00:00:00.000Z' },
            },
          ],
        },
      },
    ],
    type: 'stack',
    stale: false,
  });

  expect(serializer.parse(value, config)).toStrictEqual(state);
});

test('restores params for a nested screen named in route params with custom stringify and parse', () => {
  const state: NavigationState = {
    key: 'stack-0',
    index: 0,
    routeNames: ['Foo'],
    routes: [
      {
        key: 'Foo-0',
        name: 'Foo',
        params: {
          screen: 'Bar',
          params: { screen: 'Baz', params: { date: new Date(0) } },
        },
      },
    ],
    type: 'stack',
    stale: false,
  };

  const config = {
    screens: {
      Foo: {
        screens: {
          Bar: {
            screens: {
              Baz: {
                stringify: { date: (value: Date) => value.toISOString() },
                parse: { date: (value: string) => new Date(value) },
              },
            },
          },
        },
      },
    },
  };

  const value = serializer.stringify(state, config);

  expect(JSON.parse(value)).toEqual({
    key: 'stack-0',
    index: 0,
    routeNames: ['Foo'],
    routes: [
      {
        key: 'Foo-0',
        name: 'Foo',
        params: {
          screen: 'Bar',
          params: {
            screen: 'Baz',
            params: { date: '1970-01-01T00:00:00.000Z' },
          },
        },
      },
    ],
    type: 'stack',
    stale: false,
  });

  expect(serializer.parse(value, config)).toStrictEqual(state);
});

test('restores params with nested screen and no nested params', () => {
  const state: NavigationState = {
    key: 'stack-0',
    index: 0,
    routeNames: ['Foo'],
    routes: [{ key: 'Foo-0', name: 'Foo', params: { screen: 'Bar' } }],
    type: 'stack',
    stale: false,
  };

  const config = {
    screens: {
      Foo: {
        screens: {
          Bar: {
            stringify: { date: (value: Date) => value.toISOString() },
            parse: { date: (value: string) => new Date(value) },
          },
        },
      },
    },
  };

  expect(
    serializer.parse(serializer.stringify(state, config), config)
  ).toStrictEqual(state);
});

test('restores nested params with custom stringify and parse', () => {
  const state: NavigationState = {
    key: 'stack-0',
    index: 0,
    routeNames: ['Foo'],
    routes: [
      {
        key: 'Foo-0',
        name: 'Foo',
        params: { screen: 'Bar', params: { name: 'Jane' } },
      },
    ],
    type: 'stack',
    stale: false,
  };

  const config = {
    screens: {
      Foo: {
        stringify: { params: (value: object) => JSON.stringify(value) },
        parse: { params: (value: string) => JSON.parse(value) },
        screens: {
          Bar: {
            stringify: { name: (value: string) => value.toUpperCase() },
            parse: { name: (value: string) => value.toLowerCase() },
          },
        },
      },
    },
  };

  const value = serializer.stringify(state, config);

  expect(JSON.parse(value)).toEqual({
    key: 'stack-0',
    index: 0,
    routeNames: ['Foo'],
    routes: [
      {
        key: 'Foo-0',
        name: 'Foo',
        params: { screen: 'Bar', params: '{"name":"Jane"}' },
      },
    ],
    type: 'stack',
    stale: false,
  });

  expect(serializer.parse(value, config)).toStrictEqual(state);
});

test('restores nested params with custom parse but no stringify', () => {
  const config = {
    screens: {
      Foo: {
        parse: { params: (value: string) => JSON.parse(value) },
        screens: {
          Bar: {
            parse: { name: (value: string) => value.toUpperCase() },
          },
        },
      },
    },
  };

  expect(
    serializer.parse(
      JSON.stringify({
        routes: [
          {
            name: 'Foo',
            params: { screen: 'Bar', params: '{"name":"Jane"}' },
          },
        ],
      }),
      config
    )
  ).toStrictEqual({
    routes: [
      {
        name: 'Foo',
        params: { screen: 'Bar', params: { name: 'Jane' } },
      },
    ],
  });
});

test('restores params inside a nested state passed as a route param with custom stringify and parse', () => {
  const state: NavigationState = {
    key: 'stack-0',
    index: 0,
    routeNames: ['Foo'],
    routes: [
      {
        key: 'Foo-0',
        name: 'Foo',
        params: {
          state: { routes: [{ name: 'Bar', params: { date: new Date(0) } }] },
        },
      },
    ],
    type: 'stack',
    stale: false,
  };

  const config = {
    screens: {
      Foo: {
        screens: {
          Bar: {
            stringify: { date: (value: Date) => value.toISOString() },
            parse: { date: (value: string) => new Date(value) },
          },
        },
      },
    },
  };

  const value = serializer.stringify(state, config);

  expect(JSON.parse(value)).toEqual({
    key: 'stack-0',
    index: 0,
    routeNames: ['Foo'],
    routes: [
      {
        key: 'Foo-0',
        name: 'Foo',
        params: {
          state: {
            routes: [
              { name: 'Bar', params: { date: '1970-01-01T00:00:00.000Z' } },
            ],
          },
        },
      },
    ],
    type: 'stack',
    stale: false,
  });

  expect(serializer.parse(value, config)).toStrictEqual(state);
});

test('restores a nested state in params with custom stringify and parse', () => {
  const state: NavigationState = {
    key: 'stack-0',
    index: 0,
    routeNames: ['Foo'],
    routes: [
      {
        key: 'Foo-0',
        name: 'Foo',
        params: {
          state: { routes: [{ name: 'Bar', params: { name: 'Jane' } }] },
        },
      },
    ],
    type: 'stack',
    stale: false,
  };

  const config = {
    screens: {
      Foo: {
        stringify: { state: (value: object) => JSON.stringify(value) },
        parse: { state: (value: string) => JSON.parse(value) },
        screens: {
          Bar: {
            stringify: { name: (value: string) => value.toUpperCase() },
            parse: { name: (value: string) => value.toLowerCase() },
          },
        },
      },
    },
  };

  const value = serializer.stringify(state, config);

  expect(JSON.parse(value)).toEqual({
    key: 'stack-0',
    index: 0,
    routeNames: ['Foo'],
    routes: [
      {
        key: 'Foo-0',
        name: 'Foo',
        params: {
          state: '{"routes":[{"name":"Bar","params":{"name":"Jane"}}]}',
        },
      },
    ],
    type: 'stack',
    stale: false,
  });

  expect(serializer.parse(value, config)).toStrictEqual(state);
});

test('restores a nested state in params with custom parse but no stringify', () => {
  const config = {
    screens: {
      Foo: {
        parse: { state: (value: string) => JSON.parse(value) },
        screens: {
          Bar: {
            parse: { name: (value: string) => value.toUpperCase() },
          },
        },
      },
    },
  };

  expect(
    serializer.parse(
      JSON.stringify({
        routes: [
          {
            name: 'Foo',
            params: {
              state: '{"routes":[{"name":"Bar","params":{"name":"Jane"}}]}',
            },
          },
        ],
      }),
      config
    )
  ).toStrictEqual({
    routes: [
      {
        name: 'Foo',
        params: {
          state: { routes: [{ name: 'Bar', params: { name: 'Jane' } }] },
        },
      },
    ],
  });
});

test('restores params in route history entries with custom stringify and parse', () => {
  const state: NavigationState = {
    key: 'stack-0',
    index: 0,
    routeNames: ['Foo'],
    routes: [
      {
        key: 'Foo-0',
        name: 'Foo',
        params: { date: new Date(1) },
        history: [{ type: 'params', params: { date: new Date(0) } }],
      },
    ],
    type: 'stack',
    stale: false,
  };

  const config = {
    screens: {
      Foo: {
        stringify: { date: (value: Date) => value.toISOString() },
        parse: { date: (value: string) => new Date(value) },
      },
    },
  };

  const value = serializer.stringify(state, config);

  expect(JSON.parse(value)).toEqual({
    key: 'stack-0',
    index: 0,
    routeNames: ['Foo'],
    routes: [
      {
        key: 'Foo-0',
        name: 'Foo',
        params: { date: '1970-01-01T00:00:00.001Z' },
        history: [
          { type: 'params', params: { date: '1970-01-01T00:00:00.000Z' } },
        ],
      },
    ],
    type: 'stack',
    stale: false,
  });

  expect(serializer.parse(value, config)).toStrictEqual(state);
});

test('keeps other route history entries as is when restoring params with custom stringify and parse', () => {
  const state = {
    routes: [
      {
        name: 'Foo',
        history: [
          { type: 'params', params: { date: '1970-01-01T00:00:00.000Z' } },
          { type: 'params' },
          { type: 'custom', params: { date: '1970-01-01T00:00:00.000Z' } },
        ],
      },
    ],
  };

  const config = {
    screens: {
      Foo: {
        stringify: { date: (value: Date) => value.toISOString() },
        parse: { date: (value: string) => new Date(value) },
      },
    },
  };

  expect(serializer.parse(JSON.stringify(state), config)).toStrictEqual({
    routes: [
      {
        name: 'Foo',
        history: [
          { type: 'params', params: { date: new Date(0) } },
          { type: 'params' },
          { type: 'custom', params: { date: '1970-01-01T00:00:00.000Z' } },
        ],
      },
    ],
  });
});

test('restores params in navigator history entries with custom stringify and parse for the matching route', () => {
  const state: NavigationState = {
    key: 'stack-0',
    index: 1,
    routeNames: ['Foo', 'Bar'],
    routes: [
      { key: 'Foo-0', name: 'Foo', params: { date: new Date(1) } },
      { key: 'Bar-0', name: 'Bar', params: { date: 'today' } },
    ],
    history: [
      'Foo-0',
      { type: 'route', key: 'Foo-0', params: { date: new Date(0) } },
      { type: 'route', key: 'Bar-0', params: { date: 'today' } },
      { type: 'route', key: 'missing', params: { date: 'today' } },
    ],
    type: 'stack',
    stale: false,
  };

  const config = {
    screens: {
      Foo: {
        stringify: { date: (value: Date) => value.toISOString() },
        parse: { date: (value: string) => new Date(value) },
      },
      Bar: 'bar',
    },
  };

  const value = serializer.stringify(state, config);

  expect(JSON.parse(value)).toEqual({
    key: 'stack-0',
    index: 1,
    routeNames: ['Foo', 'Bar'],
    routes: [
      {
        key: 'Foo-0',
        name: 'Foo',
        params: { date: '1970-01-01T00:00:00.001Z' },
      },
      { key: 'Bar-0', name: 'Bar', params: { date: 'today' } },
    ],
    history: [
      'Foo-0',
      {
        type: 'route',
        key: 'Foo-0',
        params: { date: '1970-01-01T00:00:00.000Z' },
      },
      { type: 'route', key: 'Bar-0', params: { date: 'today' } },
      { type: 'route', key: 'missing', params: { date: 'today' } },
    ],
    type: 'stack',
    stale: false,
  });

  expect(serializer.parse(value, config)).toStrictEqual(state);
});

test('throws when the state has a non-serializable value', () => {
  const state: NavigationState = {
    key: 'stack-0',
    index: 0,
    routeNames: ['Foo'],
    routes: [
      {
        key: 'Foo-0',
        name: 'Foo',
        state: {
          routes: [
            { key: 'Bar-0', name: 'Bar', params: { callback: () => {} } },
          ],
        },
      },
    ],
    type: 'stack',
    stale: false,
  };

  expect(() => serializer.stringify(state, undefined)).toThrow(
    'The navigation state contains a value that cannot be serialized at Foo > Bar > params.callback (Function).'
  );
});

test('throws when a param without a custom stringify is not serializable', () => {
  const state: NavigationState = {
    key: 'stack-0',
    index: 0,
    routeNames: ['Foo'],
    routes: [
      {
        key: 'Foo-0',
        name: 'Foo',
        params: { date: new Date(0), other: new Date(0) },
      },
    ],
    type: 'stack',
    stale: false,
  };

  expect(() =>
    serializer.stringify(state, {
      screens: {
        Foo: {
          stringify: { date: (value: Date) => value.toISOString() },
        },
      },
    })
  ).toThrow(
    'The navigation state contains a value that cannot be serialized at Foo > params.other (Date).'
  );
});

test('throws when a custom stringify returns a non-string value', () => {
  const state: NavigationState = {
    key: 'stack-0',
    index: 0,
    routeNames: ['Foo'],
    routes: [{ key: 'Foo-0', name: 'Foo', params: { date: new Date(0) } }],
    type: 'stack',
    stale: false,
  };

  expect(() =>
    serializer.stringify(state, {
      // @ts-expect-error: stringifiers are typed to return strings, but JS users can return any value
      screens: { Foo: { stringify: { date: (value: Date) => value } } },
    })
  ).toThrow("The linking stringifier for 'date' must return a string.");
});

test('restores params with custom parse but no stringify', () => {
  const config = {
    screens: {
      Foo: {
        parse: { flag: (value: string) => value === 'true' },
      },
    },
  };

  expect(
    serializer.parse(
      JSON.stringify({ routes: [{ name: 'Foo', params: { flag: 'true' } }] }),
      config
    )
  ).toStrictEqual({
    routes: [{ name: 'Foo', params: { flag: true } }],
  });
});

test('keeps non-string params with custom parse but no stringify as is', () => {
  const state: NavigationState = {
    key: 'stack-0',
    index: 0,
    routeNames: ['Foo'],
    routes: [{ key: 'Foo-0', name: 'Foo', params: { id: 1 } }],
    type: 'stack',
    stale: false,
  };

  const config = {
    screens: {
      Foo: {
        parse: { id: (value: string) => Number(value) + 1 },
      },
    },
  };

  const value = serializer.stringify(state, config);

  expect(JSON.parse(value)).toEqual({
    key: 'stack-0',
    index: 0,
    routeNames: ['Foo'],
    routes: [{ key: 'Foo-0', name: 'Foo', params: { id: 1 } }],
    type: 'stack',
    stale: false,
  });

  expect(serializer.parse(value, config)).toStrictEqual(state);
});

test('keeps params with custom stringify but no parse as strings', () => {
  const state: NavigationState = {
    key: 'stack-0',
    index: 0,
    routeNames: ['Foo'],
    routes: [{ key: 'Foo-0', name: 'Foo', params: { date: new Date(0) } }],
    type: 'stack',
    stale: false,
  };

  const config = {
    screens: {
      Foo: {
        stringify: { date: (value: Date) => value.toISOString() },
      },
    },
  };

  const value = serializer.stringify(state, config);

  expect(JSON.parse(value)).toEqual({
    key: 'stack-0',
    index: 0,
    routeNames: ['Foo'],
    routes: [
      {
        key: 'Foo-0',
        name: 'Foo',
        params: { date: '1970-01-01T00:00:00.000Z' },
      },
    ],
    type: 'stack',
    stale: false,
  });

  expect(serializer.parse(value, config)).toStrictEqual({
    ...state,
    routes: [
      {
        key: 'Foo-0',
        name: 'Foo',
        params: { date: '1970-01-01T00:00:00.000Z' },
      },
    ],
  });
});

test('uses custom stringify and parse configured for different params', () => {
  const state: NavigationState = {
    key: 'stack-0',
    index: 0,
    routeNames: ['Foo'],
    routes: [
      {
        key: 'Foo-0',
        name: 'Foo',
        params: { date: new Date(0), flag: 'true' },
      },
    ],
    type: 'stack',
    stale: false,
  };

  const config = {
    screens: {
      Foo: {
        stringify: { date: (value: Date) => value.toISOString() },
        parse: { flag: (value: string) => value === 'true' },
      },
    },
  };

  const value = serializer.stringify(state, config);

  expect(JSON.parse(value)).toEqual({
    key: 'stack-0',
    index: 0,
    routeNames: ['Foo'],
    routes: [
      {
        key: 'Foo-0',
        name: 'Foo',
        params: { date: '1970-01-01T00:00:00.000Z', flag: 'true' },
      },
    ],
    type: 'stack',
    stale: false,
  });

  expect(serializer.parse(value, config)).toStrictEqual({
    ...state,
    routes: [
      {
        key: 'Foo-0',
        name: 'Foo',
        params: { date: '1970-01-01T00:00:00.000Z', flag: true },
      },
    ],
  });
});

test('restores params persisted before a custom stringify was added', () => {
  const state = {
    routes: [{ name: 'Foo', params: { date: 0 } }],
  };

  const config = {
    screens: {
      Foo: {
        stringify: { date: (value: Date) => value.toISOString() },
        parse: { date: (value: string) => new Date(value) },
      },
    },
  };

  expect(serializer.parse(JSON.stringify(state), config)).toStrictEqual(state);
});

test('throws the error from a parser that fails to parse a param', () => {
  const state = {
    routes: [{ name: 'Foo', params: { date: 'today' } }],
  };

  const config = {
    screens: {
      Foo: {
        stringify: { date: (value: Date) => value.toISOString() },
        parse: {
          date: (value: string) => {
            throw new Error(`Invalid date: ${value}`);
          },
        },
      },
    },
  };

  expect(() => serializer.parse(JSON.stringify(state), config)).toThrow(
    'Invalid date: today'
  );
});

test.each([
  'null',
  '[]',
  '{}',
  '{"routes":{}}',
  '{"routes":[null]}',
  '{"routes":[{"key":"Foo"}]}',
  '{"routes":[{"name":"Foo","state":{"routes":4}}]}',
  '{"routes":[{"name":"Foo","state":{"routes":[{"name":1}]}}]}',
  '{"routes":[{"name":"Foo","state":null}]}',
])('throws when the persisted state has an invalid shape: %s', (value) => {
  expect(() =>
    serializer.parse(value, {
      screens: {
        Foo: {
          stringify: { date: (value: Date) => value.toISOString() },
          parse: { date: (value: string) => new Date(value) },
        },
      },
    })
  ).toThrow('The persisted navigation state is invalid.');
});

test('parses params with Standard Schema', () => {
  const DateSchema = {
    '~standard': {
      version: 1 as const,
      vendor: 'test',
      validate: (value: unknown) => ({ value: new Date(String(value)) }),
    },
  };

  const config = {
    screens: {
      Foo: {
        stringify: { date: (value: Date) => value.toISOString() },
        parse: { date: DateSchema },
      },
    },
  };

  expect(
    serializer.parse(
      JSON.stringify({
        routes: [{ name: 'Foo', params: { date: '1970-01-01T00:00:00.000Z' } }],
      }),
      config
    )
  ).toStrictEqual({
    routes: [{ name: 'Foo', params: { date: new Date(0) } }],
  });
});

test('validates params with the Standard Schema when the parser is also a function', () => {
  const parser = Object.assign((_: string) => 'function', {
    '~standard': {
      version: 1 as const,
      vendor: 'test',
      validate: () => ({ value: 'schema' }),
    },
  });

  const config = {
    screens: {
      Foo: {
        stringify: { id: String },
        parse: { id: parser },
      },
    },
  };

  expect(
    serializer.parse(
      JSON.stringify({ routes: [{ name: 'Foo', params: { id: '1' } }] }),
      config
    )
  ).toStrictEqual({
    routes: [{ name: 'Foo', params: { id: 'schema' } }],
  });
});

test('throws when a Standard Schema reports issues', () => {
  const DateSchema = {
    '~standard': {
      version: 1 as const,
      vendor: 'test',
      validate: () => ({ issues: [{ message: 'Invalid date' }] }),
    },
  };

  const config = {
    screens: {
      Foo: {
        stringify: { date: (value: Date) => value.toISOString() },
        parse: { date: DateSchema },
      },
    },
  };

  expect(() =>
    serializer.parse(
      JSON.stringify({ routes: [{ name: 'Foo', params: { date: 'today' } }] }),
      config
    )
  ).toThrow("The persisted param 'date' did not pass the linking parser.");
});

test('throws when a Standard Schema validates asynchronously', () => {
  const DateSchema = {
    '~standard': {
      version: 1 as const,
      vendor: 'test',
      validate: async (value: unknown) => ({ value }),
    },
  };

  const config = {
    screens: {
      Foo: {
        stringify: { date: (value: Date) => value.toISOString() },
        parse: { date: DateSchema },
      },
    },
  };

  expect(() =>
    serializer.parse(
      JSON.stringify({ routes: [{ name: 'Foo', params: { date: 'today' } }] }),
      config
    )
  ).toThrow("The persisted param 'date' did not pass the linking parser.");
});

test("doesn't report params with custom stringify as non-serializable", () => {
  const state: NavigationState = {
    key: 'stack-0',
    index: 0,
    routeNames: ['Foo'],
    routes: [
      {
        key: 'Foo-0',
        name: 'Foo',
        params: { date: new Date(0), filter: { compare: () => 0 } },
      },
    ],
    type: 'stack',
    stale: false,
  };

  expect(
    serializer.check(state, {
      screens: {
        Foo: {
          stringify: {
            date: (value: Date) => value.toISOString(),
            filter: (value: object) => String(value),
          },
        },
      },
    })
  ).toEqual({ serializable: true });
});

test('reports a non-serializable param without a custom stringify', () => {
  const state: NavigationState = {
    key: 'stack-0',
    index: 0,
    routeNames: ['Foo'],
    routes: [
      {
        key: 'Foo-0',
        name: 'Foo',
        params: { date: new Date(0), callback: () => 42 },
      },
    ],
    type: 'stack',
    stale: false,
  };

  expect(
    serializer.check(state, {
      screens: {
        Foo: {
          stringify: { date: (value: Date) => value.toISOString() },
        },
      },
    })
  ).toEqual({
    serializable: false,
    location: ['routes', 0, 'params', 'callback'],
    reason: 'Function',
  });
});

test('reports a non-serializable param with custom parse but no stringify', () => {
  const state: NavigationState = {
    key: 'stack-0',
    index: 0,
    routeNames: ['Foo'],
    routes: [{ key: 'Foo-0', name: 'Foo', params: { date: new Date(0) } }],
    type: 'stack',
    stale: false,
  };

  expect(
    serializer.check(state, {
      screens: {
        Foo: {
          parse: { date: (value: string) => new Date(value) },
        },
      },
    })
  ).toEqual({
    serializable: false,
    location: ['routes', 0, 'params', 'date'],
    reason: 'Date',
  });
});
