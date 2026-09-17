import { beforeEach, expect, test } from '@jest/globals';

import {
  CommonActions,
  DrawerActions,
  type DrawerNavigationState,
  DrawerRouter,
  type ParamListBase,
  type RouterConfigOptions,
} from '..';

let count = 0;

const uid = () => String(++count);

beforeEach(() => {
  count = 0;
});

test('gets initial state from route names and params with initialRouteName', () => {
  const router = DrawerRouter({ initialRouteName: 'baz' }, { uid });

  expect(
    router.getInitialState({
      routeNames: ['bar', 'baz', 'qux'],
      routeParamList: {
        baz: { answer: 42 },
        qux: { name: 'Jane' },
      },
      routeGetIdList: {},
    })
  ).toEqual({
    index: 1,
    key: 'drawer-5',
    routeNames: ['bar', 'baz', 'qux'],
    preloadedRouteKeys: [],
    routes: [
      { key: 'bar-1', name: 'bar' },
      { key: 'baz-2', name: 'baz', params: { answer: 42 } },
      { key: 'qux-3', name: 'qux', params: { name: 'Jane' } },
    ],
    history: [
      { type: 'route', key: 'bar-1' },
      { type: 'route', key: 'baz-2' },
    ],
    default: 'closed',
    stale: false,
    type: 'drawer',
  });
});

test('gets initial state from route names and params without initialRouteName', () => {
  const router = DrawerRouter({}, { uid });

  expect(
    router.getInitialState({
      routeNames: ['bar', 'baz', 'qux'],
      routeParamList: {
        baz: { answer: 42 },
        qux: { name: 'Jane' },
      },
      routeGetIdList: {},
    })
  ).toEqual({
    index: 0,
    key: 'drawer-5',
    routeNames: ['bar', 'baz', 'qux'],
    preloadedRouteKeys: [],
    routes: [
      { key: 'bar-1', name: 'bar' },
      { key: 'baz-2', name: 'baz', params: { answer: 42 } },
      { key: 'qux-3', name: 'qux', params: { name: 'Jane' } },
    ],
    history: [{ type: 'route', key: 'bar-1' }],
    default: 'closed',
    stale: false,
    type: 'drawer',
  });
});

test('gets rehydrated state from partial state', () => {
  const router = DrawerRouter({}, { uid });

  const options: RouterConfigOptions = {
    routeNames: ['bar', 'baz', 'qux'],
    routeParamList: {
      baz: { answer: 42 },
      qux: { name: 'Jane' },
    },
    routeGetIdList: {},
  };

  expect(
    router.getRehydratedState(
      {
        routes: [
          { key: 'bar-0', name: 'bar' },
          { key: 'qux-1', name: 'qux' },
        ],
      },
      options
    )
  ).toEqual({
    index: 0,
    key: 'drawer-3',
    routeNames: ['bar', 'baz', 'qux'],
    preloadedRouteKeys: [],
    routes: [
      { key: 'bar-0', name: 'bar' },
      { key: 'baz-1', name: 'baz', params: { answer: 42 } },
      { key: 'qux-1', name: 'qux', params: { name: 'Jane' } },
    ],
    history: [{ type: 'route', key: 'bar-0' }],
    default: 'closed',
    stale: false,
    type: 'drawer',
  });

  expect(
    router.getRehydratedState(
      {
        routes: [{ key: 'baz-0', name: 'baz' }],
      },
      options
    )
  ).toEqual({
    index: 1,
    key: 'drawer-7',
    routeNames: ['bar', 'baz', 'qux'],
    preloadedRouteKeys: [],
    routes: [
      { key: 'bar-4', name: 'bar' },
      { key: 'baz-0', name: 'baz', params: { answer: 42 } },
      { key: 'qux-5', name: 'qux', params: { name: 'Jane' } },
    ],
    history: [
      { type: 'route', key: 'bar-4' },
      { type: 'route', key: 'baz-0' },
    ],
    default: 'closed',
    stale: false,
    type: 'drawer',
  });

  expect(
    router.getRehydratedState(
      {
        index: 2,
        routes: [
          { key: 'bar-0', name: 'bar' },
          { key: 'baz-1', name: 'baz' },
          { key: 'qux-2', name: 'qux' },
        ],
      },
      options
    )
  ).toEqual({
    index: 2,
    key: 'drawer-9',
    routeNames: ['bar', 'baz', 'qux'],
    preloadedRouteKeys: [],
    routes: [
      { key: 'bar-0', name: 'bar' },
      { key: 'baz-1', name: 'baz', params: { answer: 42 } },
      { key: 'qux-2', name: 'qux', params: { name: 'Jane' } },
    ],
    history: [
      { type: 'route', key: 'bar-0' },
      { type: 'route', key: 'qux-2' },
    ],
    default: 'closed',
    stale: false,
    type: 'drawer',
  });

  expect(
    router.getRehydratedState(
      {
        index: 4,
        routes: [],
      },
      options
    )
  ).toEqual({
    index: 0,
    key: 'drawer-14',
    routeNames: ['bar', 'baz', 'qux'],
    preloadedRouteKeys: [],
    routes: [
      { key: 'bar-10', name: 'bar' },
      { key: 'baz-11', name: 'baz', params: { answer: 42 } },
      { key: 'qux-12', name: 'qux', params: { name: 'Jane' } },
    ],
    history: [{ type: 'route', key: 'bar-10' }],
    default: 'closed',
    stale: false,
    type: 'drawer',
  });

  expect(
    router.getRehydratedState(
      {
        index: 1,
        history: [
          { type: 'route', key: 'bar-test' },
          { type: 'route', key: 'qux-test' },
          { type: 'route', key: 'foo-test' },
          { type: 'drawer', status: 'open' },
        ],
        routes: [],
      },
      options
    )
  ).toEqual({
    index: 0,
    key: 'drawer-19',
    routeNames: ['bar', 'baz', 'qux'],
    preloadedRouteKeys: [],
    routes: [
      { key: 'bar-15', name: 'bar' },
      { key: 'baz-16', name: 'baz', params: { answer: 42 } },
      { key: 'qux-17', name: 'qux', params: { name: 'Jane' } },
    ],
    history: [
      { type: 'route', key: 'bar-15' },
      { type: 'drawer', status: 'open' },
    ],
    default: 'closed',
    stale: false,
    type: 'drawer',
  });
});

