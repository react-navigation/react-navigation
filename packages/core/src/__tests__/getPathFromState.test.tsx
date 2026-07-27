import { expect, test } from '@jest/globals';
import type { NavigationState, PartialState } from '@react-navigation/routers';

import { getPathFromState } from '../getPathFromState';
import { getStateFromPath } from '../getStateFromPath';

type State = PartialState<NavigationState>;

test('converts state to path string', () => {
  const state = {
    index: 0,
    routes: [
      {
        name: 'foo',
        state: {
          index: 1,
          routes: [
            { name: 'boo' },
            {
              name: 'bar',
              params: { fruit: 'apple' },
              state: {
                index: 0,
                routes: [
                  {
                    name: 'baz qux',
                    params: { author: 'jane', valid: true },
                  },
                ],
              },
            },
          ],
        },
      },
    ],
  };

  const path = '/foo/bar/baz%20qux?author=jane&valid=true';

  expect(getPathFromState<object>(state)).toBe(path);
  expect(
    getPathFromState<object>(getStateFromPath<object>(path) as State)
  ).toBe(path);
});

test('converts state to path string with config', () => {
  const path = '/few/bar/sweet/apple/baz/jane?id=x10&valid=true';
  const config = {
    screens: {
      Foo: {
        path: 'few',
        screens: {
          Bar: {
            path: 'bar/:type/:fruit',
            screens: {
              Baz: {
                path: 'baz/:author',
                parse: {
                  author: (author: string) =>
                    author.replace(/^\w/, (c) => c.toUpperCase()),
                  id: (id: string) => Number(id.replace(/^x/, '')),
                  valid: Boolean,
                },
                stringify: {
                  author: (author: string) => author.toLowerCase(),
                  id: (id: number) => `x${id}`,
                },
              },
            },
          },
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        state: {
          index: 1,
          routes: [
            { name: 'boo' },
            {
              name: 'Bar',
              params: { fruit: 'apple', type: 'sweet', avaliable: false },
              state: {
                index: 0,
                routes: [
                  {
                    name: 'Baz',
                    params: {
                      author: 'Jane',
                      id: 10,
                      valid: true,
                    },
                  },
                ],
              },
            },
          ],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(
    getPathFromState<object>(
      getStateFromPath<object>(path, config) as State,
      config
    )
  ).toBe(path);
});

test('converts stack state with preloaded routes to path from focused route', () => {
  const config = {
    screens: {
      Foo: 'foo',
      Bar: 'bar/:id',
      Baz: 'baz',
    },
  };

  const state = {
    type: 'stack',
    key: 'stack-test',
    index: 1,
    routeNames: ['Foo', 'Bar', 'Baz'],
    routes: [
      { key: 'Foo-test', name: 'Foo' },
      { key: 'Bar-test', name: 'Bar', params: { id: 42 } },
      { key: 'Baz-test', name: 'Baz' },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe('/bar/42');
});

test('ignores nested params in inactive routes', () => {
  const config = {
    screens: {
      Foo: {
        path: 'foo',
        screens: {
          Bar: 'bar',
        },
      },
      Baz: 'baz',
    },
  };

  const state = {
    type: 'tab',
    key: 'tab-test',
    index: 1,
    routeNames: ['Foo', 'Baz'],
    routes: [
      {
        key: 'Foo-test',
        name: 'Foo',
        params: { screen: 'Bar' },
      },
      { key: 'Baz-test', name: 'Baz' },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe('/baz');
});

test('prepends trailing slash to path', () => {
  expect(
    getPathFromState<object>({
      index: 0,
      routes: [
        {
          name: 'foo',
          state: {
            index: 0,
            routes: [{ name: 'bar' }],
          },
        },
      ],
    })
  ).toBe('/foo/bar');

  expect(
    getPathFromState<object>({
      index: 0,
      routes: [
        {
          name: 'foo',
          state: {
            index: 0,
            routes: [{ name: 'bar', path: 'foo/bar' }],
          },
        },
      ],
    })
  ).toBe('/foo/bar');
});

test('handles route without param', () => {
  const path = '/foo/bar';
  const state = {
    index: 0,
    routes: [
      {
        name: 'foo',
        state: {
          index: 0,
          routes: [{ name: 'bar' }],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state)).toBe(path);
  expect(
    getPathFromState<object>(getStateFromPath<object>(path) as State)
  ).toBe(path);
});

test("doesn't add query param for empty params", () => {
  const path = '/foo';
  const state = {
    index: 0,
    routes: [
      {
        name: 'foo',
        params: {},
      },
    ],
  };

  expect(getPathFromState<object>(state)).toBe(path);
  expect(
    getPathFromState<object>(getStateFromPath<object>(path) as State)
  ).toBe(path);
});

test('handles state with config with nested screens', () => {
  const path =
    '/foo/foe/bar/sweet/apple/baz/jane?answer=42&count=10&valid=true';
  const config = {
    screens: {
      Foo: {
        path: 'foo',
        screens: {
          Foe: {
            path: 'foe',
            screens: {
              Bar: {
                path: 'bar/:type/:fruit',
                screens: {
                  Baz: {
                    path: 'baz/:author',
                    parse: {
                      author: (author: string) =>
                        author.replace(/^\w/, (c) => c.toUpperCase()),
                      count: Number,
                      valid: Boolean,
                    },
                    stringify: {
                      author: (author: string) => author.toLowerCase(),
                      id: (id: number) => `x${id}`,
                      unknown: (_: unknown) => 'x',
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        state: {
          index: 0,
          routes: [
            {
              name: 'Foe',
              state: {
                index: 0,
                routes: [
                  {
                    name: 'Bar',
                    params: { fruit: 'apple', type: 'sweet' },
                    state: {
                      index: 0,
                      routes: [
                        {
                          name: 'Baz',
                          params: {
                            answer: '42',
                            author: 'Jane',
                            count: '10',
                            valid: true,
                          },
                        },
                      ],
                    },
                  },
                ],
              },
            },
          ],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(
    getPathFromState<object>(
      getStateFromPath<object>(path, config) as State,
      config
    )
  ).toBe(path);
});

test('handles state with config with nested screens and exact', () => {
  const path = '/foe/bar/sweet/apple/baz/jane?answer=42&count=10&valid=true';
  const config = {
    screens: {
      Foo: {
        path: 'foo',
        screens: {
          Foe: {
            path: 'foe',
            exact: true,
            screens: {
              Bar: {
                path: 'bar/:type/:fruit',
                screens: {
                  Baz: {
                    path: 'baz/:author',
                    parse: {
                      author: (author: string) =>
                        author.replace(/^\w/, (c) => c.toUpperCase()),
                      count: Number,
                      valid: Boolean,
                    },
                    stringify: {
                      author: (author: string) => author.toLowerCase(),
                      id: (id: number) => `x${id}`,
                      unknown: (_: unknown) => 'x',
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        state: {
          index: 0,
          routes: [
            {
              name: 'Foe',
              state: {
                index: 0,
                routes: [
                  {
                    name: 'Bar',
                    params: { fruit: 'apple', type: 'sweet' },
                    state: {
                      index: 0,
                      routes: [
                        {
                          name: 'Baz',
                          params: {
                            answer: '42',
                            author: 'Jane',
                            count: '10',
                            valid: true,
                          },
                        },
                      ],
                    },
                  },
                ],
              },
            },
          ],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(
    getPathFromState<object>(
      getStateFromPath<object>(path, config) as State,
      config
    )
  ).toBe(path);
});

test('handles state with config with nested screens and unused configs', () => {
  const path = '/foo/foe/baz/jane?answer=42&count=10&valid=true';
  const config = {
    screens: {
      Foo: {
        path: 'foo',
        screens: {
          Foe: {
            path: 'foe',
            screens: {
              Baz: {
                path: 'baz/:author',
                parse: {
                  author: (author: string) =>
                    author.replace(/^\w/, (c) => c.toUpperCase()),
                  count: Number,
                  valid: Boolean,
                },
                stringify: {
                  author: (author: string) =>
                    author.replace(/^\w/, (c) => c.toLowerCase()),
                  unknown: (_: unknown) => 'x',
                },
              },
            },
          },
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        state: {
          index: 0,
          routes: [
            {
              name: 'Foe',
              state: {
                index: 0,
                routes: [
                  {
                    name: 'Baz',
                    params: {
                      answer: '42',
                      author: 'Jane',
                      count: 10,
                      valid: true,
                    },
                  },
                ],
              },
            },
          ],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(
    getPathFromState<object>(
      getStateFromPath<object>(path, config) as State,
      config
    )
  ).toBe(path);
});

test('handles state with config with nested screens and unused configs with exact', () => {
  const path = '/foe/baz/jane?answer=42&count=10&valid=true';
  const config = {
    screens: {
      Foo: {
        path: 'foo',
        screens: {
          Foe: {
            path: 'foe',
            exact: true,
            screens: {
              Baz: {
                path: 'baz/:author',
                parse: {
                  author: (author: string) =>
                    author.replace(/^\w/, (c) => c.toUpperCase()),
                  count: Number,
                  valid: Boolean,
                },
                stringify: {
                  author: (author: string) =>
                    author.replace(/^\w/, (c) => c.toLowerCase()),
                  unknown: (_: unknown) => 'x',
                },
              },
            },
          },
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        state: {
          index: 0,
          routes: [
            {
              name: 'Foe',
              state: {
                index: 0,
                routes: [
                  {
                    name: 'Baz',
                    params: {
                      answer: '42',
                      author: 'Jane',
                      count: 10,
                      valid: true,
                    },
                  },
                ],
              },
            },
          ],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(
    getPathFromState<object>(
      getStateFromPath<object>(path, config) as State,
      config
    )
  ).toBe(path);
});

test('handles nested object with stringify in it', () => {
  const path = '/bar/sweet/apple/foo/bis/jane?answer=42&count=10&valid=true';
  const config = {
    screens: {
      Bar: {
        path: 'bar/:type/:fruit',
        screens: {
          Foo: {
            path: 'foo',
            screens: {
              Foe: {
                path: 'foe',
              },
              Baz: {
                screens: {
                  Bos: 'bos',
                  Bis: {
                    path: 'bis/:author',
                    stringify: {
                      author: (author: string) =>
                        author.replace(/^\w/, (c) => c.toLowerCase()),
                    },
                    parse: {
                      author: (author: string) =>
                        author.replace(/^\w/, (c) => c.toUpperCase()),
                      count: Number,
                      valid: Boolean,
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Bar',
        params: { fruit: 'apple', type: 'sweet' },
        state: {
          index: 0,
          routes: [
            {
              name: 'Foo',
              state: {
                index: 0,
                routes: [
                  {
                    name: 'Baz',
                    state: {
                      index: 0,
                      routes: [
                        {
                          name: 'Bis',
                          params: {
                            answer: '42',
                            author: 'Jane',
                            count: 10,
                            valid: true,
                          },
                        },
                      ],
                    },
                  },
                ],
              },
            },
          ],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(
    getPathFromState<object>(
      getStateFromPath<object>(path, config) as State,
      config
    )
  ).toBe(path);
});

test('handles nested object with stringify in it with exact', () => {
  const path = '/bis/jane?answer=42&count=10&valid=true';
  const config = {
    screens: {
      Bar: {
        path: 'bar/:type/:fruit',
        screens: {
          Foo: {
            path: 'foo',
            screens: {
              Foe: {
                path: 'foe',
              },
              Baz: {
                path: 'baz',
                screens: {
                  Bos: 'bos',
                  Bis: {
                    path: 'bis/:author',
                    exact: true,
                    stringify: {
                      author: (author: string) =>
                        author.replace(/^\w/, (c) => c.toLowerCase()),
                    },
                    parse: {
                      author: (author: string) =>
                        author.replace(/^\w/, (c) => c.toUpperCase()),
                      count: Number,
                      valid: Boolean,
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Bar',
        params: { fruit: 'apple', type: 'sweet' },
        state: {
          index: 0,
          routes: [
            {
              name: 'Foo',
              state: {
                index: 0,
                routes: [
                  {
                    name: 'Baz',
                    state: {
                      index: 0,
                      routes: [
                        {
                          name: 'Bis',
                          params: {
                            answer: '42',
                            author: 'Jane',
                            count: 10,
                            valid: true,
                          },
                        },
                      ],
                    },
                  },
                ],
              },
            },
          ],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(
    getPathFromState<object>(
      getStateFromPath<object>(path, config) as State,
      config
    )
  ).toBe(path);
});

test('handles nested object for second route depth', () => {
  const path = '/foo/bar/baz';
  const config = {
    screens: {
      Foo: {
        path: 'foo',
        screens: {
          Foe: 'foe',
          Bar: {
            path: 'bar',
            screens: {
              Baz: 'baz',
            },
          },
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        state: {
          index: 0,
          routes: [
            {
              name: 'Bar',
              state: {
                index: 0,
                routes: [{ name: 'Baz' }],
              },
            },
          ],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(
    getPathFromState<object>(
      getStateFromPath<object>(path, config) as State,
      config
    )
  ).toBe(path);
});

test('handles nested object for second route depth with exact', () => {
  const path = '/baz';
  const config = {
    screens: {
      Foo: {
        path: 'foo',
        screens: {
          Foe: 'foe',
          Bar: {
            path: 'bar',
            screens: {
              Baz: {
                path: 'baz',
                exact: true,
              },
            },
          },
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        state: {
          index: 0,
          routes: [
            {
              name: 'Bar',
              state: {
                index: 0,
                routes: [{ name: 'Baz' }],
              },
            },
          ],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(
    getPathFromState<object>(
      getStateFromPath<object>(path, config) as State,
      config
    )
  ).toBe(path);
});

test('handles nested object for second route depth and path and stringify in roots', () => {
  const path = '/foo/dathomir/bar/42/baz';
  const config = {
    screens: {
      Foo: {
        path: 'foo/:planet',
        stringify: {
          id: (id: number) => `planet=${id}`,
        },
        screens: {
          Foe: 'foe',
          Bar: {
            path: 'bar/:id',
            parse: {
              id: Number,
            },
            screens: {
              Baz: 'baz',
            },
          },
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        params: { planet: 'dathomir' },
        state: {
          index: 0,
          routes: [
            {
              name: 'Bar',
              params: { id: 42 },
              state: {
                index: 0,
                routes: [{ name: 'Baz' }],
              },
            },
          ],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(
    getPathFromState<object>(
      getStateFromPath<object>(path, config) as State,
      config
    )
  ).toBe(path);
});

test('handles nested object for second route depth and path and stringify in roots with exact', () => {
  const path = '/baz';
  const config = {
    screens: {
      Foo: {
        path: 'foo/:id',
        stringify: {
          id: (id: number) => `id=${id}`,
        },
        screens: {
          Foe: 'foe',
          Bar: {
            path: 'bar/:id',
            stringify: {
              id: (id: number) => `id=${id}`,
            },
            parse: {
              id: Number,
            },
            screens: {
              Baz: {
                path: 'baz',
                exact: true,
              },
            },
          },
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        state: {
          index: 0,
          routes: [
            {
              name: 'Bar',
              state: {
                index: 0,
                routes: [{ name: 'Baz' }],
              },
            },
          ],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(
    getPathFromState<object>(
      getStateFromPath<object>(path, config) as State,
      config
    )
  ).toBe(path);
});

test('ignores empty string paths', () => {
  const path = '/bar';
  const config = {
    screens: {
      Foo: {
        path: '',
        screens: {
          Foe: 'foe',
        },
      },
      Bar: 'bar',
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        state: {
          index: 0,
          routes: [{ name: 'Bar' }],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(
    getPathFromState<object>(
      getStateFromPath<object>(path, config) as State,
      config
    )
  ).toBe(path);
});

test('keeps query params if path is empty', () => {
  const path = '/?foo=42';
  const config = {
    screens: {
      Foo: {
        screens: {
          Foe: 'foe',
          Bar: {
            screens: {
              Qux: {
                path: '',
                parse: { foo: Number },
              },
              Baz: 'baz',
            },
          },
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        state: {
          index: 0,
          routes: [
            {
              name: 'Bar',
              state: {
                index: 0,
                routes: [{ name: 'Qux', params: { foo: 42 } }],
              },
            },
          ],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(
    getPathFromState<object>(
      getStateFromPath<object>(path, config) as State,
      config
    )
  ).toEqual(path);
});

test('does not use Object.prototype properties as parsing functions', () => {
  const path = '/?toString=42';
  const config = {
    screens: {
      Foo: {
        screens: {
          Foe: 'foe',
          Bar: {
            screens: {
              Qux: {
                path: '',
                parse: {},
              },
              Baz: 'baz',
            },
          },
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        state: {
          index: 0,
          routes: [
            {
              name: 'Bar',
              state: {
                index: 0,
                routes: [{ name: 'Qux', params: { toString: 42 } }],
              },
            },
          ],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(
    getPathFromState<object>(
      getStateFromPath<object>(path, config) as State,
      config
    )
  ).toEqual(path);
});

test('cuts nested configs too', () => {
  const path = '/foo/baz';
  const config = {
    screens: {
      Foo: {
        path: 'foo',
        screens: {
          Bar: {
            path: '',
            screens: {
              Baz: {
                path: 'baz',
              },
            },
          },
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        state: {
          index: 0,
          routes: [
            {
              name: 'Bar',
              state: {
                index: 0,
                routes: [{ name: 'Baz' }],
              },
            },
          ],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(
    getPathFromState<object>(
      getStateFromPath<object>(path, config) as State,
      config
    )
  ).toBe(path);
});

test('cuts nested configs too with exact', () => {
  const path = '/baz';
  const config = {
    screens: {
      Foo: {
        path: 'foo',
        screens: {
          Bar: {
            path: '',
            exact: true,
            screens: {
              Baz: {
                path: 'baz',
              },
            },
          },
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        state: {
          index: 0,
          routes: [
            {
              name: 'Bar',
              state: {
                index: 0,
                routes: [{ name: 'Baz' }],
              },
            },
          ],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(
    getPathFromState<object>(
      getStateFromPath<object>(path, config) as State,
      config
    )
  ).toBe(path);
});

test('handles empty path at the end', () => {
  const path = '/foo/bar';
  const config = {
    screens: {
      Foo: {
        path: 'foo',
        screens: {
          Bar: 'bar',
        },
      },
      Baz: { path: '' },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        state: {
          index: 0,
          routes: [
            {
              name: 'Bar',
              state: {
                index: 0,
                routes: [{ name: 'Baz' }],
              },
            },
          ],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(
    getPathFromState<object>(
      getStateFromPath<object>(path, config) as State,
      config
    )
  ).toBe(path);
});

test('returns "/" for empty path', () => {
  const path = '/';

  const config = {
    screens: {
      Foo: {
        path: '',
        screens: {
          Bar: '',
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        state: {
          index: 0,
          routes: [
            {
              name: 'Bar',
            },
          ],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(
    getPathFromState<object>(
      getStateFromPath<object>(path, config) as State,
      config
    )
  ).toBe(path);
});

test('parses no path specified', () => {
  const path = '/bar';
  const config = {
    screens: {
      Foo: {
        screens: {
          Foe: {},
          Bar: 'bar',
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        state: {
          index: 0,
          routes: [{ name: 'Bar' }],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(
    getPathFromState<object>(
      getStateFromPath<object>(path, config) as State,
      config
    )
  ).toBe(path);
});

test('strips undefined query params', () => {
  const path = '/bar/sweet/apple/foo/bis/jane?count=10&valid=true';
  const config = {
    screens: {
      Bar: {
        path: 'bar/:type/:fruit',
        screens: {
          Foo: {
            path: 'foo',
            screens: {
              Foe: {
                path: 'foe',
              },
              Baz: {
                screens: {
                  Bos: 'bos',
                  Bis: {
                    path: 'bis/:author',
                    stringify: {
                      author: (author: string) =>
                        author.replace(/^\w/, (c) => c.toLowerCase()),
                    },
                    parse: {
                      author: (author: string) =>
                        author.replace(/^\w/, (c) => c.toUpperCase()),
                      count: Number,
                      valid: Boolean,
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Bar',
        params: { fruit: 'apple', type: 'sweet' },
        state: {
          index: 0,
          routes: [
            {
              name: 'Foo',
              state: {
                index: 0,
                routes: [
                  {
                    name: 'Baz',
                    state: {
                      index: 0,
                      routes: [
                        {
                          name: 'Bis',
                          params: {
                            author: 'Jane',
                            count: 10,
                            valid: true,
                          },
                        },
                      ],
                    },
                  },
                ],
              },
            },
          ],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(
    getPathFromState<object>(
      getStateFromPath<object>(path, config) as State,
      config
    )
  ).toBe(path);
});

test('strips undefined query params with exact', () => {
  const path = '/bis/jane?count=10&valid=true';
  const config = {
    screens: {
      Bar: {
        path: 'bar/:type/:fruit',
        screens: {
          Foo: {
            path: 'foo',
            screens: {
              Foe: {
                path: 'foe',
              },
              Baz: {
                screens: {
                  Bos: 'bos',
                  Bis: {
                    path: 'bis/:author',
                    exact: true,
                    stringify: {
                      author: (author: string) =>
                        author.replace(/^\w/, (c) => c.toLowerCase()),
                    },
                    parse: {
                      author: (author: string) =>
                        author.replace(/^\w/, (c) => c.toUpperCase()),
                      count: Number,
                      valid: Boolean,
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Bar',
        params: { fruit: 'apple', type: 'sweet' },
        state: {
          index: 0,
          routes: [
            {
              name: 'Foo',
              state: {
                index: 0,
                routes: [
                  {
                    name: 'Baz',
                    state: {
                      index: 0,
                      routes: [
                        {
                          name: 'Bis',
                          params: {
                            author: 'Jane',
                            count: 10,
                            valid: true,
                          },
                        },
                      ],
                    },
                  },
                ],
              },
            },
          ],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(
    getPathFromState<object>(
      getStateFromPath<object>(path, config) as State,
      config
    )
  ).toBe(path);
});

test('handles stripping all query params', () => {
  const path = '/bar/sweet/apple/foo/bis/jane';
  const config = {
    screens: {
      Bar: {
        path: 'bar/:type/:fruit',
        screens: {
          Foo: {
            path: 'foo',
            screens: {
              Foe: {
                path: 'foe',
              },
              Baz: {
                screens: {
                  Bos: 'bos',
                  Bis: {
                    path: 'bis/:author',
                    stringify: {
                      author: (author: string) =>
                        author.replace(/^\w/, (c) => c.toLowerCase()),
                    },
                    parse: {
                      author: (author: string) =>
                        author.replace(/^\w/, (c) => c.toUpperCase()),
                      count: Number,
                      valid: Boolean,
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Bar',
        params: { fruit: 'apple', type: 'sweet' },
        state: {
          index: 0,
          routes: [
            {
              name: 'Foo',
              state: {
                index: 0,
                routes: [
                  {
                    name: 'Baz',
                    state: {
                      index: 0,
                      routes: [
                        {
                          name: 'Bis',
                          params: {
                            author: 'Jane',
                          },
                        },
                      ],
                    },
                  },
                ],
              },
            },
          ],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(
    getPathFromState<object>(
      getStateFromPath<object>(path, config) as State,
      config
    )
  ).toBe(path);
});

test('handles stripping all query params with exact', () => {
  const path = '/bis/jane';
  const config = {
    screens: {
      Bar: {
        path: 'bar/:type/:fruit',
        screens: {
          Foo: {
            path: 'foo',
            screens: {
              Foe: {
                path: 'foe',
              },
              Baz: {
                path: 'baz',
                screens: {
                  Bos: 'bos',
                  Bis: {
                    path: 'bis/:author',
                    exact: true,
                    stringify: {
                      author: (author: string) =>
                        author.replace(/^\w/, (c) => c.toLowerCase()),
                    },
                    parse: {
                      author: (author: string) =>
                        author.replace(/^\w/, (c) => c.toUpperCase()),
                      count: Number,
                      valid: Boolean,
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Bar',
        params: { fruit: 'apple', type: 'sweet' },
        state: {
          index: 0,
          routes: [
            {
              name: 'Foo',
              state: {
                index: 0,
                routes: [
                  {
                    name: 'Baz',
                    state: {
                      index: 0,
                      routes: [
                        {
                          name: 'Bis',
                          params: {
                            author: 'Jane',
                          },
                        },
                      ],
                    },
                  },
                ],
              },
            },
          ],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(
    getPathFromState<object>(
      getStateFromPath<object>(path, config) as State,
      config
    )
  ).toBe(path);
});

test('replaces undefined query params', () => {
  const path = '/bar/undefined/apple';
  const config = {
    screens: {
      Bar: 'bar/:type/:fruit',
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Bar',
        params: { fruit: 'apple' },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(
    getPathFromState<object>(
      getStateFromPath<object>(path, config) as State,
      config
    )
  ).toBe(path);
});

test("doesn't add undefined to path for optional params", () => {
  const path = '/foo/bar';
  const config = {
    screens: {
      Foo: '/foo/bar/:id?',
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        params: { id: undefined },
        path: '/foo/bar',
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(
    getPathFromState<object>(
      getStateFromPath<object>(path, config) as State,
      config
    )
  ).toBe(path);
});

test('matches wildcard patterns at root', () => {
  const path = '/test/bar/42/whatever';
  const config = {
    screens: {
      404: '*',
      Foo: {
        screens: {
          Bar: {
            path: '/bar/:id/',
          },
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [{ name: '404' }],
  };

  expect(getPathFromState<object>(state, config)).toBe('/404');
  expect(
    getPathFromState<object>(
      getStateFromPath<object>(path, config) as State,
      config
    )
  ).toBe('/404');
});

test('matches wildcard patterns at nested level', () => {
  const path = '/bar/42/whatever/baz/initt';
  const config = {
    screens: {
      Foo: {
        screens: {
          Bar: {
            path: '/bar/:id/',
            screens: {
              404: '*',
            },
          },
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        state: {
          index: 0,
          routes: [
            {
              name: 'Bar',
              params: { id: '42' },
              state: {
                index: 0,
                routes: [{ name: '404' }],
              },
            },
          ],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe('/bar/42/404');
  expect(
    getPathFromState<object>(
      getStateFromPath<object>(path, config) as State,
      config
    )
  ).toBe('/bar/42/404');
});

test('matches wildcard patterns at nested level with exact', () => {
  const path = '/whatever';
  const config = {
    screens: {
      Foo: {
        screens: {
          Bar: {
            path: '/bar/:id/',
            screens: {
              404: {
                path: '*',
                exact: true,
              },
            },
          },
          Baz: {},
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        state: {
          index: 0,
          routes: [
            {
              name: 'Bar',
              state: {
                index: 0,
                routes: [{ name: '404' }],
              },
            },
          ],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe('/404');
  expect(
    getPathFromState<object>(
      getStateFromPath<object>(path, config) as State,
      config
    )
  ).toBe('/404');
});

test('tries to match wildcard patterns at the end', () => {
  const path = '/bar/42/test';
  const config = {
    screens: {
      Foo: {
        screens: {
          Bar: {
            path: '/bar/:id/',
            screens: {
              404: '*',
              Test: 'test',
            },
          },
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        state: {
          index: 0,
          routes: [
            {
              name: 'Bar',
              params: { id: '42' },
              state: {
                index: 0,
                routes: [{ name: 'Test' }],
              },
            },
          ],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(
    getPathFromState<object>(
      getStateFromPath<object>(path, config) as State,
      config
    )
  ).toBe(path);
});

test('uses nearest parent wildcard match for unmatched paths', () => {
  const path = '/bar/42/baz/test';
  const config = {
    screens: {
      Foo: {
        screens: {
          Bar: {
            path: '/bar/:id/',
            screens: {
              Baz: 'baz',
            },
          },
          404: '*',
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        state: {
          index: 0,
          routes: [{ name: '404' }],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe('/404');
  expect(
    getPathFromState<object>(
      getStateFromPath<object>(path, config) as State,
      config
    )
  ).toBe('/404');
});

test('handles path at top level', () => {
  const path = 'foo/fruits/apple';
  const config = {
    path: 'foo',
    screens: {
      Foo: {
        screens: {
          Fruits: 'fruits/:fruit',
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        state: {
          index: 0,
          routes: [
            {
              name: 'Fruits',
              params: { fruit: 'apple' },
            },
          ],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe(`/${path}`);
  expect(
    getPathFromState<object>(getStateFromPath<object>(path, config)!, config)
  ).toBe(`/${path}`);
});

test('ignores regexp patterns when provided', () => {
  const config = {
    screens: {
      Foo: {
        path: 'foo/:id(\\d+)',
        parse: {
          id: Number,
        },
      },
      Bar: {
        path: 'foo/:id([a-z]+)',
      },
      Baz: {
        path: 'foo/:id(\\d+)/:name([a-z]+)',
      },
      Qux: {
        path: 'foo/:id(@[a-z]+)',
        stringify: {
          id: (id: string) => `@${id}`,
        },
      },
    },
  };

  expect(
    getPathFromState<object>(
      {
        index: 0,
        routes: [
          {
            name: 'Foo',
            params: { id: 42 },
          },
        ],
      },
      config
    )
  ).toBe('/foo/42');

  expect(
    getPathFromState<object>(
      {
        index: 0,
        routes: [
          {
            name: 'Bar',
            params: { id: 'bar' },
          },
        ],
      },
      config
    )
  ).toBe('/foo/bar');

  expect(
    getPathFromState<object>(
      {
        index: 0,
        routes: [
          {
            name: 'Baz',
            params: { id: 42, name: 'bar' },
          },
        ],
      },
      config
    )
  ).toBe('/foo/42/bar');

  expect(
    getPathFromState<object>(
      {
        index: 0,
        routes: [
          {
            name: 'Qux',
            params: { id: 'bar' },
          },
        ],
      },
      config
    )
  ).toBe('/foo/@bar');
});

test('correctly handles regex pattern with slash', () => {
  const config = {
    screens: {
      Foo: {
        path: 'foo/:id([a-z]+\\/)',
      },
    },
  };

  expect(
    getPathFromState<object>(
      {
        index: 0,
        routes: [
          {
            name: 'Foo',
            params: { id: 'bar' },
          },
        ],
      },
      config
    )
  ).toBe('/foo/bar');
});

test('does not use params.screen if no config is specified', () => {
  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        params: { screen: 'Bar' },
      },
    ],
  };

  expect(getPathFromState<object>(state)).toBe('/Foo?screen=Bar');
});

test('uses params.screen for path when config does not contain screen', () => {
  const config = {
    screens: {
      Foo: {
        path: 'foo',
        screens: {
          Baz: 'baz',
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        params: { screen: 'Bar' },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe('/foo?screen=Bar');
});

test('uses params.screen for path when config contains screen', () => {
  const config = {
    screens: {
      Foo: {
        path: 'foo',
        screens: {
          Bar: 'bar',
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        params: { screen: 'Bar' },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe('/foo/bar');
});

test('uses path params and creates path from params.screen using config', () => {
  const config = {
    screens: {
      Foo: {
        path: 'foo/:type',
        screens: {
          Bar: 'bar',
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        params: { type: 'sweet', screen: 'Bar' },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe('/foo/sweet/bar');
});

test('creates path from params.screen and adds params.params in pattern', () => {
  const config = {
    screens: {
      Foo: {
        path: 'foo/:type',
        screens: {
          Bar: 'bar/:fruit',
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        params: {
          type: 'sweet',
          screen: 'Bar',
          params: { fruit: 'apple', answer: '42' },
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe(
    '/foo/sweet/bar/apple?answer=42'
  );
});

test('does not use params.state if no config is specified', () => {
  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        params: {
          state: { index: 0, routes: [{ name: 'Bar' }] },
        },
      },
    ],
  };

  expect(getPathFromState<object>(state)).toBe(
    '/Foo?state=%5Bobject%20Object%5D'
  );
});

test('uses params.state for path when config is specified', () => {
  const config = {
    screens: {
      Foo: {
        path: 'foo/:type',
        screens: {
          Bar: 'bar/:fruit',
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        params: {
          type: 'sweet',
          state: {
            index: 0,
            routes: [
              {
                name: 'Bar',
                params: { fruit: 'apple' },
              },
            ],
          },
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe('/foo/sweet/bar/apple');
});

test('prioritizes route.state over params.screen', () => {
  const config = {
    screens: {
      Foo: {
        path: 'foo',
        screens: {
          Bar: 'bar',
          Baz: 'baz',
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        params: { screen: 'Bar' },
        state: { index: 0, routes: [{ name: 'Baz' }] },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe('/foo/baz');
});

test('prioritizes route.state over params.state', () => {
  const config = {
    screens: {
      Foo: {
        path: 'foo',
        screens: {
          Bar: 'bar',
          Baz: 'baz',
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        params: { state: { index: 0, routes: [{ name: 'Bar' }] } },
        state: { index: 0, routes: [{ name: 'Baz' }] },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe('/foo/baz');
});

test('throws when a screen sets exact without a path', () => {
  const state = {
    index: 0,
    routes: [{ name: 'Foo' }],
  };

  const config = {
    screens: {
      Foo: {
        exact: true,
      },
    },
  };

  expect(() => getPathFromState<object>(state, config)).toThrow(
    "A 'path' needs to be specified when specifying 'exact: true'."
  );
});

test('encodes the root path', () => {
  const state = {
    index: 0,
    routes: [{ name: 'Foo' }],
  };

  expect(
    getPathFromState<object>(state, {
      path: 'my app/100%',
      screens: {
        Foo: 'foo',
      },
    })
  ).toBe('/my%20app/100%25/foo');
});

test('throws for a param without a name', () => {
  const state = {
    index: 0,
    routes: [{ name: 'Foo' }],
  };

  const config = {
    screens: {
      Foo: 'base/:(a/b)/end',
    },
  };

  expect(() => getPathFromState<object>(state, config)).toThrow(
    "Encountered ':' without a param name in path: base/:(a/b)/end"
  );
});

test('serializes array and null query params', () => {
  const config = {
    screens: {
      Foo: 'foo',
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        params: { tags: ['a', 'b'], values: [1, true], flag: null },
      },
    ],
  };

  const path = '/foo?tags=a&tags=b&values=1&values=true&flag';

  expect(getPathFromState<object>(state, config)).toBe(path);

  expect(getStateFromPath<object>(path, config)).toEqual({
    index: 0,
    routes: [
      {
        name: 'Foo',
        params: {
          tags: ['a', 'b'],
          values: ['1', 'true'],
          flag: null,
        },
        path,
      },
    ],
  });
});

test('serializes array and null query params without config', () => {
  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        params: { tags: ['a', 'b'], flag: null },
      },
    ],
  };

  const path = '/Foo?tags=a&tags=b&flag';

  expect(getPathFromState<object>(state)).toBe(path);

  expect(getStateFromPath<object>(path)).toEqual({
    index: 0,
    routes: [
      {
        name: 'Foo',
        params: { tags: ['a', 'b'], flag: null },
        path,
      },
    ],
  });
});

test.each([{ value: 'a' }, { value: ['a', 'b'] }])(
  'preserves __proto__ query parameters with value $value',
  ({ value }) => {
    const state = {
      index: 0,
      routes: [{ name: 'foo', params: { ['__proto__']: value } }],
    };
    const path = Array.isArray(value)
      ? '/foo?__proto__=a&__proto__=b'
      : '/foo?__proto__=a';

    expect(getPathFromState(state)).toBe(path);
    expect(getPathFromState(state, { screens: { foo: 'foo' } })).toBe(path);
  }
);

test('uses stringify and parse for array and null query params', () => {
  type ParamList = {
    Foo: {
      tags: string[];
      flag: null;
    };
  };

  const config = {
    screens: {
      Foo: {
        path: 'foo',
        stringify: {
          tags: (tags: string[]) => tags.join(','),
          flag: () => 'none',
        },
        parse: {
          tags: (tags: string) => tags.split(','),
          flag: () => null,
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        params: { tags: ['a', 'b'], flag: null },
      },
    ],
  };

  const path = '/foo?tags=a%2Cb&flag=none';

  expect(getPathFromState<ParamList>(state, config)).toBe(path);

  expect(getStateFromPath<ParamList>(path, config)).toEqual({
    index: 0,
    routes: [
      {
        name: 'Foo',
        params: { tags: ['a', 'b'], flag: null },
        path,
      },
    ],
  });
});

test('handles same param name at different nesting levels', () => {
  const config = {
    screens: {
      User: {
        path: 'user/:id',
        screens: {
          Post: 'post/:id',
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'User',
        params: { id: '1' },
        state: {
          index: 0,
          routes: [
            {
              name: 'Post',
              params: { id: '2' },
            },
          ],
        },
      },
    ],
  };

  const path = '/user/1/post/2';

  expect(getPathFromState<object>(state, config)).toBe(path);

  expect(getStateFromPath<object>(path, config)).toEqual({
    index: 0,
    routes: [
      {
        name: 'User',
        params: { id: '1' },
        state: {
          index: 0,
          routes: [
            {
              name: 'Post',
              params: { id: '2' },
              path,
            },
          ],
        },
      },
    ],
  });
});

test('handles same param name with exact nested path', () => {
  const config = {
    screens: {
      User: {
        path: 'user/:id',
        screens: {
          Post: {
            path: 'post/:id',
            exact: true,
          },
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'User',
        params: { id: '1' },
        state: {
          index: 0,
          routes: [
            {
              name: 'Post',
              params: { id: '2' },
            },
          ],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe('/post/2');
});

test("doesn't use child param for missing same-named ancestor param", () => {
  const config = {
    screens: {
      User: {
        path: 'user/:id',
        screens: {
          Post: 'post/:id',
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'User',
        state: {
          index: 0,
          routes: [
            {
              name: 'Post',
              params: { id: '2' },
            },
          ],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe(
    '/user/undefined/post/2'
  );
});

test("doesn't add undefined for optional same-named child param", () => {
  const config = {
    screens: {
      User: {
        path: 'user/:id',
        screens: {
          Post: 'post/:id?',
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'User',
        params: { id: '1' },
        state: {
          index: 0,
          routes: [
            {
              name: 'Post',
              params: { id: undefined },
            },
          ],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe('/user/1/post');
});

test('keeps query param with same name as ancestor path param', () => {
  const config = {
    screens: {
      User: {
        path: 'user/:id',
        screens: {
          Settings: 'settings',
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'User',
        params: { id: '1' },
        state: {
          index: 0,
          routes: [
            {
              name: 'Settings',
              params: { id: '2' },
            },
          ],
        },
      },
    ],
  };

  const path = '/user/1/settings?id=2';

  expect(getPathFromState<object>(state, config)).toBe(path);

  expect(getStateFromPath<object>(path, config)).toEqual({
    index: 0,
    routes: [
      {
        name: 'User',
        params: { id: '1' },
        state: {
          index: 0,
          routes: [
            {
              name: 'Settings',
              params: { id: '2' },
              path,
            },
          ],
        },
      },
    ],
  });
});

test('handles same param name when state is deeper than config', () => {
  const config = {
    screens: {
      Foo: 'foo/:id',
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Foo',
        params: { id: '1' },
        state: {
          index: 0,
          routes: [
            {
              name: 'Foo',
              params: { id: '2' },
            },
          ],
        },
      },
    ],
  };

  expect(getPathFromState<object>(state, config)).toBe('/foo/1/foo/2');
});

test('serializes one or more path segments from a string', () => {
  const config = {
    screens: {
      Files: 'files/:parts+',
    },
  };

  const state = {
    index: 0,
    routes: [{ name: 'Files', params: { parts: 'a/b' } }],
  };

  const path = '/files/a/b';

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(getStateFromPath<object>(path, config)).toEqual({
    index: 0,
    routes: [{ name: 'Files', params: { parts: 'a/b' }, path }],
  });
});

test('serializes zero path segments from an empty string', () => {
  const config = {
    screens: {
      Files: 'files/:parts*',
    },
  };

  const state = {
    index: 0,
    routes: [{ name: 'Files', params: { parts: '' } }],
  };

  const path = '/files';

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(getStateFromPath<object>(path, config)).toEqual({
    index: 0,
    routes: [{ name: 'Files', params: { parts: '' }, path }],
  });

  expect(
    getPathFromState<object>({ index: 0, routes: [{ name: 'Files' }] }, config)
  ).toBe(path);
  expect(
    getPathFromState<object>(
      { index: 0, routes: [{ name: 'Files', params: { parts: undefined } }] },
      config
    )
  ).toBe(path);
});

test('serializes query params without a trailing slash after zero path segments', () => {
  const config = {
    screens: {
      Files: 'files/:parts*',
    },
  };

  const state = {
    index: 0,
    routes: [{ name: 'Files', params: { parts: '', query: 'value' } }],
  };

  const path = '/files?query=value';

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(getStateFromPath<object>(path, config)).toEqual({
    index: 0,
    routes: [
      {
        name: 'Files',
        params: { parts: '', query: 'value' },
        path,
      },
    ],
  });
});

test('serializes zero path segments at the root', () => {
  const config = {
    screens: {
      Files: ':parts*',
    },
  };

  const state = {
    index: 0,
    routes: [{ name: 'Files', params: { parts: '' } }],
  };

  expect(getPathFromState<object>(state, config)).toBe('/');
  expect(getStateFromPath<object>('/', config)).toEqual({
    index: 0,
    routes: [{ name: 'Files', params: { parts: '' }, path: '' }],
  });
});

test('encodes each repeated path segment separately', () => {
  const config = {
    screens: {
      Files: 'files/:parts+',
    },
  };

  const state = {
    index: 0,
    routes: [{ name: 'Files', params: { parts: 'a b/c d' } }],
  };

  const path = '/files/a%20b/c%20d';

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(getStateFromPath<object>(path, config)).toEqual({
    index: 0,
    routes: [{ name: 'Files', params: { parts: 'a b/c d' }, path }],
  });
});

test('serializes repeated path params before a trailing segment', () => {
  const config = {
    screens: {
      Files: 'files/:parts+/edit',
    },
  };

  const state = {
    index: 0,
    routes: [{ name: 'Files', params: { parts: 'a/b' } }],
  };

  const path = '/files/a/b/edit';

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(getStateFromPath<object>(path, config)).toEqual({
    index: 0,
    routes: [{ name: 'Files', params: { parts: 'a/b' }, path }],
  });
});

test('serializes zero repeated path segments before a trailing segment', () => {
  const config = {
    screens: {
      Files: 'files/:parts*/edit',
    },
  };

  const state = {
    index: 0,
    routes: [{ name: 'Files', params: { parts: '' } }],
  };

  const path = '/files/edit';

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(getStateFromPath<object>(path, config)).toEqual({
    index: 0,
    routes: [{ name: 'Files', params: { parts: '' }, path }],
  });
});

test('parses a repeated path param from an alias and serializes the main path', () => {
  const config = {
    screens: {
      Files: {
        path: 'files/:parts+',
        alias: ['archive/:parts+'],
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Files',
        params: { parts: 'a/b' },
        path: '/archive/a/b',
      },
    ],
  };

  expect(getStateFromPath<object>('/archive/a/b', config)).toEqual(state);
  expect(getPathFromState<object>(state, config)).toBe('/files/a/b');
});

test('serializes repeated path params in a nested screen', () => {
  const config = {
    screens: {
      User: {
        path: 'users/:user',
        screens: {
          Files: 'files/:parts+',
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'User',
        params: { user: 'jane' },
        state: {
          index: 0,
          routes: [{ name: 'Files', params: { parts: 'a/b' } }],
        },
      },
    ],
  };

  const path = '/users/jane/files/a/b';

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(getStateFromPath<object>(path, config)).toEqual({
    index: 0,
    routes: [
      {
        name: 'User',
        params: { user: 'jane' },
        state: {
          index: 0,
          routes: [
            {
              name: 'Files',
              params: { parts: 'a/b' },
              path,
            },
          ],
        },
      },
    ],
  });
});

test('serializes a repeated path param on a parent screen', () => {
  const config = {
    screens: {
      Files: {
        path: 'files/:parts+',
        screens: {
          Edit: 'edit',
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [
      {
        name: 'Files',
        params: { parts: 'a/b' },
        state: { index: 0, routes: [{ name: 'Edit' }] },
      },
    ],
  };

  const path = '/files/a/b/edit';

  expect(getPathFromState<object>(state, config)).toBe(path);
  expect(getStateFromPath<object>(path, config)).toEqual({
    index: 0,
    routes: [
      {
        name: 'Files',
        params: { parts: 'a/b' },
        state: { index: 0, routes: [{ name: 'Edit', path }] },
      },
    ],
  });
});

test('rejects ambiguous repeated params across nested screens', () => {
  const config = {
    screens: {
      Parent: {
        path: ':first+',
        screens: {
          Child: ':second+',
        },
      },
    },
  };

  expect(() =>
    getPathFromState<object>(
      {
        index: 0,
        routes: [
          {
            name: 'Parent',
            params: { first: 'a' },
            state: {
              index: 0,
              routes: [{ name: 'Child', params: { second: 'b' } }],
            },
          },
        ],
      },
      config
    )
  ).toThrow(
    'A repeated param must be separated from optional, repeated, or wildcard segments by a static segment: :first+/:second+'
  );
});

test('uses parse and stringify for repeated path params', () => {
  type ParamList = {
    Files: { parts: number[] };
  };

  const config = {
    screens: {
      Files: {
        path: 'files/:parts+',
        parse: {
          parts: (value: string) => value.split('/').map(Number),
        },
        stringify: {
          parts: (value: number[]) => value.join('/'),
        },
      },
    },
  };

  const state = {
    index: 0,
    routes: [{ name: 'Files', params: { parts: [10, 20] } }],
  };

  const path = '/files/10/20';

  expect(getPathFromState<ParamList>(state, config)).toBe(path);
  expect(getStateFromPath<ParamList>(path, config)).toEqual({
    index: 0,
    routes: [{ name: 'Files', params: { parts: [10, 20] }, path }],
  });
});

test('throws when one or more path param has no values', () => {
  const config = {
    screens: {
      Files: 'files/:parts+',
    },
  };

  expect(() =>
    getPathFromState<object>(
      { index: 0, routes: [{ name: 'Files', params: { parts: '' } }] },
      config
    )
  ).toThrow(
    "The path pattern ':parts+' requires at least one value for param 'parts'."
  );

  expect(() =>
    getPathFromState<object>({ index: 0, routes: [{ name: 'Files' }] }, config)
  ).toThrow(
    "The path pattern ':parts+' requires at least one value for param 'parts'."
  );
  expect(() =>
    getPathFromState<object>(
      { index: 0, routes: [{ name: 'Files', params: { parts: undefined } }] },
      config
    )
  ).toThrow(
    "The path pattern ':parts+' requires at least one value for param 'parts'."
  );
});

test('throws when a repeated path param contains an empty value', () => {
  const config = {
    screens: {
      Files: 'files/:parts*',
    },
  };

  expect(() =>
    getPathFromState<object>(
      { index: 0, routes: [{ name: 'Files', params: { parts: 'a//b' } }] },
      config
    )
  ).toThrow(
    "The path pattern ':parts*' does not allow empty values for param 'parts'."
  );
});

test('throws when a repeated path param is null', () => {
  const config = {
    screens: {
      Files: 'files/:parts*',
    },
  };

  expect(() =>
    getPathFromState<object>(
      { index: 0, routes: [{ name: 'Files', params: { parts: null } }] },
      config
    )
  ).toThrow(
    "The path pattern ':parts*' does not allow null for param 'parts'."
  );
});

test('throws when a repeated path param is an array', () => {
  const config = {
    screens: {
      Files: 'files/:parts+',
    },
  };

  expect(() =>
    getPathFromState<object>(
      { index: 0, routes: [{ name: 'Files', params: { parts: ['a', 'b'] } }] },
      config
    )
  ).toThrow("The path pattern ':parts+' requires a string for param 'parts'.");
});