test("doesn't rehydrate state if it's not stale", () => {
  const router = DrawerRouter({}, { uid });

  const state: DrawerNavigationState<ParamListBase> = {
    index: 0,
    key: 'drawer-test',
    routeNames: ['bar', 'baz', 'qux'],
    preloadedRouteKeys: [],
    routes: [
      { key: 'bar-test', name: 'bar' },
      { key: 'baz-test', name: 'baz', params: { answer: 42 } },
      { key: 'qux-test', name: 'qux', params: { name: 'Jane' } },
    ],
    history: [
      { type: 'route', key: 'bar-test' },
      { type: 'drawer', status: 'open' },
    ],
    default: 'closed',
    stale: false as const,
    type: 'drawer' as const,
  };

  expect(
    router.getRehydratedState(state, {
      routeNames: [],
      routeParamList: {},
      routeGetIdList: {},
    })
  ).toBe(state);
});

test('handles navigate action', () => {
  const router = DrawerRouter({}, { uid });
  const options: RouterConfigOptions = {
    routeNames: ['baz', 'bar'],
    routeParamList: {},
    routeGetIdList: {},
  };

  expect(
    router.getStateForAction(
      {
        stale: false,
        type: 'drawer',
        preloadedRouteKeys: [],
        key: 'root',
        index: 1,
        routeNames: ['baz', 'bar'],
        routes: [
          { key: 'baz', name: 'baz', params: { color: 'tomato' } },
          { key: 'bar', name: 'bar' },
        ],
        history: [{ type: 'route', key: 'bar' }],
        default: 'closed',
      },
      CommonActions.navigate('baz', { answer: 42 }),
      options
    )
  ).toEqual({
    stale: false,
    type: 'drawer',
    key: 'root',
    index: 0,
    routeNames: ['baz', 'bar'],
    preloadedRouteKeys: [],
    routes: [
      { key: 'baz', name: 'baz', params: { answer: 42 } },
      { key: 'bar', name: 'bar' },
    ],
    history: [{ type: 'route', key: 'baz' }],
    default: 'closed',
  });
});

test('handles navigate action with open drawer', () => {
  const router = DrawerRouter({}, { uid });
  const options: RouterConfigOptions = {
    routeNames: ['baz', 'bar'],
    routeParamList: {},
    routeGetIdList: {},
  };

  expect(
    router.getStateForAction(
      {
        stale: false,
        type: 'drawer',
        preloadedRouteKeys: [],
        key: 'root',
        index: 1,
        routeNames: ['baz', 'bar'],
        routes: [
          { key: 'baz', name: 'baz' },
          { key: 'bar', name: 'bar' },
        ],
        history: [
          { type: 'route', key: 'bar' },
          { type: 'drawer', status: 'open' },
        ],
        default: 'closed',
      },
      CommonActions.navigate('baz', { answer: 42 }),
      options
    )
  ).toEqual({
    stale: false,
    type: 'drawer',
    key: 'root',
    index: 0,
    routeNames: ['baz', 'bar'],
    preloadedRouteKeys: [],
    routes: [
      { key: 'baz', name: 'baz', params: { answer: 42 } },
      { key: 'bar', name: 'bar' },
    ],
    history: [{ type: 'route', key: 'baz' }],
    default: 'closed',
  });
});

test('keeps drawer status on navigate to the focused route', () => {
  const options: RouterConfigOptions = {
    routeNames: ['baz', 'bar'],
    routeParamList: {},
    routeGetIdList: {},
  };

  const state: DrawerNavigationState<ParamListBase> = {
    stale: false,
    type: 'drawer',
    preloadedRouteKeys: [],
    key: 'root',
    index: 0,
    routeNames: ['baz', 'bar'],
    routes: [
      { key: 'baz', name: 'baz' },
      { key: 'bar', name: 'bar' },
    ],
    history: [
      { type: 'route', key: 'baz' },
      { type: 'drawer', status: 'closed' },
    ],
    default: 'open',
  };

  const expected = {
    stale: false,
    type: 'drawer',
    key: 'root',
    index: 0,
    routeNames: ['baz', 'bar'],
    preloadedRouteKeys: [],
    routes: [
      { key: 'baz', name: 'baz', params: { answer: 42 } },
      { key: 'bar', name: 'bar' },
    ],
    history: [
      { type: 'drawer', status: 'closed' },
      { type: 'route', key: 'baz' },
    ],
    default: 'open',
  };

  expect(
    DrawerRouter({ defaultStatus: 'open' }, { uid }).getStateForAction(
      state,
      CommonActions.navigate('baz', { answer: 42 }),
      options
    )
  ).toEqual(expected);

  expect(
    DrawerRouter(
      { defaultStatus: 'open', backBehavior: 'history' },
      { uid }
    ).getStateForAction(
      state,
      CommonActions.navigate('baz', { answer: 42 }),
      options
    )
  ).toEqual(expected);
});

test('handles open drawer action', () => {
  const router = DrawerRouter({}, { uid });
  const options: RouterConfigOptions = {
    routeNames: ['baz', 'bar'],
    routeParamList: {},
    routeGetIdList: {},
  };

  expect(
    router.getStateForAction(
      {
        stale: false,
        type: 'drawer',
        preloadedRouteKeys: [],
        key: 'root',
        index: 1,
        routeNames: ['baz', 'bar'],
        routes: [
          { key: 'baz', name: 'baz' },
          { key: 'bar', name: 'bar' },
        ],
        history: [{ type: 'route', key: 'bar' }],
        default: 'closed',
      },
      DrawerActions.openDrawer(),
      options
    )
  ).toEqual({
    stale: false,
    type: 'drawer',
    key: 'root',
    index: 1,
    routeNames: ['baz', 'bar'],
    preloadedRouteKeys: [],
    routes: [
      { key: 'baz', name: 'baz' },
      { key: 'bar', name: 'bar' },
    ],
    history: [
      { type: 'route', key: 'bar' },
      { type: 'drawer', status: 'open' },
    ],
    default: 'closed',
  });

  const state: DrawerNavigationState<ParamListBase> = {
    stale: false as const,
    type: 'drawer' as const,
    key: 'root',
    index: 1,
    routeNames: ['baz', 'bar'],
    preloadedRouteKeys: [],
    routes: [
      { key: 'baz', name: 'baz' },
      { key: 'bar', name: 'bar' },
    ],
    history: [
      { type: 'route', key: 'bar' },
      { type: 'drawer', status: 'open' },
    ],
    default: 'closed',
  };

  expect(
    router.getStateForAction(state, DrawerActions.openDrawer(), options)
  ).toBe(state);
});

test('handles close drawer action', () => {
  const router = DrawerRouter({}, { uid });
  const options: RouterConfigOptions = {
    routeNames: ['baz', 'bar'],
    routeParamList: {},
    routeGetIdList: {},
  };

  expect(
    router.getStateForAction(
      {
        stale: false,
        type: 'drawer',
        preloadedRouteKeys: [],
        key: 'root',
        index: 1,
        routeNames: ['baz', 'bar'],
        routes: [
          { key: 'baz', name: 'baz' },
          { key: 'bar', name: 'bar' },
        ],
        history: [
          { type: 'route', key: 'bar' },
          { type: 'drawer', status: 'open' },
        ],
        default: 'closed',
      },
      DrawerActions.closeDrawer(),
      options
    )
  ).toEqual({
    stale: false,
    type: 'drawer',
    key: 'root',
    index: 1,
    routeNames: ['baz', 'bar'],
    preloadedRouteKeys: [],
    routes: [
      { key: 'baz', name: 'baz' },
      { key: 'bar', name: 'bar' },
    ],
    history: [{ type: 'route', key: 'bar' }],
    default: 'closed',
  });

  const state: DrawerNavigationState<ParamListBase> = {
    stale: false as const,
    type: 'drawer' as const,
    key: 'root',
    index: 1,
    routeNames: ['baz', 'bar'],
    preloadedRouteKeys: [],
    routes: [
      { key: 'baz', name: 'baz' },
      { key: 'bar', name: 'bar' },
    ],
    history: [
      { type: 'route', key: 'bar' },
      { type: 'route', key: 'baz' },
    ],
    default: 'closed',
  };

  expect(
    router.getStateForAction(state, DrawerActions.closeDrawer(), options)
  ).toBe(state);
});

test('handles toggle drawer action', () => {
  const router = DrawerRouter({}, { uid });
  const options: RouterConfigOptions = {
    routeNames: ['baz', 'bar'],
    routeParamList: {},
    routeGetIdList: {},
  };

  expect(
    router.getStateForAction(
      {
        stale: false,
        type: 'drawer',
        key: 'root',
        index: 1,
        routeNames: ['baz', 'bar'],
        preloadedRouteKeys: [],
        routes: [
          { key: 'baz', name: 'baz' },
          { key: 'bar', name: 'bar' },
        ],
        history: [
          { type: 'route', key: 'bar' },
          { type: 'drawer', status: 'open' },
        ],
        default: 'closed',
      },
      DrawerActions.toggleDrawer(),
      options
    )
  ).toEqual({
    stale: false,
    type: 'drawer',
    key: 'root',
    index: 1,
    routeNames: ['baz', 'bar'],
    preloadedRouteKeys: [],
    routes: [
      { key: 'baz', name: 'baz' },
      { key: 'bar', name: 'bar' },
    ],
    history: [{ type: 'route', key: 'bar' }],
    default: 'closed',
  });

  expect(
    router.getStateForAction(
      {
        stale: false,
        type: 'drawer',
        preloadedRouteKeys: [],
        key: 'root',
        index: 1,
        routeNames: ['baz', 'bar'],
        routes: [
          { key: 'baz', name: 'baz' },
          { key: 'bar', name: 'bar' },
        ],
        history: [{ type: 'route', key: 'bar' }],
        default: 'closed',
      },
      DrawerActions.toggleDrawer(),
      options
    )
  ).toEqual({
    stale: false,
    type: 'drawer',
    key: 'root',
    index: 1,
    routeNames: ['baz', 'bar'],
    preloadedRouteKeys: [],
    routes: [
      { key: 'baz', name: 'baz' },
      { key: 'bar', name: 'bar' },
    ],
    history: [
      { type: 'route', key: 'bar' },
      { type: 'drawer', status: 'open' },
    ],
    default: 'closed',
  });
});

test('preserves drawer history when the focused route key changes', () => {
  const router = DrawerRouter({ backBehavior: 'history' }, { uid });

  const state = router.getStateForRouteNamesChange(
    {
      index: 2,
      key: 'drawer-test',
      routeNames: ['bar', 'baz', 'qux'],
      preloadedRouteKeys: [],
      routes: [
        { key: 'bar-test', name: 'bar' },
        { key: 'baz-test', name: 'baz' },
        { key: 'qux-test', name: 'qux' },
      ],
      history: [
        { type: 'route', key: 'bar-test' },
        { type: 'route', key: 'baz-test' },
        { type: 'route', key: 'qux-test' },
        { type: 'drawer', status: 'open' },
      ],
      default: 'closed',
      stale: false,
      type: 'drawer',
    },
    {
      routeNames: ['bar', 'baz', 'qux'],
      routeParamList: {},
      routeGetIdList: {},
      routeKeyChanges: ['qux'],
    }
  );

  expect(state.history).toEqual([
    { type: 'route', key: 'bar-test' },
    { type: 'route', key: 'baz-test' },
    { type: 'drawer', status: 'open' },
    { type: 'route', key: 'qux-1' },
  ]);
});

test('updates history on focus change with backBehavior: history', () => {
  const router = DrawerRouter({ backBehavior: 'history' }, { uid });

  let state: DrawerNavigationState<ParamListBase> = {
    index: 0,
    key: 'drawer-test',
    routeNames: ['baz', 'bar'],
    preloadedRouteKeys: [],
    routes: [
      { key: 'bar-0', name: 'bar' },
      { key: 'baz-0', name: 'baz', params: { answer: 42 } },
      { key: 'qux-0', name: 'qux', params: { name: 'Jane' } },
    ],
    history: [{ type: 'route', key: 'bar-0' }],
    default: 'closed',
    stale: false as const,
    type: 'drawer' as const,
  };

  state = router.getStateForRouteFocus(state, 'bar-0');

  expect(state.history).toEqual([{ type: 'route', key: 'bar-0' }]);

  state = router.getStateForRouteFocus(state, 'baz-0');

  expect(state.history).toEqual([
    { type: 'route', key: 'bar-0' },
    { type: 'route', key: 'baz-0' },
  ]);

  state = router.getStateForRouteFocus(state, 'qux-0');

  expect(state.history).toEqual([
    { type: 'route', key: 'bar-0' },
    { type: 'route', key: 'baz-0' },
    { type: 'route', key: 'qux-0' },
  ]);

  state = router.getStateForRouteFocus(state, 'baz-0');

  expect(state.history).toEqual([
    { type: 'route', key: 'bar-0' },
    { type: 'route', key: 'qux-0' },
    { type: 'route', key: 'baz-0' },
  ]);
});

test('updates history on focus change with backBehavior: fullHistory', () => {
  const router = DrawerRouter({ backBehavior: 'fullHistory' }, { uid });

  let state: DrawerNavigationState<ParamListBase> = {
    index: 0,
    key: 'drawer-test',
    routeNames: ['baz', 'bar'],
    preloadedRouteKeys: [],
    routes: [
      { key: 'bar-0', name: 'bar' },
      { key: 'baz-0', name: 'baz', params: { answer: 42 } },
      { key: 'qux-0', name: 'qux', params: { name: 'Jane' } },
    ],
    history: [{ type: 'route', key: 'bar-0' }],
    default: 'closed',
    stale: false as const,
    type: 'drawer' as const,
  };

  state = router.getStateForRouteFocus(state, 'bar-0');

  expect(state.history).toEqual([{ type: 'route', key: 'bar-0' }]);

  state = router.getStateForRouteFocus(state, 'baz-0');

  expect(state.history).toEqual([
    { type: 'route', key: 'bar-0' },
    { type: 'route', key: 'baz-0', params: { answer: 42 } },
  ]);

  state = router.getStateForRouteFocus(state, 'qux-0');

  expect(state.history).toEqual([
    { type: 'route', key: 'bar-0' },
    { type: 'route', key: 'baz-0', params: { answer: 42 } },
    { type: 'route', key: 'qux-0', params: { name: 'Jane' } },
  ]);

  state = router.getStateForRouteFocus(state, 'baz-0');

  expect(state.history).toEqual([
    { type: 'route', key: 'bar-0' },
    { type: 'route', key: 'baz-0', params: { answer: 42 } },
    { type: 'route', key: 'qux-0', params: { name: 'Jane' } },
    { type: 'route', key: 'baz-0', params: { answer: 42 } },
  ]);
});

test('closes drawer on focus change with backBehavior: history', () => {
  const router = DrawerRouter({ backBehavior: 'history' }, { uid });

  expect(
    router.getStateForRouteFocus(
      {
        index: 0,
        key: 'drawer-test',
        routeNames: ['bar', 'baz', 'qux'],
        preloadedRouteKeys: [],
        routes: [
          { key: 'bar-0', name: 'bar' },
          { key: 'baz-0', name: 'baz' },
          { key: 'qux-0', name: 'qux' },
        ],
        history: [{ type: 'route', key: 'bar-0' }],
        default: 'closed',
        stale: false,
        type: 'drawer',
      },
      'baz-0'
    )
  ).toEqual({
    index: 1,
    key: 'drawer-test',
    routeNames: ['bar', 'baz', 'qux'],
    preloadedRouteKeys: [],
    routes: [
      { key: 'bar-0', name: 'bar' },
      { key: 'baz-0', name: 'baz' },
      { key: 'qux-0', name: 'qux' },
    ],
    history: [
      { type: 'route', key: 'bar-0' },
      { type: 'route', key: 'baz-0' },
    ],
    default: 'closed',
    stale: false,
    type: 'drawer',
  });

  expect(
    router.getStateForRouteFocus(
      {
        index: 0,
        key: 'drawer-test',
        routeNames: ['bar', 'baz', 'qux'],
        preloadedRouteKeys: [],
        routes: [
          { key: 'bar-0', name: 'bar' },
          { key: 'baz-0', name: 'baz' },
          { key: 'qux-0', name: 'qux' },
        ],
        history: [
          { type: 'route', key: 'bar-0' },
          { type: 'drawer', status: 'open' },
        ],
        default: 'closed',
        stale: false,
        type: 'drawer',
      },
      'bar-0'
    )
  ).toEqual({
    index: 0,
    key: 'drawer-test',
    routeNames: ['bar', 'baz', 'qux'],
    preloadedRouteKeys: [],
    routes: [
      { key: 'bar-0', name: 'bar' },
      { key: 'baz-0', name: 'baz' },
      { key: 'qux-0', name: 'qux' },
    ],
    history: [{ type: 'route', key: 'bar-0' }],
    default: 'closed',
    stale: false,
    type: 'drawer',
  });

  expect(
    router.getStateForRouteFocus(
      {
        index: 0,
        key: 'drawer-test',
        routeNames: ['bar', 'baz', 'qux'],
        preloadedRouteKeys: [],
        routes: [
          { key: 'bar-0', name: 'bar' },
          { key: 'baz-0', name: 'baz' },
          { key: 'qux-0', name: 'qux' },
        ],
        history: [
          { type: 'route', key: 'bar-0' },
          { type: 'drawer', status: 'open' },
        ],
        default: 'closed',
        stale: false,
        type: 'drawer',
      },
      'baz-0'
    )
  ).toEqual({
    index: 1,
    key: 'drawer-test',
    routeNames: ['bar', 'baz', 'qux'],
    preloadedRouteKeys: [],
    routes: [
      { key: 'bar-0', name: 'bar' },
      { key: 'baz-0', name: 'baz' },
      { key: 'qux-0', name: 'qux' },
    ],
    history: [
      { type: 'route', key: 'bar-0' },
      { type: 'route', key: 'baz-0' },
    ],
    default: 'closed',
    stale: false,
    type: 'drawer',
  });
});

test('closes drawer on focus change with backBehavior: fullHistory', () => {
  const router = DrawerRouter({ backBehavior: 'fullHistory' }, { uid });

  expect(
    router.getStateForRouteFocus(
      {
        index: 0,
        key: 'drawer-test',
        routeNames: ['bar', 'baz', 'qux'],
        preloadedRouteKeys: [],
        routes: [
          { key: 'bar-0', name: 'bar' },
          { key: 'baz-0', name: 'baz' },
          { key: 'qux-0', name: 'qux' },
        ],
        history: [{ type: 'route', key: 'bar-0' }],
        default: 'closed',
        stale: false,
        type: 'drawer',
      },
      'baz-0'
    )
  ).toEqual({
    index: 1,
    key: 'drawer-test',
    routeNames: ['bar', 'baz', 'qux'],
    preloadedRouteKeys: [],
    routes: [
      { key: 'bar-0', name: 'bar' },
      { key: 'baz-0', name: 'baz' },
      { key: 'qux-0', name: 'qux' },
    ],
    history: [
      { type: 'route', key: 'bar-0' },
      { type: 'route', key: 'baz-0' },
    ],
    default: 'closed',
    stale: false,
    type: 'drawer',
  });

  expect(
    router.getStateForRouteFocus(
      {
        index: 0,
        key: 'drawer-test',
        routeNames: ['bar', 'baz', 'qux'],
        preloadedRouteKeys: [],
        routes: [
          { key: 'bar-0', name: 'bar' },
          { key: 'baz-0', name: 'baz' },
          { key: 'qux-0', name: 'qux' },
        ],
        history: [
          { type: 'route', key: 'bar-0' },
          { type: 'drawer', status: 'open' },
        ],
        default: 'closed',
        stale: false,
        type: 'drawer',
      },
      'bar-0'
    )
  ).toEqual({
    index: 0,
    key: 'drawer-test',
    routeNames: ['bar', 'baz', 'qux'],
    preloadedRouteKeys: [],
    routes: [
      { key: 'bar-0', name: 'bar' },
      { key: 'baz-0', name: 'baz' },
      { key: 'qux-0', name: 'qux' },
    ],
    history: [{ type: 'route', key: 'bar-0' }],
    default: 'closed',
    stale: false,
    type: 'drawer',
  });

  expect(
    router.getStateForRouteFocus(
      {
        index: 0,
        key: 'drawer-test',
        routeNames: ['bar', 'baz', 'qux'],
        preloadedRouteKeys: [],
        routes: [
          { key: 'bar-0', name: 'bar' },
          { key: 'baz-0', name: 'baz' },
          { key: 'qux-0', name: 'qux' },
        ],
        history: [
          { type: 'route', key: 'bar-0' },
          { type: 'drawer', status: 'open' },
        ],
        default: 'closed',
        stale: false,
        type: 'drawer',
      },
      'baz-0'
    )
  ).toEqual({
    index: 1,
    key: 'drawer-test',
    routeNames: ['bar', 'baz', 'qux'],
    preloadedRouteKeys: [],
    routes: [
      { key: 'bar-0', name: 'bar' },
      { key: 'baz-0', name: 'baz' },
      { key: 'qux-0', name: 'qux' },
    ],
    history: [
      { type: 'route', key: 'bar-0' },
      { type: 'route', key: 'baz-0' },
    ],
    default: 'closed',
    stale: false,
    type: 'drawer',
  });
});

test('opens drawer with defaultStatus open by removing drawer history entry', () => {
  const router = DrawerRouter({ defaultStatus: 'open' }, { uid });
  const options: RouterConfigOptions = {
    routeNames: ['baz', 'bar'],
    routeParamList: {},
    routeGetIdList: {},
  };

  const state: DrawerNavigationState<ParamListBase> = {
    stale: false,
    type: 'drawer',
    key: 'root',
    index: 1,
    routeNames: ['baz', 'bar'],
    preloadedRouteKeys: [],
    routes: [
      { key: 'baz', name: 'baz' },
      { key: 'bar', name: 'bar' },
    ],
    history: [
      { type: 'route', key: 'bar' },
      { type: 'drawer', status: 'closed' },
    ],
    default: 'open',
  };

  expect(
    router.getStateForAction(state, DrawerActions.openDrawer(), options)
  ).toEqual({
    ...state,
    history: [{ type: 'route', key: 'bar' }],
  });
});

test('closes drawer with defaultStatus open by adding drawer history entry', () => {
  const router = DrawerRouter({ defaultStatus: 'open' }, { uid });
  const options: RouterConfigOptions = {
    routeNames: ['baz', 'bar'],
    routeParamList: {},
    routeGetIdList: {},
  };

  const state: DrawerNavigationState<ParamListBase> = {
    stale: false,
    type: 'drawer',
    key: 'root',
    index: 1,
    routeNames: ['baz', 'bar'],
    preloadedRouteKeys: [],
    routes: [
      { key: 'baz', name: 'baz' },
      { key: 'bar', name: 'bar' },
    ],
    history: [{ type: 'route', key: 'bar' }],
    default: 'open',
  };

  expect(
    router.getStateForAction(state, DrawerActions.closeDrawer(), options)
  ).toEqual({
    ...state,
    history: [
      { type: 'route', key: 'bar' },
      { type: 'drawer', status: 'closed' },
    ],
  });
});

test('toggles drawer with defaultStatus open', () => {
  const router = DrawerRouter({ defaultStatus: 'open' }, { uid });
  const options: RouterConfigOptions = {
    routeNames: ['baz', 'bar'],
    routeParamList: {},
    routeGetIdList: {},
  };

  const open: DrawerNavigationState<ParamListBase> = {
    stale: false,
    type: 'drawer',
    key: 'root',
    index: 1,
    routeNames: ['baz', 'bar'],
    preloadedRouteKeys: [],
    routes: [
      { key: 'baz', name: 'baz' },
      { key: 'bar', name: 'bar' },
    ],
    history: [{ type: 'route', key: 'bar' }],
    default: 'open',
  };

  const closed: DrawerNavigationState<ParamListBase> = {
    ...open,
    history: [
      { type: 'route', key: 'bar' },
      { type: 'drawer', status: 'closed' },
    ],
  };

  expect(
    router.getStateForAction(open, DrawerActions.toggleDrawer(), options)
  ).toEqual(closed);

  expect(
    router.getStateForAction(closed, DrawerActions.toggleDrawer(), options)
  ).toEqual(open);
});

test('go back removes route history entry when the drawer is closed', () => {
  const router = DrawerRouter({}, { uid });
  const options: RouterConfigOptions = {
    routeNames: ['bar', 'baz'],
    routeParamList: {},
    routeGetIdList: {},
  };

  const state: DrawerNavigationState<ParamListBase> = {
    stale: false,
    type: 'drawer',
    key: 'root',
    index: 1,
    routeNames: ['bar', 'baz'],
    preloadedRouteKeys: [],
    routes: [
      { key: 'bar-0', name: 'bar' },
      { key: 'baz-0', name: 'baz' },
    ],
    history: [
      { type: 'route', key: 'bar-0' },
      { type: 'route', key: 'baz-0' },
    ],
    default: 'closed',
  };

  expect(
    router.getStateForAction(state, CommonActions.goBack(), options)
  ).toEqual({
    ...state,
    history: [{ type: 'route', key: 'bar-0' }],
    index: 0,
  });
});

test('go back closes drawer if it is open', () => {
  const router = DrawerRouter({}, { uid });
  const options: RouterConfigOptions = {
    routeNames: ['baz', 'bar', 'qux'],
    routeParamList: {},
    routeGetIdList: {},
  };

  expect(
    router.getStateForAction(
      {
        index: 1,
        key: 'drawer-test',
        routeNames: ['bar', 'baz', 'qux'],
        preloadedRouteKeys: [],
        routes: [
          { key: 'bar-0', name: 'bar' },
          {
            key: 'baz-0',
            name: 'baz',
            history: [{ type: 'params', params: { foo: 'bar' } }],
          },
          { key: 'qux-0', name: 'qux' },
        ],
        history: [
          { type: 'drawer', status: 'open' },
          { type: 'route', key: 'baz-0' },
        ],
        default: 'closed',
        stale: false,
        type: 'drawer',
      },
      CommonActions.goBack(),
      options
    )
  ).toEqual({
    index: 1,
    key: 'drawer-test',
    routeNames: ['bar', 'baz', 'qux'],
    preloadedRouteKeys: [],
    routes: [
      { key: 'bar-0', name: 'bar' },
      {
        key: 'baz-0',
        name: 'baz',
        history: [{ type: 'params', params: { foo: 'bar' } }],
      },
      { key: 'qux-0', name: 'qux' },
    ],
    history: [{ type: 'route', key: 'baz-0' }],
    default: 'closed',
    stale: false,
    type: 'drawer',
  });
});

test('closes drawer on navigate from an unfocused source with backBehavior: history', () => {
  const router = DrawerRouter({ backBehavior: 'history' }, { uid });
  const options: RouterConfigOptions = {
    routeNames: ['foo', 'bar', 'baz', 'qux'],
    routeParamList: {},
    routeGetIdList: {},
  };

  const state: DrawerNavigationState<ParamListBase> = {
    stale: false,
    type: 'drawer',
    key: 'root',
    index: 2,
    routeNames: ['foo', 'bar', 'baz', 'qux'],
    routes: [
      { key: 'foo', name: 'foo' },
      { key: 'bar', name: 'bar' },
      { key: 'baz', name: 'baz' },
      { key: 'qux', name: 'qux' },
    ],
    history: [
      { type: 'route', key: 'foo' },
      { type: 'route', key: 'bar' },
      { type: 'route', key: 'baz' },
      { type: 'drawer', status: 'open' },
    ],
    preloadedRouteKeys: [],
    default: 'closed',
  };

  expect(
    router.getStateForAction(
      state,
      { ...CommonActions.navigate('qux'), source: 'bar' },
      options
    )
  ).toEqual({
    ...state,
    index: 3,
    history: [
      { type: 'route', key: 'foo' },
      { type: 'route', key: 'bar' },
      { type: 'route', key: 'qux' },
    ],
  });
});

test('closes drawer on jump to action from an unfocused source with backBehavior: history', () => {
  const router = DrawerRouter({ backBehavior: 'history' }, { uid });
  const options: RouterConfigOptions = {
    routeNames: ['foo', 'bar', 'baz', 'qux'],
    routeParamList: {},
    routeGetIdList: {},
  };

  const state: DrawerNavigationState<ParamListBase> = {
    stale: false,
    type: 'drawer',
    key: 'root',
    index: 2,
    routeNames: ['foo', 'bar', 'baz', 'qux'],
    routes: [
      { key: 'foo', name: 'foo' },
      { key: 'bar', name: 'bar' },
      { key: 'baz', name: 'baz' },
      { key: 'qux', name: 'qux' },
    ],
    history: [
      { type: 'route', key: 'foo' },
      { type: 'route', key: 'bar' },
      { type: 'route', key: 'baz' },
      { type: 'drawer', status: 'open' },
    ],
    preloadedRouteKeys: [],
    default: 'closed',
  };

  expect(
    router.getStateForAction(
      state,
      { ...DrawerActions.jumpTo('qux'), source: 'bar' },
      options
    )
  ).toEqual({
    ...state,
    index: 3,
    history: [
      { type: 'route', key: 'foo' },
      { type: 'route', key: 'bar' },
      { type: 'route', key: 'qux' },
    ],
  });
});

test('closes drawer on navigate from an unfocused source with backBehavior: fullHistory', () => {
  const router = DrawerRouter({ backBehavior: 'fullHistory' }, { uid });
  const options: RouterConfigOptions = {
    routeNames: ['foo', 'bar', 'baz', 'qux'],
    routeParamList: {},
    routeGetIdList: {},
  };

  const state: DrawerNavigationState<ParamListBase> = {
    stale: false,
    type: 'drawer',
    key: 'root',
    index: 2,
    routeNames: ['foo', 'bar', 'baz', 'qux'],
    routes: [
      { key: 'foo', name: 'foo' },
      { key: 'bar', name: 'bar' },
      { key: 'baz', name: 'baz' },
      { key: 'qux', name: 'qux' },
    ],
    history: [
      { type: 'route', key: 'foo' },
      { type: 'route', key: 'bar' },
      { type: 'route', key: 'baz' },
      { type: 'drawer', status: 'open' },
    ],
    preloadedRouteKeys: [],
    default: 'closed',
  };

  expect(
    router.getStateForAction(
      state,
      { ...CommonActions.navigate('qux'), source: 'bar' },
      options
    )
  ).toEqual({
    ...state,
    index: 3,
    history: [
      { type: 'route', key: 'foo' },
      { type: 'route', key: 'bar' },
      { type: 'route', key: 'qux' },
    ],
  });
});

test('closes drawer on jump to action from an unfocused source with backBehavior: fullHistory', () => {
  const router = DrawerRouter({ backBehavior: 'fullHistory' }, { uid });
  const options: RouterConfigOptions = {
    routeNames: ['foo', 'bar', 'baz', 'qux'],
    routeParamList: {},
    routeGetIdList: {},
  };

  const state: DrawerNavigationState<ParamListBase> = {
    stale: false,
    type: 'drawer',
    key: 'root',
    index: 2,
    routeNames: ['foo', 'bar', 'baz', 'qux'],
    routes: [
      { key: 'foo', name: 'foo' },
      { key: 'bar', name: 'bar' },
      { key: 'baz', name: 'baz' },
      { key: 'qux', name: 'qux' },
    ],
    history: [
      { type: 'route', key: 'foo' },
      { type: 'route', key: 'bar' },
      { type: 'route', key: 'baz' },
      { type: 'drawer', status: 'open' },
    ],
    preloadedRouteKeys: [],
    default: 'closed',
  };

  expect(
    router.getStateForAction(
      state,
      { ...DrawerActions.jumpTo('qux'), source: 'bar' },
      options
    )
  ).toEqual({
    ...state,
    index: 3,
    history: [
      { type: 'route', key: 'foo' },
      { type: 'route', key: 'bar' },
      { type: 'route', key: 'qux' },
    ],
  });
});

test('closes an open drawer on goBack from an unfocused source', () => {
  const router = DrawerRouter({ backBehavior: 'history' }, { uid });
  const options: RouterConfigOptions = {
    routeNames: ['bar', 'baz'],
    routeParamList: {},
    routeGetIdList: {},
  };

  const state: DrawerNavigationState<ParamListBase> = {
    stale: false,
    type: 'drawer',
    key: 'root',
    index: 1,
    routeNames: ['bar', 'baz'],
    routes: [
      { key: 'bar', name: 'bar' },
      { key: 'baz', name: 'baz' },
    ],
    history: [
      { type: 'route', key: 'bar' },
      { type: 'route', key: 'baz' },
      { type: 'drawer', status: 'open' },
    ],
    preloadedRouteKeys: [],
    default: 'closed',
  };

  expect(
    router.getStateForAction(
      state,
      { ...CommonActions.goBack(), source: 'bar' },
      options
    )
  ).toEqual({
    ...state,
    history: [
      { type: 'route', key: 'bar' },
      { type: 'route', key: 'baz' },
    ],
  });
});
