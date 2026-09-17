import { afterEach, expect, jest, test } from '@jest/globals';
import {
  CommonActions,
  type DefaultRouterOptions,
  type NavigationState,
  type ParamListBase,
  type PartialState,
  type Router,
  StackActions,
  StackRouter,
  TabRouter,
} from '@react-navigation/routers';
import { act, render } from '@testing-library/react-native';
import * as React from 'react';

import { BaseNavigationContainer } from '../BaseNavigationContainer';
import { createNavigationContainerRef } from '../createNavigationContainerRef';
import { Screen } from '../Screen';
import { useNavigationBuilder } from '../useNavigationBuilder';
import { type MockActions, MockRouter } from './__fixtures__/MockRouter';

afterEach(() => {
  jest.restoreAllMocks();
});

test("lets parent handle the action if child didn't", async () => {
  function CurrentRouter(options: DefaultRouterOptions) {
    const CurrentMockRouter = MockRouter(options);
    const ParentRouter: Router<
      NavigationState,
      MockActions | { type: 'REVERSE' }
    > = {
      ...CurrentMockRouter,

      getStateForAction(state, action, options) {
        if (action.type === 'REVERSE') {
          return {
            ...state,
            routes: state.routes.slice().reverse(),
          };
        }

        return CurrentMockRouter.getStateForAction(state, action, options);
      },
    };
    return ParentRouter;
  }
  const ParentNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      CurrentRouter,
      props
    );

    const route = state.routes[state.index];

    if (route == null) {
      return null;
    }

    return render(descriptors[route.key]?.render());
  };

  const ChildNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      MockRouter,
      props
    );

    const route = state.routes[state.index];

    if (route == null) {
      return null;
    }

    return render(descriptors[route.key]?.render());
  };

  const TestScreen = (props: any) => {
    React.useEffect(() => {
      props.navigation.dispatch({ type: 'REVERSE' });

      // eslint-disable-next-line @eslint-react/exhaustive-deps
    }, []);

    return null;
  };

  const onStateChange = jest.fn();

  await render(
    <BaseNavigationContainer onStateChange={onStateChange}>
      <ParentNavigator initialRouteName="baz">
        <Screen name="foo">{() => null}</Screen>
        <Screen name="bar">{() => null}</Screen>
        <Screen name="baz">
          {() => (
            <ChildNavigator>
              <Screen name="qux" component={TestScreen} />
            </ChildNavigator>
          )}
        </Screen>
      </ParentNavigator>
    </BaseNavigationContainer>
  );

  expect(onStateChange).toHaveBeenCalledTimes(1);
  expect(onStateChange).toHaveBeenLastCalledWith({
    stale: false,
    type: 'test',
    index: 2,
    key: expect.any(String),
    routeNames: ['foo', 'bar', 'baz'],
    routes: [
      { key: expect.any(String), name: 'baz' },
      { key: expect.any(String), name: 'bar' },
      { key: expect.any(String), name: 'foo' },
    ],
  });
});

test('action goes to hidden nested navigator if target is specified', async () => {
  const ParentNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      MockRouter,
      props
    );

    return render(
      state.routes.map((route, index) => (
        <React.Activity
          key={route.key}
          mode={index === state.index ? 'visible' : 'hidden'}
        >
          {descriptors[route.key]?.render()}
        </React.Activity>
      ))
    );
  };

  const ChildNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      MockRouter,
      props
    );

    const route = state.routes[state.index];

    if (route == null) {
      return null;
    }

    return render(descriptors[route.key]?.render());
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  await render(
    <BaseNavigationContainer ref={navigation}>
      <ParentNavigator>
        <Screen name="parent-a">
          {() => (
            <ChildNavigator>
              <Screen name="child-a">{() => null}</Screen>
              <Screen name="child-b">{() => null}</Screen>
            </ChildNavigator>
          )}
        </Screen>
        <Screen name="parent-b">{() => null}</Screen>
      </ParentNavigator>
    </BaseNavigationContainer>
  );

  const childKey = navigation.getRootState()?.routes[0]?.state?.key;

  await act(() => navigation.navigate('parent-b'));

  await act(() =>
    navigation.dispatch({
      ...CommonActions.navigate('child-b'),
      target: childKey,
    })
  );

  expect(navigation.getRootState()).toEqual({
    stale: false,
    type: 'test',
    index: 0,
    key: expect.any(String),
    routeNames: ['parent-a', 'parent-b'],
    routes: [
      {
        key: expect.any(String),
        name: 'parent-a',
        state: {
          stale: false,
          type: 'test',
          index: 1,
          key: expect.any(String),
          routeNames: ['child-a', 'child-b'],
          routes: [
            { key: expect.any(String), name: 'child-a' },
            { key: expect.any(String), name: 'child-b' },
          ],
        },
      },
      { key: expect.any(String), name: 'parent-b' },
    ],
  });
});

test('action goes to correct parent navigator if target is specified', async () => {
  function CurrentTestRouter(options: DefaultRouterOptions) {
    const CurrentMockRouter = MockRouter(options);
    const TestRouter: Router<
      NavigationState,
      MockActions | { type: 'REVERSE' }
    > = {
      ...CurrentMockRouter,

      shouldActionChangeFocus() {
        return true;
      },

      getStateForAction(state, action, options) {
        if (action.type === 'REVERSE') {
          return {
            ...state,
            routes: state.routes.slice().reverse(),
          };
        }

        return CurrentMockRouter.getStateForAction(state, action, options);
      },
    };
    return TestRouter;
  }

  const TestNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      CurrentTestRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const TestScreen = (props: any) => {
    React.useEffect(() => {
      props.navigation.dispatch({
        type: 'REVERSE',
        target: props.navigation.getParent().getState().key,
      });
    }, [props.navigation]);

    return null;
  };

  const initialState = {
    stale: false,
    type: 'test',
    index: 1,
    key: '0',
    routeNames: ['foo', 'bar', 'baz'],
    routes: [
      {
        key: 'baz',
        name: 'baz',
        state: {
          stale: false,
          type: 'test',
          index: 0,
          key: '1',
          routeNames: ['qux', 'lex'],
          routes: [
            { key: 'lex', name: 'lex' },
            { key: 'qux', name: 'qux' },
          ],
        },
      },
      { key: 'bar', name: 'bar' },
      { key: 'foo', name: 'foo' },
    ],
  };

  const onStateChange = jest.fn();

  const element = (
    <BaseNavigationContainer
      initialState={initialState}
      onStateChange={onStateChange}
    >
      <TestNavigator>
        <Screen name="foo">{() => null}</Screen>
        <Screen name="bar">{() => null}</Screen>
        <Screen name="baz">
          {() => (
            <TestNavigator>
              <Screen name="qux">{() => null}</Screen>
              <Screen name="lex" component={TestScreen} />
            </TestNavigator>
          )}
        </Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  await render(element);

  expect(onStateChange).toHaveBeenCalledTimes(1);
  expect(onStateChange).toHaveBeenCalledWith({
    stale: false,
    type: 'test',
    index: 1,
    key: expect.any(String),
    routeNames: ['foo', 'bar', 'baz'],
    routes: [
      { key: expect.any(String), name: 'foo' },
      { key: expect.any(String), name: 'bar' },
      {
        key: expect.any(String),
        name: 'baz',
        state: {
          stale: false,
          type: 'test',
          index: 0,
          key: expect.any(String),
          routeNames: ['qux', 'lex'],
          routes: [
            { key: expect.any(String), name: 'lex' },
            { key: expect.any(String), name: 'qux' },
          ],
        },
      },
    ],
  });
});

test('action goes to correct child navigator if target is specified', async () => {
  function CurrentTestRouter(options: DefaultRouterOptions) {
    const CurrentMockRouter = MockRouter(options);
    const TestRouter: Router<
      NavigationState,
      MockActions | { type: 'REVERSE' }
    > = {
      ...CurrentMockRouter,

      shouldActionChangeFocus() {
        return true;
      },

      getStateForAction(state, action, options) {
        if (action.type === 'REVERSE') {
          return {
            ...state,
            routes: state.routes.slice().reverse(),
          };
        }

        return CurrentMockRouter.getStateForAction(state, action, options);
      },
    };
    return TestRouter;
  }

  const TestNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      CurrentTestRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const initialState = {
    stale: false,
    type: 'test',
    index: 0,
    key: '0',
    routeNames: ['foo', 'bar', 'baz'],
    routes: [
      { key: 'foo', name: 'foo' },
      { key: 'bar', name: 'bar' },
      {
        key: 'baz',
        name: 'baz',
        state: {
          stale: false,
          type: 'test',
          index: 0,
          key: '1',
          routeNames: ['qux', 'lex'],
          routes: [
            { key: 'qux', name: 'qux' },
            { key: 'lex', name: 'lex' },
          ],
        },
      },
    ],
  };

  const onStateChange = jest.fn();

  const navigation = createNavigationContainerRef<ParamListBase>();

  const element = (
    <BaseNavigationContainer
      ref={navigation}
      initialState={initialState}
      onStateChange={onStateChange}
    >
      <TestNavigator>
        <Screen name="foo">{() => null}</Screen>
        <Screen name="bar">{() => null}</Screen>
        <Screen name="baz">
          {() => (
            <TestNavigator>
              <Screen name="qux">{() => null}</Screen>
              <Screen name="lex">{() => null}</Screen>
            </TestNavigator>
          )}
        </Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  await render(element);

  await act(() => {
    const target = navigation.getRootState()?.routes[2]?.state?.key;

    if (target === undefined) {
      throw new Error('Expected the child navigator to be initialized.');
    }

    navigation.dispatch({ type: 'REVERSE', target });
  });

  expect(onStateChange).toHaveBeenCalledTimes(1);
  expect(onStateChange).toHaveBeenCalledWith({
    stale: false,
    type: 'test',
    index: 2,
    key: expect.any(String),
    routeNames: ['foo', 'bar', 'baz'],
    routes: [
      { key: expect.any(String), name: 'foo' },
      { key: expect.any(String), name: 'bar' },
      {
        key: expect.any(String),
        name: 'baz',
        state: {
          stale: false,
          type: 'test',
          index: 0,
          key: expect.any(String),
          routeNames: ['qux', 'lex'],
          routes: [
            { key: expect.any(String), name: 'lex' },
            { key: expect.any(String), name: 'qux' },
          ],
        },
      },
    ],
  });
});

test("action doesn't bubble to parent if target is specified", async () => {
  function ParentRouter(options: DefaultRouterOptions) {
    const router = MockRouter(options);
    const parentRouter: Router<
      NavigationState,
      MockActions | { type: 'REVERSE' }
    > = {
      ...router,
      getStateForAction(state, action, options) {
        if (action.type === 'REVERSE') {
          return {
            ...state,
            routes: state.routes.slice().reverse(),
          };
        }

        return router.getStateForAction(state, action, options);
      },
    };

    return parentRouter;
  }

  const ParentNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      ParentRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const ChildNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      MockRouter,
      props
    );

    const route = state.routes[state.index];

    if (route == null) {
      return null;
    }

    return render(descriptors[route.key]?.render());
  };

  const initialState: NavigationState = {
    stale: false,
    type: 'test',
    index: 0,
    key: 'parent',
    routeNames: ['nested', 'sibling'],
    routes: [
      {
        key: 'nested',
        name: 'nested',
        state: {
          stale: false,
          type: 'test',
          index: 0,
          key: 'child',
          routeNames: ['child'],
          routes: [{ key: 'child', name: 'child' }],
        },
      },
      { key: 'sibling', name: 'sibling' },
    ],
  };

  const navigation = createNavigationContainerRef<ParamListBase>();
  const onUnhandledAction = jest.fn();

  await render(
    <BaseNavigationContainer
      ref={navigation}
      initialState={initialState}
      onUnhandledAction={onUnhandledAction}
    >
      <ParentNavigator>
        <Screen name="nested">
          {() => (
            <ChildNavigator>
              <Screen name="child">{() => null}</Screen>
            </ChildNavigator>
          )}
        </Screen>
        <Screen name="sibling">{() => null}</Screen>
      </ParentNavigator>
    </BaseNavigationContainer>
  );

  const stateBeforeAction = navigation.getRootState();

  const target = stateBeforeAction?.routes[0]?.state?.key;

  await act(() => navigation.dispatch({ type: 'REVERSE', target }));

  expect(navigation.getRootState()).toEqual(stateBeforeAction);
  expect(onUnhandledAction).toHaveBeenCalledWith({
    type: 'REVERSE',
    target,
  });

  await act(() => navigation.dispatch({ type: 'REVERSE' }));

  expect(navigation.getRootState()?.routes.map((route) => route.name)).toEqual([
    'sibling',
    'nested',
  ]);
  expect(onUnhandledAction).toHaveBeenCalledTimes(1);
});

test("action doesn't bubble to child if target is specified", async () => {
  const CurrentParentRouter = MockRouter;

  function CurrentChildRouter(options: DefaultRouterOptions) {
    const CurrentMockRouter = MockRouter(options);
    const ChildRouter: Router<
      NavigationState,
      MockActions | { type: 'REVERSE' }
    > = {
      ...CurrentMockRouter,

      shouldActionChangeFocus() {
        return true;
      },

      getStateForAction(state, action, options) {
        if (action.type === 'REVERSE') {
          return {
            ...state,
            routes: state.routes.slice().reverse(),
          };
        }

        return CurrentMockRouter.getStateForAction(state, action, options);
      },
    };
    return ChildRouter;
  }

  const ChildNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      CurrentChildRouter,
      props
    );

    const route = state.routes[state.index];

    if (route == null) {
      return null;
    }

    return render(descriptors[route.key]?.render());
  };

  const ParentNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      CurrentParentRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const TestScreen = (props: any) => {
    React.useEffect(() => {
      props.navigation.dispatch({
        type: 'REVERSE',
        target: props.navigation.getState().key,
      });

      // eslint-disable-next-line @eslint-react/exhaustive-deps
    }, []);

    return null;
  };

  const onStateChange = jest.fn();

  const element = (
    <BaseNavigationContainer onStateChange={onStateChange}>
      <ParentNavigator>
        <Screen name="foo">{() => null}</Screen>
        <Screen name="bar" component={TestScreen} />
        <Screen name="baz">
          {() => (
            <ChildNavigator>
              <Screen name="qux">{() => null}</Screen>
              <Screen name="lex">{() => null}</Screen>
            </ChildNavigator>
          )}
        </Screen>
      </ParentNavigator>
    </BaseNavigationContainer>
  );

  await render(element);

  expect(onStateChange).not.toHaveBeenCalled();
});

test('logs error if no navigator handled the action', async () => {
  const TestRouter = MockRouter;

  const TestNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      TestRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const TestScreen = (props: any) => {
    React.useEffect(() => {
      props.navigation.dispatch({ type: 'UNKNOWN' });

      // eslint-disable-next-line @eslint-react/exhaustive-deps
    }, []);

    return null;
  };

  const initialState = {
    index: 1,
    routes: [
      {
        key: 'baz',
        name: 'baz',
        state: {
          index: 0,
          key: '4',
          routeNames: ['qux', 'lex'],
          routes: [
            { key: 'qux', name: 'qux' },
            { key: 'lex', name: 'lex' },
          ],
        },
      },
      { key: 'bar', name: 'bar' },
    ],
  };

  const element = (
    <BaseNavigationContainer initialState={initialState}>
      <TestNavigator>
        <Screen name="foo">{() => null}</Screen>
        <Screen name="bar" component={TestScreen} />
        <Screen name="baz">
          {() => (
            <TestNavigator>
              <Screen name="qux">{() => null}</Screen>
              <Screen name="lex">{() => null}</Screen>
            </TestNavigator>
          )}
        </Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  const spy = jest.spyOn(console, 'error').mockImplementation(() => {});

  await render(element);

  expect(spy).toHaveBeenCalledTimes(1);
  expect(spy).toHaveBeenCalledWith(
    expect.stringContaining(
      "The action 'UNKNOWN' was not handled by any navigator."
    )
  );
});

test("emits 'beforeRemove' when removing a screen", async () => {
  const TestNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const onBeforeRemove = jest.fn();

  let shouldPrevent = true;
  let shouldContinue = false;

  const TestScreen = (props: any) => {
    React.useEffect(
      () =>
        props.navigation.addListener('beforeRemove', (e: any) => {
          onBeforeRemove();

          if (shouldPrevent) {
            e.preventDefault();

            if (shouldContinue) {
              props.navigation.dispatch(e.data.action);
            }
          }
        }),
      [props.navigation]
    );

    return null;
  };

  const onStateChange = jest.fn();

  const navigation = createNavigationContainerRef<ParamListBase>();

  const element = (
    <BaseNavigationContainer ref={navigation} onStateChange={onStateChange}>
      <TestNavigator>
        <Screen name="foo">{() => null}</Screen>
        <Screen name="bar" component={TestScreen} />
        <Screen name="baz">{() => null}</Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  await render(element);

  await act(() => navigation.navigate('bar'));

  expect(onStateChange).toHaveBeenCalledTimes(1);
  expect(onStateChange).toHaveBeenCalledWith({
    index: 1,
    key: expect.any(String),
    retainedRouteKeys: [],
    routeNames: ['foo', 'bar', 'baz'],
    routes: [
      { key: expect.any(String), name: 'foo' },
      { key: expect.any(String), name: 'bar' },
    ],
    stale: false,
    type: 'stack',
  });

  await act(() => navigation.navigate('baz'));

  expect(onStateChange).toHaveBeenCalledTimes(2);
  expect(onStateChange).toHaveBeenCalledWith({
    index: 2,
    key: expect.any(String),
    retainedRouteKeys: [],
    routeNames: ['foo', 'bar', 'baz'],
    routes: [
      { key: expect.any(String), name: 'foo' },
      { key: expect.any(String), name: 'bar' },
      {
        key: expect.any(String),
        name: 'baz',
      },
    ],
    stale: false,
    type: 'stack',
  });

  await act(() => navigation.dispatch(StackActions.popTo('foo')));

  expect(onStateChange).toHaveBeenCalledTimes(2);
  expect(onBeforeRemove).toHaveBeenCalledTimes(1);

  expect(navigation.getRootState()).toEqual({
    index: 2,
    key: expect.any(String),
    retainedRouteKeys: [],
    routeNames: ['foo', 'bar', 'baz'],
    routes: [
      { key: expect.any(String), name: 'foo' },
      { key: expect.any(String), name: 'bar' },
      { key: expect.any(String), name: 'baz' },
    ],
    stale: false,
    type: 'stack',
  });

  shouldPrevent = false;

  await act(() => navigation.dispatch(StackActions.popTo('foo')));

  expect(onStateChange).toHaveBeenCalledTimes(3);
  expect(onStateChange).toHaveBeenCalledWith({
    index: 0,
    key: expect.any(String),
    retainedRouteKeys: [],
    routeNames: ['foo', 'bar', 'baz'],
    routes: [{ key: expect.any(String), name: 'foo' }],
    stale: false,
    type: 'stack',
  });

  shouldPrevent = true;
  shouldContinue = true;

  await act(() => navigation.navigate('bar'));
  await act(() => navigation.navigate('foo'));

  expect(onStateChange).toHaveBeenCalledTimes(5);
  expect(onStateChange).toHaveBeenCalledWith({
    index: 0,
    key: expect.any(String),
    retainedRouteKeys: [],
    routeNames: ['foo', 'bar', 'baz'],
    routes: [{ key: expect.any(String), name: 'foo' }],
    stale: false,
    type: 'stack',
  });
});

test("emits 'beforeRemove' when removing a child screen", async () => {
  const TestNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const onBeforeRemove = jest.fn();

  let shouldPrevent = true;
  let shouldContinue = false;

  const TestScreen = (props: any) => {
    React.useEffect(
      () =>
        props.navigation.addListener('beforeRemove', (e: any) => {
          onBeforeRemove();

          if (shouldPrevent) {
            e.preventDefault();

            if (shouldContinue) {
              props.navigation.dispatch(e.data.action);
            }
          }
        }),
      [props.navigation]
    );

    return null;
  };

  const onStateChange = jest.fn();

  const navigation = createNavigationContainerRef<ParamListBase>();

  const element = (
    <BaseNavigationContainer ref={navigation} onStateChange={onStateChange}>
      <TestNavigator>
        <Screen name="foo">{() => null}</Screen>
        <Screen name="bar">{() => null}</Screen>
        <Screen name="baz">
          {() => (
            <TestNavigator>
              <Screen name="qux" component={TestScreen} />
              <Screen name="lex">{() => null}</Screen>
            </TestNavigator>
          )}
        </Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  await render(element);

  await act(() => navigation.navigate('bar'));

  expect(onStateChange).toHaveBeenCalledTimes(1);
  expect(onStateChange).toHaveBeenCalledWith({
    index: 1,
    key: expect.any(String),
    retainedRouteKeys: [],
    routeNames: ['foo', 'bar', 'baz'],
    routes: [
      { key: expect.any(String), name: 'foo' },
      { key: expect.any(String), name: 'bar' },
    ],
    stale: false,
    type: 'stack',
  });

  await act(() => navigation.navigate('baz'));

  expect(onStateChange).toHaveBeenCalledTimes(2);
  expect(onStateChange).toHaveBeenCalledWith({
    index: 2,
    key: expect.any(String),
    retainedRouteKeys: [],
    routeNames: ['foo', 'bar', 'baz'],
    routes: [
      { key: expect.any(String), name: 'foo' },
      { key: expect.any(String), name: 'bar' },
      {
        key: expect.any(String),
        name: 'baz',
        state: {
          index: 0,
          key: expect.any(String),
          retainedRouteKeys: [],
          routeNames: ['qux', 'lex'],
          routes: [{ key: expect.any(String), name: 'qux' }],
          stale: false,
          type: 'stack',
        },
      },
    ],
    stale: false,
    type: 'stack',
  });

  await act(() => navigation.dispatch(StackActions.popTo('foo')));

  expect(onStateChange).toHaveBeenCalledTimes(2);
  expect(onBeforeRemove).toHaveBeenCalledTimes(1);

  expect(navigation.getRootState()).toEqual({
    index: 2,
    key: expect.any(String),
    retainedRouteKeys: [],
    routeNames: ['foo', 'bar', 'baz'],
    routes: [
      { key: expect.any(String), name: 'foo' },
      { key: expect.any(String), name: 'bar' },
      {
        key: expect.any(String),
        name: 'baz',
        state: {
          index: 0,
          key: expect.any(String),
          retainedRouteKeys: [],
          routeNames: ['qux', 'lex'],
          routes: [{ key: expect.any(String), name: 'qux' }],
          stale: false,
          type: 'stack',
        },
      },
    ],
    stale: false,
    type: 'stack',
  });

  shouldPrevent = false;

  await act(() => navigation.dispatch(StackActions.popTo('foo')));

  expect(onStateChange).toHaveBeenCalledTimes(3);
  expect(onStateChange).toHaveBeenCalledWith({
    index: 0,
    key: expect.any(String),
    retainedRouteKeys: [],
    routeNames: ['foo', 'bar', 'baz'],
    routes: [{ key: expect.any(String), name: 'foo' }],
    stale: false,
    type: 'stack',
  });

  shouldPrevent = true;
  shouldContinue = true;

  await act(() => navigation.navigate('bar'));
  await act(() => navigation.navigate('foo'));

  expect(onStateChange).toHaveBeenCalledTimes(5);
  expect(onStateChange).toHaveBeenCalledWith({
    index: 0,
    key: expect.any(String),
    retainedRouteKeys: [],
    routeNames: ['foo', 'bar', 'baz'],
    routes: [{ key: expect.any(String), name: 'foo' }],
    stale: false,
    type: 'stack',
  });
});

test("emits 'beforeRemove' when removing a grand child screen", async () => {
  const TestNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const onBeforeRemove = jest.fn();

  let shouldPrevent = true;
  let shouldContinue = false;

  const TestScreen = (props: any) => {
    React.useEffect(
      () =>
        props.navigation.addListener('beforeRemove', (e: any) => {
          onBeforeRemove();

          if (shouldPrevent) {
            e.preventDefault();

            if (shouldContinue) {
              props.navigation.dispatch(e.data.action);
            }
          }
        }),
      [props.navigation]
    );

    return null;
  };

  const onStateChange = jest.fn();

  const navigation = createNavigationContainerRef<ParamListBase>();

  const element = (
    <BaseNavigationContainer ref={navigation} onStateChange={onStateChange}>
      <TestNavigator>
        <Screen name="foo">{() => null}</Screen>
        <Screen name="bar">{() => null}</Screen>
        <Screen name="baz">
          {() => (
            <TestNavigator>
              <Screen name="qux">
                {() => (
                  <TestNavigator>
                    <Screen name="lex" component={TestScreen} />
                  </TestNavigator>
                )}
              </Screen>
            </TestNavigator>
          )}
        </Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  await render(element);

  await act(() => navigation.navigate('bar'));

  expect(onStateChange).toHaveBeenCalledTimes(1);
  expect(onStateChange).toHaveBeenCalledWith({
    index: 1,
    key: expect.any(String),
    retainedRouteKeys: [],
    routeNames: ['foo', 'bar', 'baz'],
    routes: [
      { key: expect.any(String), name: 'foo' },
      { key: expect.any(String), name: 'bar' },
    ],
    stale: false,
    type: 'stack',
  });

  await act(() => navigation.navigate('baz'));

  expect(onStateChange).toHaveBeenCalledTimes(2);
  expect(onStateChange).toHaveBeenCalledWith({
    index: 2,
    key: expect.any(String),
    retainedRouteKeys: [],
    routeNames: ['foo', 'bar', 'baz'],
    routes: [
      { key: expect.any(String), name: 'foo' },
      { key: expect.any(String), name: 'bar' },
      {
        key: expect.any(String),
        name: 'baz',
        state: {
          index: 0,
          key: expect.any(String),
          retainedRouteKeys: [],
          routeNames: ['qux'],
          routes: [
            {
              key: expect.any(String),
              name: 'qux',
              state: {
                index: 0,
                key: expect.any(String),
                retainedRouteKeys: [],
                routeNames: ['lex'],
                routes: [{ key: expect.any(String), name: 'lex' }],
                stale: false,
                type: 'stack',
              },
            },
          ],
          stale: false,
          type: 'stack',
        },
      },
    ],
    stale: false,
    type: 'stack',
  });

  await act(() => navigation.dispatch(StackActions.popTo('foo')));

  expect(onStateChange).toHaveBeenCalledTimes(2);
  expect(onBeforeRemove).toHaveBeenCalledTimes(1);

  expect(navigation.getRootState()).toEqual({
    index: 2,
    key: expect.any(String),
    retainedRouteKeys: [],
    routeNames: ['foo', 'bar', 'baz'],
    routes: [
      { key: expect.any(String), name: 'foo' },
      { key: expect.any(String), name: 'bar' },
      {
        key: expect.any(String),
        name: 'baz',
        state: {
          index: 0,
          key: expect.any(String),
          retainedRouteKeys: [],
          routeNames: ['qux'],
          routes: [
            {
              key: expect.any(String),
              name: 'qux',
              state: {
                index: 0,
                key: expect.any(String),
                retainedRouteKeys: [],
                routeNames: ['lex'],
                routes: [{ key: expect.any(String), name: 'lex' }],
                stale: false,
                type: 'stack',
              },
            },
          ],
          stale: false,
          type: 'stack',
        },
      },
    ],
    stale: false,
    type: 'stack',
  });

  shouldPrevent = false;

  await act(() => navigation.dispatch(StackActions.popTo('foo')));

  expect(onStateChange).toHaveBeenCalledTimes(3);
  expect(onStateChange).toHaveBeenCalledWith({
    index: 0,
    key: expect.any(String),
    retainedRouteKeys: [],
    routeNames: ['foo', 'bar', 'baz'],
    routes: [{ key: expect.any(String), name: 'foo' }],
    stale: false,
    type: 'stack',
  });

  shouldPrevent = true;
  shouldContinue = true;

  await act(() => navigation.navigate('bar'));
  await act(() => navigation.navigate('foo'));

  expect(onStateChange).toHaveBeenCalledTimes(5);
  expect(onStateChange).toHaveBeenCalledWith({
    index: 0,
    key: expect.any(String),
    retainedRouteKeys: [],
    routeNames: ['foo', 'bar', 'baz'],
    routes: [{ key: expect.any(String), name: 'foo' }],
    stale: false,
    type: 'stack',
  });
});

test("emits 'beforeRemove' for multiple removed screens in reverse order", async () => {
  const TestNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const onBeforeRemove = {
    bar: jest.fn(),
    baz: jest.fn(),
    lex: jest.fn(),
  };

  const shouldPrevent = {
    bar: true,
    baz: true,
    lex: true,
  };

  const TestScreen = (props: any) => {
    React.useEffect(
      () =>
        props.navigation.addListener('beforeRemove', (e: any) => {
          // @ts-expect-error: we should have the required mocks
          onBeforeRemove[props.route.name]();
          e.preventDefault();

          // @ts-expect-error: we should have the required properties
          if (!shouldPrevent[props.route.name]) {
            props.navigation.dispatch(e.data.action);
          }
        }),
      [props.navigation, props.route.name]
    );

    return null;
  };

  const onStateChange = jest.fn();

  const navigation = createNavigationContainerRef<ParamListBase>();

  const element = (
    <BaseNavigationContainer ref={navigation} onStateChange={onStateChange}>
      <TestNavigator>
        <Screen name="foo">{() => null}</Screen>
        <Screen name="bar" component={TestScreen} />
        <Screen name="baz" component={TestScreen} />
        <Screen name="bax">
          {() => (
            <TestNavigator>
              <Screen name="qux">
                {() => (
                  <TestNavigator>
                    <Screen name="lex" component={TestScreen} />
                  </TestNavigator>
                )}
              </Screen>
            </TestNavigator>
          )}
        </Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  await render(element);

  await act(() => {
    navigation.navigate('bar');
    navigation.navigate('baz');
    navigation.navigate('bax');
  });

  const preventedState = navigation.getRootState();

  expect(preventedState).toEqual({
    index: 3,
    key: expect.any(String),
    retainedRouteKeys: [],
    routeNames: ['foo', 'bar', 'baz', 'bax'],
    routes: [
      { key: expect.any(String), name: 'foo' },
      { key: expect.any(String), name: 'bar' },
      { key: expect.any(String), name: 'baz' },
      {
        key: expect.any(String),
        name: 'bax',
        state: {
          index: 0,
          key: expect.any(String),
          retainedRouteKeys: [],
          routeNames: ['qux'],
          routes: [
            {
              key: expect.any(String),
              name: 'qux',
              state: {
                index: 0,
                key: expect.any(String),
                retainedRouteKeys: [],
                routeNames: ['lex'],
                routes: [{ key: expect.any(String), name: 'lex' }],
                stale: false,
                type: 'stack',
              },
            },
          ],
          stale: false,
          type: 'stack',
        },
      },
    ],
    stale: false,
    type: 'stack',
  });

  expect(onStateChange).toHaveBeenCalledTimes(1);
  expect(onStateChange).toHaveBeenCalledWith(preventedState);

  await act(() => navigation.dispatch(StackActions.popTo('foo')));

  expect(onStateChange).toHaveBeenCalledTimes(1);
  expect(onBeforeRemove.lex).toHaveBeenCalledTimes(1);

  expect(navigation.getRootState()).toEqual(preventedState);

  shouldPrevent.lex = false;

  await act(() => navigation.dispatch(StackActions.popTo('foo')));

  expect(onStateChange).toHaveBeenCalledTimes(1);
  expect(onBeforeRemove.baz).toHaveBeenCalledTimes(1);

  expect(navigation.getRootState()).toEqual(preventedState);

  shouldPrevent.baz = false;

  await act(() => navigation.dispatch(StackActions.popTo('foo')));

  expect(onStateChange).toHaveBeenCalledTimes(1);
  expect(onBeforeRemove.bar).toHaveBeenCalledTimes(1);

  expect(navigation.getRootState()).toEqual(preventedState);

  shouldPrevent.bar = false;

  await act(() => navigation.dispatch(StackActions.popTo('foo')));

  expect(onStateChange).toHaveBeenCalledTimes(2);
  expect(onStateChange).toHaveBeenCalledWith({
    index: 0,
    key: expect.any(String),
    retainedRouteKeys: [],
    routeNames: ['foo', 'bar', 'baz', 'bax'],
    routes: [{ key: expect.any(String), name: 'foo' }],
    stale: false,
    type: 'stack',
  });
});

test("emits 'beforeRemove' when resetRoot removes a child screen", async () => {
  const TestNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const onBeforeRemove = jest.fn();

  let shouldPrevent = true;

  const shouldContinue = false;

  const TestScreen = (props: any) => {
    React.useEffect(
      () =>
        props.navigation.addListener('beforeRemove', (e: any) => {
          onBeforeRemove();

          if (shouldPrevent) {
            e.preventDefault();

            if (shouldContinue) {
              props.navigation.dispatch(e.data.action);
            }
          }
        }),
      [props.navigation]
    );

    return null;
  };

  const onStateChange = jest.fn();

  const navigation = createNavigationContainerRef<ParamListBase>();

  const element = (
    <BaseNavigationContainer ref={navigation} onStateChange={onStateChange}>
      <TestNavigator>
        <Screen name="foo">{() => null}</Screen>
        <Screen name="bar">{() => null}</Screen>
        <Screen name="baz">
          {() => (
            <TestNavigator>
              <Screen name="qux" component={TestScreen} />
              <Screen name="lex">{() => null}</Screen>
            </TestNavigator>
          )}
        </Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  await render(element);

  await act(() => navigation.navigate('baz'));

  expect(onStateChange).toHaveBeenCalledTimes(1);
  expect(onStateChange).toHaveBeenCalledWith({
    index: 1,
    key: expect.any(String),
    retainedRouteKeys: [],
    routeNames: ['foo', 'bar', 'baz'],
    routes: [
      { key: expect.any(String), name: 'foo' },
      {
        key: expect.any(String),
        name: 'baz',
        state: {
          index: 0,
          key: expect.any(String),
          retainedRouteKeys: [],
          routeNames: ['qux', 'lex'],
          routes: [{ key: expect.any(String), name: 'qux' }],
          stale: false,
          type: 'stack',
        },
      },
    ],
    stale: false,
    type: 'stack',
  });

  await act(() => {
    const state = navigation.getRootState();

    if (state === undefined) {
      throw new Error('Expected navigation state to be initialized.');
    }

    navigation.resetRoot({
      ...state,
      index: 0,
      routes: state.routes.slice(0, 1),
    });
  });

  expect(onStateChange).toHaveBeenCalledTimes(1);
  expect(onBeforeRemove).toHaveBeenCalledTimes(1);

  expect(navigation.getRootState()).toEqual({
    index: 1,
    key: expect.any(String),
    retainedRouteKeys: [],
    routeNames: ['foo', 'bar', 'baz'],
    routes: [
      { key: expect.any(String), name: 'foo' },
      {
        key: expect.any(String),
        name: 'baz',
        state: {
          index: 0,
          key: expect.any(String),
          retainedRouteKeys: [],
          routeNames: ['qux', 'lex'],
          routes: [{ key: expect.any(String), name: 'qux' }],
          stale: false,
          type: 'stack',
        },
      },
    ],
    stale: false,
    type: 'stack',
  });

  shouldPrevent = false;

  await act(() => {
    const state = navigation.getRootState();

    if (state === undefined) {
      throw new Error('Expected navigation state to be initialized.');
    }

    navigation.resetRoot({
      ...state,
      index: 0,
      routes: state.routes.slice(0, 1),
    });
  });

  expect(onStateChange).toHaveBeenCalledTimes(2);
  expect(onStateChange).toHaveBeenCalledWith({
    index: 0,
    key: expect.any(String),
    routeNames: ['foo', 'bar', 'baz'],
    routes: [{ key: expect.any(String), name: 'foo' }],
    retainedRouteKeys: [],
    stale: false,
    type: 'stack',
  });
});

test.each(['reset action', 'resetRoot'])(
  "emits 'beforeRemove' for removed and updated routes in reverse order from %s",
  async (action) => {
    const TestNavigator = (props: any) => {
      const { state, descriptors, render } = useNavigationBuilder(
        StackRouter,
        props
      );

      return render(
        state.routes.map((route) => descriptors[route.key]?.render())
      );
    };

    const calls: string[] = [];

    const TestScreen = (props: any) => {
      React.useEffect(
        () =>
          props.navigation.addListener('beforeRemove', () => {
            calls.push(props.route.name);
          }),
        [props.navigation, props.route.name]
      );

      return null;
    };

    const navigation = createNavigationContainerRef<ParamListBase>();

    await render(
      <BaseNavigationContainer
        ref={navigation}
        initialState={{
          index: 2,
          routes: [
            { name: 'foo' },
            { name: 'bar' },
            {
              name: 'baz',
              state: { index: 1, routes: [{ name: 'qux' }, { name: 'lex' }] },
            },
          ],
        }}
      >
        <TestNavigator>
          <Screen name="foo">{() => null}</Screen>
          <Screen name="bar" component={TestScreen} />
          <Screen name="baz">
            {() => (
              <TestNavigator>
                <Screen name="qux">{() => null}</Screen>
                <Screen name="lex" component={TestScreen} />
              </TestNavigator>
            )}
          </Screen>
        </TestNavigator>
      </BaseNavigationContainer>
    );

    const state = navigation.getRootState();

    if (state == null) {
      throw new Error('Expected navigation state to be available.');
    }

    const nextState = {
      ...state,
      index: 1,
      routes: state.routes
        .filter((route) => route.name !== 'bar')
        .map((route) =>
          route.name === 'baz'
            ? {
                ...route,
                state:
                  route.state && route.state.stale === false
                    ? {
                        ...route.state,
                        index: 0,
                        routes: route.state.routes.filter(
                          (r) => r.name !== 'lex'
                        ),
                      }
                    : undefined,
              }
            : route
        ),
    };

    await act(() =>
      action === 'reset action'
        ? navigation.dispatch(CommonActions.reset(nextState))
        : navigation.resetRoot(nextState)
    );

    expect(calls).toEqual(['lex', 'bar']);

    expect(navigation.getRootState()).toEqual(nextState);
  }
);

test.each(['reset action', 'resetRoot'])(
  "emits 'beforeRemove' for a nested route removed by %s when parent route key is the same",
  async (action) => {
    const TestNavigator = (props: any) => {
      const { state, descriptors, render } = useNavigationBuilder(
        StackRouter,
        props
      );

      return render(
        state.routes.map((route) => descriptors[route.key]?.render())
      );
    };

    const onBeforeRemove = jest.fn();
    let shouldPrevent = true;

    const TestScreen = (props: any) => {
      React.useEffect(
        () =>
          props.navigation.addListener('beforeRemove', (e: any) => {
            onBeforeRemove();

            if (shouldPrevent) {
              e.preventDefault();
            }
          }),
        [props.navigation]
      );

      return null;
    };

    const navigation = createNavigationContainerRef<ParamListBase>();

    await render(
      <BaseNavigationContainer
        ref={navigation}
        initialState={{
          index: 1,
          routes: [
            { name: 'foo' },
            {
              name: 'baz',
              state: { index: 1, routes: [{ name: 'qux' }, { name: 'lex' }] },
            },
          ],
        }}
      >
        <TestNavigator>
          <Screen name="foo">{() => null}</Screen>
          <Screen name="baz">
            {() => (
              <TestNavigator>
                <Screen name="qux">{() => null}</Screen>
                <Screen name="lex" component={TestScreen} />
              </TestNavigator>
            )}
          </Screen>
        </TestNavigator>
      </BaseNavigationContainer>
    );

    const state = navigation.getRootState();

    if (state == null) {
      throw new Error('Expected navigation state to be available.');
    }

    const nextState: NavigationState = {
      ...state,
      routes: state.routes.map((route) =>
        route.name === 'baz'
          ? {
              ...route,
              state:
                route.state && route.state.stale === false
                  ? {
                      ...route.state,
                      index: 0,
                      routes: route.state.routes.filter(
                        (r) => r.name !== 'lex'
                      ),
                    }
                  : undefined,
            }
          : route
      ),
    };

    await act(() =>
      action === 'reset action'
        ? navigation.dispatch(CommonActions.reset(nextState))
        : navigation.resetRoot(nextState)
    );

    expect(onBeforeRemove).toHaveBeenCalledTimes(1);

    expect(navigation.getRootState()).toEqual(state);

    shouldPrevent = false;

    await act(() =>
      action === 'reset action'
        ? navigation.dispatch(CommonActions.reset(nextState))
        : navigation.resetRoot(nextState)
    );

    expect(onBeforeRemove).toHaveBeenCalledTimes(2);

    expect(navigation.getRootState()).toEqual(nextState);
  }
);

test.each(['reset action', 'resetRoot'])(
  "doesn't emit 'beforeRemove' when %s keeps the nested screen",
  async (action) => {
    const TestNavigator = (props: any) => {
      const { state, descriptors, render } = useNavigationBuilder(
        StackRouter,
        props
      );

      return render(
        state.routes.map((route) => descriptors[route.key]?.render())
      );
    };

    const onBeforeRemove = jest.fn();

    const TestScreen = (props: any) => {
      React.useEffect(
        () =>
          props.navigation.addListener('beforeRemove', (e: any) => {
            onBeforeRemove();
            e.preventDefault();
          }),
        [props.navigation]
      );

      return null;
    };

    const navigation = createNavigationContainerRef<ParamListBase>();

    await render(
      <BaseNavigationContainer
        ref={navigation}
        initialState={{
          index: 1,
          routes: [
            { name: 'foo' },
            {
              name: 'baz',
              state: { index: 1, routes: [{ name: 'qux' }, { name: 'lex' }] },
            },
          ],
        }}
      >
        <TestNavigator>
          <Screen name="foo">{() => null}</Screen>
          <Screen name="baz">
            {() => (
              <TestNavigator>
                <Screen name="qux" component={TestScreen} />
                <Screen name="lex">{() => null}</Screen>
              </TestNavigator>
            )}
          </Screen>
        </TestNavigator>
      </BaseNavigationContainer>
    );

    const state = navigation.getRootState();

    if (state == null) {
      throw new Error('Expected navigation state to be available.');
    }

    const nextState: NavigationState = {
      ...state,
      routes: state.routes.map((route) =>
        route.name === 'baz'
          ? {
              ...route,
              state:
                route.state && route.state.stale === false
                  ? {
                      ...route.state,
                      index: 0,
                      routes: route.state.routes.filter(
                        (r) => r.name !== 'lex'
                      ),
                    }
                  : undefined,
            }
          : route
      ),
    };

    await act(() =>
      action === 'reset action'
        ? navigation.dispatch(CommonActions.reset(nextState))
        : navigation.resetRoot(nextState)
    );

    expect(onBeforeRemove).not.toHaveBeenCalled();

    expect(navigation.getRootState()).toEqual(nextState);
  }
);

test.each(['reset action', 'resetRoot'])(
  "doesn't emit 'beforeRemove' when %s changes nested index without removing the route",
  async (action) => {
    const TestNavigator = (props: any) => {
      const { state, descriptors, render } = useNavigationBuilder(
        StackRouter,
        props
      );

      return render(
        state.routes.map((route) => descriptors[route.key]?.render())
      );
    };

    const TestTabNavigator = (props: any) => {
      const { state, descriptors, render } = useNavigationBuilder(
        TabRouter,
        props
      );

      return render(
        state.routes.map((route) => descriptors[route.key]?.render())
      );
    };

    const onBeforeRemove = jest.fn();

    const TestScreen = (props: any) => {
      React.useEffect(
        () =>
          props.navigation.addListener('beforeRemove', (e: any) => {
            onBeforeRemove();
            e.preventDefault();
          }),
        [props.navigation]
      );

      return null;
    };

    const navigation = createNavigationContainerRef<ParamListBase>();

    await render(
      <BaseNavigationContainer
        ref={navigation}
        initialState={{
          index: 1,
          routes: [
            { name: 'foo' },
            {
              name: 'baz',
              state: { index: 0, routes: [{ name: 'tabA' }, { name: 'tabB' }] },
            },
          ],
        }}
      >
        <TestNavigator>
          <Screen name="foo">{() => null}</Screen>
          <Screen name="baz">
            {() => (
              <TestTabNavigator>
                <Screen name="tabA" component={TestScreen} />
                <Screen name="tabB">{() => null}</Screen>
              </TestTabNavigator>
            )}
          </Screen>
        </TestNavigator>
      </BaseNavigationContainer>
    );

    const nextState = navigation.getRootState();

    if (nextState == null) {
      throw new Error('Expected navigation state to be available.');
    }

    await act(() => navigation.navigate('tabB'));

    await act(() =>
      action === 'reset action'
        ? navigation.dispatch(CommonActions.reset(nextState))
        : navigation.resetRoot(nextState)
    );

    expect(onBeforeRemove).not.toHaveBeenCalled();

    expect(navigation.getRootState()).toEqual(nextState);
  }
);

test.each(['reset action', 'resetRoot'])(
  "emits 'beforeRemove' for a deeply nested route removed from nested state by %s",
  async (action) => {
    const TestNavigator = (props: any) => {
      const { state, descriptors, render } = useNavigationBuilder(
        StackRouter,
        props
      );

      return render(
        state.routes.map((route) => descriptors[route.key]?.render())
      );
    };

    const onBeforeRemove = jest.fn();

    const TestScreen = (props: any) => {
      React.useEffect(
        () =>
          props.navigation.addListener('beforeRemove', (e: any) => {
            onBeforeRemove();
            e.preventDefault();
          }),
        [props.navigation]
      );

      return null;
    };

    const navigation = createNavigationContainerRef<ParamListBase>();

    await render(
      <BaseNavigationContainer
        ref={navigation}
        initialState={{
          index: 1,
          routes: [
            { name: 'foo' },
            {
              name: 'baz',
              state: {
                index: 0,
                routes: [
                  {
                    name: 'qux',
                    state: {
                      index: 1,
                      routes: [{ name: 'lex' }, { name: 'pax' }],
                    },
                  },
                ],
              },
            },
          ],
        }}
      >
        <TestNavigator>
          <Screen name="foo">{() => null}</Screen>
          <Screen name="baz">
            {() => (
              <TestNavigator>
                <Screen name="qux">
                  {() => (
                    <TestNavigator>
                      <Screen name="lex">{() => null}</Screen>
                      <Screen name="pax" component={TestScreen} />
                    </TestNavigator>
                  )}
                </Screen>
              </TestNavigator>
            )}
          </Screen>
        </TestNavigator>
      </BaseNavigationContainer>
    );

    const state = navigation.getRootState();

    if (state == null) {
      throw new Error('Expected navigation state to be available.');
    }

    const nextState: NavigationState = {
      ...state,
      routes: state.routes.map((route) =>
        route.name === 'baz'
          ? {
              ...route,
              state:
                route.state && route.state.stale === false
                  ? {
                      ...route.state,
                      routes: route.state.routes.map((r) =>
                        r.name === 'qux'
                          ? {
                              ...r,
                              state:
                                r.state && r.state.stale === false
                                  ? {
                                      ...r.state,
                                      index: 0,
                                      routes: r.state.routes.filter(
                                        (child) => child.name !== 'pax'
                                      ),
                                    }
                                  : undefined,
                            }
                          : r
                      ),
                    }
                  : undefined,
            }
          : route
      ),
    };

    await act(() =>
      action === 'reset action'
        ? navigation.dispatch(CommonActions.reset(nextState))
        : navigation.resetRoot(nextState)
    );

    expect(onBeforeRemove).toHaveBeenCalledTimes(1);

    expect(navigation.getRootState()).toEqual(state);
  }
);

test.each(['reset action', 'resetRoot'])(
  "emits 'beforeRemove' for multiple nested routes removed from nested state by %s",
  async (action) => {
    const TestNavigator = (props: any) => {
      const { state, descriptors, render } = useNavigationBuilder(
        StackRouter,
        props
      );

      return render(
        state.routes.map((route) => descriptors[route.key]?.render())
      );
    };

    const onBeforeRemove = {
      lex1: jest.fn(),
      lex2: jest.fn(),
    };

    const shouldPrevent = {
      lex1: true,
      lex2: true,
    };

    const TestScreen = (props: any) => {
      React.useEffect(
        () =>
          props.navigation.addListener('beforeRemove', (e: any) => {
            if (props.route.name === 'lex1') {
              onBeforeRemove.lex1();

              if (shouldPrevent.lex1) {
                e.preventDefault();
              }
            }

            if (props.route.name === 'lex2') {
              onBeforeRemove.lex2();

              if (shouldPrevent.lex2) {
                e.preventDefault();
              }
            }
          }),
        [props.navigation, props.route.name]
      );

      return null;
    };

    const navigation = createNavigationContainerRef<ParamListBase>();

    await render(
      <BaseNavigationContainer
        ref={navigation}
        initialState={{
          index: 2,
          routes: [
            { name: 'foo' },
            {
              name: 'baz1',
              state: { index: 1, routes: [{ name: 'qux1' }, { name: 'lex1' }] },
            },
            {
              name: 'baz2',
              state: { index: 1, routes: [{ name: 'qux2' }, { name: 'lex2' }] },
            },
          ],
        }}
      >
        <TestNavigator>
          <Screen name="foo">{() => null}</Screen>
          <Screen name="baz1">
            {() => (
              <TestNavigator>
                <Screen name="qux1">{() => null}</Screen>
                <Screen name="lex1" component={TestScreen} />
              </TestNavigator>
            )}
          </Screen>
          <Screen name="baz2">
            {() => (
              <TestNavigator>
                <Screen name="qux2">{() => null}</Screen>
                <Screen name="lex2" component={TestScreen} />
              </TestNavigator>
            )}
          </Screen>
        </TestNavigator>
      </BaseNavigationContainer>
    );

    const state = navigation.getRootState();

    if (state == null) {
      throw new Error('Expected navigation state to be available.');
    }

    const nextState: NavigationState = {
      ...state,
      routes: state.routes.map((route) => {
        if (route.state?.stale !== false) {
          return route;
        }

        return {
          ...route,
          state: {
            ...route.state,
            index: 0,
            routes: route.state.routes.filter(
              (child) => child.name !== 'lex1' && child.name !== 'lex2'
            ),
          },
        };
      }),
    };

    await act(() =>
      action === 'reset action'
        ? navigation.dispatch(CommonActions.reset(nextState))
        : navigation.resetRoot(nextState)
    );

    expect(onBeforeRemove.lex2).toHaveBeenCalledTimes(1);
    expect(onBeforeRemove.lex1).not.toHaveBeenCalled();

    expect(navigation.getRootState()).toEqual(state);

    shouldPrevent.lex2 = false;

    await act(() =>
      action === 'reset action'
        ? navigation.dispatch(CommonActions.reset(nextState))
        : navigation.resetRoot(nextState)
    );

    expect(onBeforeRemove.lex2).toHaveBeenCalledTimes(2);
    expect(onBeforeRemove.lex1).toHaveBeenCalledTimes(1);

    expect(navigation.getRootState()).toEqual(state);

    shouldPrevent.lex1 = false;

    await act(() =>
      action === 'reset action'
        ? navigation.dispatch(CommonActions.reset(nextState))
        : navigation.resetRoot(nextState)
    );

    expect(onBeforeRemove.lex2).toHaveBeenCalledTimes(3);
    expect(onBeforeRemove.lex1).toHaveBeenCalledTimes(2);

    expect(navigation.getRootState()).toEqual(nextState);
  }
);

test.each(['reset action', 'resetRoot'])(
  "emits 'beforeRemove' with stale state from %s when route key is omitted",
  async (action) => {
    const TestNavigator = (props: any) => {
      const { state, descriptors, render } = useNavigationBuilder(
        StackRouter,
        props
      );

      return render(
        state.routes.map((route) => descriptors[route.key]?.render())
      );
    };

    const onBeforeRemove = jest.fn();

    const TestScreen = (props: any) => {
      React.useEffect(
        () =>
          props.navigation.addListener('beforeRemove', (e: any) => {
            onBeforeRemove();
            e.preventDefault();
          }),
        [props.navigation]
      );

      return null;
    };

    const navigation = createNavigationContainerRef<ParamListBase>();

    await render(
      <BaseNavigationContainer
        ref={navigation}
        initialState={{
          index: 1,
          routes: [
            { name: 'foo' },
            {
              name: 'baz',
              state: { index: 1, routes: [{ name: 'qux' }, { name: 'lex' }] },
            },
          ],
        }}
      >
        <TestNavigator>
          <Screen name="foo">{() => null}</Screen>
          <Screen name="baz">
            {() => (
              <TestNavigator>
                <Screen name="qux" component={TestScreen} />
                <Screen name="lex">{() => null}</Screen>
              </TestNavigator>
            )}
          </Screen>
        </TestNavigator>
      </BaseNavigationContainer>
    );

    const state = navigation.getRootState();

    if (state == null) {
      throw new Error('Expected navigation state to be available.');
    }

    const nextState: PartialState<NavigationState> = {
      index: state.index,
      routes: state.routes.map((route) =>
        route.name === 'baz'
          ? {
              name: route.name,
              key: route.key,
              state: {
                stale: true,
                index: 0,
                routes: [{ name: 'qux' }],
              },
            }
          : { name: route.name, key: route.key }
      ),
    };

    await act(() =>
      action === 'reset action'
        ? navigation.dispatch(CommonActions.reset(nextState))
        : navigation.resetRoot(nextState)
    );

    expect(onBeforeRemove).toHaveBeenCalledTimes(1);

    expect(navigation.getRootState()).toEqual(state);
  }
);

test.each(['reset action', 'resetRoot'])(
  "doesn't emit 'beforeRemove' with stale state from %s when the route keeps the same key",
  async (action) => {
    const TestNavigator = (props: any) => {
      const { state, descriptors, render } = useNavigationBuilder(
        StackRouter,
        props
      );

      return render(
        state.routes.map((route) => descriptors[route.key]?.render())
      );
    };

    const onBeforeRemove = jest.fn();

    const TestScreen = (props: any) => {
      React.useEffect(
        () =>
          props.navigation.addListener('beforeRemove', (e: any) => {
            onBeforeRemove();
            e.preventDefault();
          }),
        [props.navigation]
      );

      return null;
    };

    const navigation = createNavigationContainerRef<ParamListBase>();

    await render(
      <BaseNavigationContainer
        ref={navigation}
        initialState={{
          index: 1,
          routes: [
            { name: 'foo' },
            {
              name: 'baz',
              state: { index: 1, routes: [{ name: 'qux' }, { name: 'lex' }] },
            },
          ],
        }}
      >
        <TestNavigator>
          <Screen name="foo">{() => null}</Screen>
          <Screen name="baz">
            {() => (
              <TestNavigator>
                <Screen name="qux" component={TestScreen} />
                <Screen name="lex">{() => null}</Screen>
              </TestNavigator>
            )}
          </Screen>
        </TestNavigator>
      </BaseNavigationContainer>
    );

    const state = navigation.getRootState();

    if (state == null) {
      throw new Error('Expected navigation state to be available.');
    }

    const nextState: PartialState<NavigationState> = {
      index: state.index,
      routes: state.routes.map((route) =>
        route.name === 'baz'
          ? {
              name: route.name,
              key: route.key,
              state: {
                stale: true,
                index: 0,
                routes:
                  route.state && route.state.stale === false
                    ? route.state.routes
                        .filter((r) => r.name === 'qux')
                        .map((r) => ({ name: r.name, key: r.key }))
                    : [],
              },
            }
          : { name: route.name, key: route.key }
      ),
    };

    await act(() =>
      action === 'reset action'
        ? navigation.dispatch(CommonActions.reset(nextState))
        : navigation.resetRoot(nextState)
    );

    expect(onBeforeRemove).not.toHaveBeenCalled();

    expect(
      navigation.getRootState()?.routes.find((route) => route.name === 'baz')
        ?.state?.routes
    ).toEqual(
      nextState.routes.find((route) => route.name === 'baz')?.state?.routes
    );
  }
);

test.each(['reset action', 'resetRoot'])(
  "emits 'beforeRemove' with stale state from %s when route is omitted",
  async (action) => {
    const TestNavigator = (props: any) => {
      const { state, descriptors, render } = useNavigationBuilder(
        StackRouter,
        props
      );

      return render(
        state.routes.map((route) => descriptors[route.key]?.render())
      );
    };

    const onBeforeRemove = jest.fn();

    const TestScreen = (props: any) => {
      React.useEffect(
        () =>
          props.navigation.addListener('beforeRemove', (e: any) => {
            onBeforeRemove();
            e.preventDefault();
          }),
        [props.navigation]
      );

      return null;
    };

    const navigation = createNavigationContainerRef<ParamListBase>();

    await render(
      <BaseNavigationContainer
        ref={navigation}
        initialState={{
          index: 1,
          routes: [
            { name: 'foo' },
            {
              name: 'baz',
              state: { index: 1, routes: [{ name: 'qux' }, { name: 'lex' }] },
            },
          ],
        }}
      >
        <TestNavigator>
          <Screen name="foo">{() => null}</Screen>
          <Screen name="baz">
            {() => (
              <TestNavigator>
                <Screen name="qux">{() => null}</Screen>
                <Screen name="lex" component={TestScreen} />
              </TestNavigator>
            )}
          </Screen>
        </TestNavigator>
      </BaseNavigationContainer>
    );

    const state = navigation.getRootState();

    if (state == null) {
      throw new Error('Expected navigation state to be available.');
    }

    const nextState: PartialState<NavigationState> = {
      index: state.index,
      routes: state.routes.map((route) =>
        route.name === 'baz'
          ? {
              name: route.name,
              key: route.key,
              state: {
                stale: true,
                index: 0,
                routes:
                  route.state && route.state.stale === false
                    ? route.state.routes
                        .filter((r) => r.name === 'qux')
                        .map((r) => ({ name: r.name, key: r.key }))
                    : [],
              },
            }
          : { name: route.name, key: route.key }
      ),
    };

    await act(() =>
      action === 'reset action'
        ? navigation.dispatch(CommonActions.reset(nextState))
        : navigation.resetRoot(nextState)
    );

    expect(onBeforeRemove).toHaveBeenCalledTimes(1);

    expect(navigation.getRootState()).toEqual(state);
  }
);

test.each(['reset action', 'resetRoot'])(
  "emits 'beforeRemove' and applies %s when prevented action is re-dispatched",
  async (action) => {
    const TestNavigator = (props: any) => {
      const { state, descriptors, render } = useNavigationBuilder(
        StackRouter,
        props
      );

      return render(
        state.routes.map((route) => descriptors[route.key]?.render())
      );
    };

    const onBeforeRemove = jest.fn();

    let shouldContinue = false;

    const TestScreen = (props: any) => {
      React.useEffect(
        () =>
          props.navigation.addListener('beforeRemove', (e: any) => {
            onBeforeRemove();
            e.preventDefault();

            if (shouldContinue) {
              props.navigation.dispatch(e.data.action);
            }
          }),
        [props.navigation]
      );

      return null;
    };

    const navigation = createNavigationContainerRef<ParamListBase>();

    await render(
      <BaseNavigationContainer
        ref={navigation}
        initialState={{
          index: 1,
          routes: [
            { name: 'foo' },
            {
              name: 'baz',
              state: { index: 1, routes: [{ name: 'qux' }, { name: 'lex' }] },
            },
          ],
        }}
      >
        <TestNavigator>
          <Screen name="foo">{() => null}</Screen>
          <Screen name="baz">
            {() => (
              <TestNavigator>
                <Screen name="qux">{() => null}</Screen>
                <Screen name="lex" component={TestScreen} />
              </TestNavigator>
            )}
          </Screen>
        </TestNavigator>
      </BaseNavigationContainer>
    );

    const state = navigation.getRootState();

    if (state == null) {
      throw new Error('Expected navigation state to be available.');
    }

    const nextState: NavigationState = {
      ...state,
      routes: state.routes.map((route) =>
        route.name === 'baz'
          ? {
              ...route,
              state:
                route.state && route.state.stale === false
                  ? {
                      ...route.state,
                      index: 0,
                      routes: route.state.routes.filter(
                        (r) => r.name !== 'lex'
                      ),
                    }
                  : undefined,
            }
          : route
      ),
    };

    await act(() =>
      action === 'reset action'
        ? navigation.dispatch(CommonActions.reset(nextState))
        : navigation.resetRoot(nextState)
    );

    expect(onBeforeRemove).toHaveBeenCalledTimes(1);

    expect(navigation.getRootState()).toEqual(state);

    shouldContinue = true;

    await act(() =>
      action === 'reset action'
        ? navigation.dispatch(CommonActions.reset(nextState))
        : navigation.resetRoot(nextState)
    );

    expect(onBeforeRemove).toHaveBeenCalledTimes(2);

    expect(navigation.getRootState()).toEqual(nextState);
  }
);

test.each(['reset action', 'resetRoot'])(
  "emits 'beforeRemove' and applies stale %s when prevented action is re-dispatched",
  async (action) => {
    const TestNavigator = (props: any) => {
      const { state, descriptors, render } = useNavigationBuilder(
        StackRouter,
        props
      );

      return render(
        state.routes.map((route) => descriptors[route.key]?.render())
      );
    };

    const onBeforeRemove = jest.fn();

    let shouldContinue = false;

    const TestScreen = (props: any) => {
      React.useEffect(
        () =>
          props.navigation.addListener('beforeRemove', (e: any) => {
            onBeforeRemove();
            e.preventDefault();

            if (shouldContinue) {
              props.navigation.dispatch(e.data.action);
            }
          }),
        [props.navigation]
      );

      return null;
    };

    const navigation = createNavigationContainerRef<ParamListBase>();

    await render(
      <BaseNavigationContainer
        ref={navigation}
        initialState={{
          index: 1,
          routes: [
            { name: 'foo' },
            {
              name: 'baz',
              state: { index: 1, routes: [{ name: 'qux' }, { name: 'lex' }] },
            },
          ],
        }}
      >
        <TestNavigator>
          <Screen name="foo">{() => null}</Screen>
          <Screen name="baz">
            {() => (
              <TestNavigator>
                <Screen name="qux" component={TestScreen} />
                <Screen name="lex">{() => null}</Screen>
              </TestNavigator>
            )}
          </Screen>
        </TestNavigator>
      </BaseNavigationContainer>
    );

    const state = navigation.getRootState();

    if (state == null) {
      throw new Error('Expected navigation state to be available.');
    }

    const nextState: PartialState<NavigationState> = {
      index: state.index,
      routes: state.routes.map((route) =>
        route.name === 'baz'
          ? {
              name: route.name,
              key: route.key,
              state: {
                stale: true,
                index: 0,
                routes: [{ name: 'lex' }],
              },
            }
          : { name: route.name, key: route.key }
      ),
    };

    await act(() =>
      action === 'reset action'
        ? navigation.dispatch(CommonActions.reset(nextState))
        : navigation.resetRoot(nextState)
    );

    expect(onBeforeRemove).toHaveBeenCalledTimes(1);

    expect(navigation.getRootState()).toEqual(state);

    shouldContinue = true;

    await act(() =>
      action === 'reset action'
        ? navigation.dispatch(CommonActions.reset(nextState))
        : navigation.resetRoot(nextState)
    );

    expect(onBeforeRemove).toHaveBeenCalledTimes(2);

    expect(
      navigation
        .getRootState()
        ?.routes.find((route) => route.name === 'baz')
        ?.state?.routes.map((route) => route.name)
    ).toEqual(['lex']);
  }
);

test.each(['reset action', 'resetRoot'])(
  "emits 'beforeRemove' when %s replaces a route with the same name and a different key",
  async (action) => {
    const TestNavigator = (props: any) => {
      const { state, descriptors, render } = useNavigationBuilder(
        StackRouter,
        props
      );

      return render(
        state.routes.map((route) => descriptors[route.key]?.render())
      );
    };

    const onBeforeRemove = jest.fn();

    const TestScreen = (props: any) => {
      React.useEffect(
        () =>
          props.navigation.addListener('beforeRemove', (e: any) => {
            onBeforeRemove();
            e.preventDefault();
          }),
        [props.navigation]
      );

      return null;
    };

    const navigation = createNavigationContainerRef<ParamListBase>();

    await render(
      <BaseNavigationContainer
        ref={navigation}
        initialState={{
          index: 1,
          routes: [
            { name: 'foo' },
            {
              name: 'baz',
              state: { index: 0, routes: [{ name: 'qux' }] },
            },
          ],
        }}
      >
        <TestNavigator>
          <Screen name="foo">{() => null}</Screen>
          <Screen name="baz">
            {() => (
              <TestNavigator>
                <Screen name="qux" component={TestScreen} />
              </TestNavigator>
            )}
          </Screen>
        </TestNavigator>
      </BaseNavigationContainer>
    );

    const state = navigation.getRootState();

    if (state == null) {
      throw new Error('Expected navigation state to be available.');
    }

    const nextState: NavigationState = {
      ...state,
      routes: state.routes.map((route) =>
        route.name === 'baz'
          ? {
              ...route,
              state:
                route.state && route.state.stale === false
                  ? {
                      ...route.state,
                      routes: route.state.routes.map((r) =>
                        r.name === 'qux'
                          ? { ...r, key: `${r.key}-replacement` }
                          : r
                      ),
                    }
                  : undefined,
            }
          : route
      ),
    };

    await act(() =>
      action === 'reset action'
        ? navigation.dispatch(CommonActions.reset(nextState))
        : navigation.resetRoot(nextState)
    );

    expect(onBeforeRemove).toHaveBeenCalledTimes(1);

    expect(navigation.getRootState()).toEqual(state);
  }
);

test.each(['reset action', 'resetRoot'])(
  "emits 'beforeRemove' when %s omits nested state for a kept route",
  async (action) => {
    const TestNavigator = (props: any) => {
      const { state, descriptors, render } = useNavigationBuilder(
        StackRouter,
        props
      );

      return render(
        state.routes.map((route) => descriptors[route.key]?.render())
      );
    };

    const onBeforeRemove = jest.fn();

    const TestScreen = (props: any) => {
      React.useEffect(
        () =>
          props.navigation.addListener('beforeRemove', (e: any) => {
            onBeforeRemove();
            e.preventDefault();
          }),
        [props.navigation]
      );

      return null;
    };

    const navigation = createNavigationContainerRef<ParamListBase>();

    await render(
      <BaseNavigationContainer
        ref={navigation}
        initialState={{
          index: 1,
          routes: [
            { name: 'foo' },
            {
              name: 'baz',
              state: { index: 0, routes: [{ name: 'qux' }] },
            },
          ],
        }}
      >
        <TestNavigator>
          <Screen name="foo">{() => null}</Screen>
          <Screen name="baz">
            {() => (
              <TestNavigator>
                <Screen name="qux" component={TestScreen} />
              </TestNavigator>
            )}
          </Screen>
        </TestNavigator>
      </BaseNavigationContainer>
    );

    const state = navigation.getRootState();

    if (state == null) {
      throw new Error('Expected navigation state to be available.');
    }

    const nextState: NavigationState = {
      ...state,
      routes: state.routes.map((route) =>
        route.name === 'baz'
          ? {
              key: route.key,
              name: route.name,
            }
          : route
      ),
    };

    await act(() =>
      action === 'reset action'
        ? navigation.dispatch(CommonActions.reset(nextState))
        : navigation.resetRoot(nextState)
    );

    expect(onBeforeRemove).toHaveBeenCalledTimes(1);

    expect(navigation.getRootState()).toEqual(state);
  }
);

test('handles action dispatched immediately after a reset with partial state', async () => {
  const TestNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      MockRouter,
      props
    );

    const route = state.routes[state.index];

    if (route == null) {
      return null;
    }

    return render(descriptors[route.key]?.render());
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  await render(
    <BaseNavigationContainer ref={navigation}>
      <TestNavigator>
        <Screen name="foo">{() => null}</Screen>
        <Screen name="bar">{() => null}</Screen>
        <Screen name="baz">{() => null}</Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  await act(() => {
    navigation.dispatch(
      CommonActions.reset({ index: 0, routes: [{ name: 'bar' }] })
    );

    navigation.dispatch(CommonActions.navigate('baz'));
  });

  expect(navigation.getRootState()).toEqual({
    stale: false,
    type: 'test',
    index: 1,
    key: expect.any(String),
    routeNames: ['foo', 'bar', 'baz'],
    routes: [
      { key: expect.any(String), name: 'bar' },
      { key: expect.any(String), name: 'baz' },
    ],
  });
});

test('reflects reset with partial state when state is read immediately after', async () => {
  const TestNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      MockRouter,
      props
    );

    const route = state.routes[state.index];

    if (route == null) {
      return null;
    }

    return render(descriptors[route.key]?.render());
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  await render(
    <BaseNavigationContainer ref={navigation}>
      <TestNavigator>
        <Screen name="foo">{() => null}</Screen>
        <Screen name="bar">{() => null}</Screen>
        <Screen name="baz">{() => null}</Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  let state: NavigationState | undefined;

  await act(() => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'bar' }, { name: 'baz' }],
      })
    );

    state = navigation.getRootState();
  });

  expect(state).toEqual({
    stale: false,
    type: 'test',
    index: 0,
    key: expect.any(String),
    routeNames: ['foo', 'bar', 'baz'],
    routes: [
      { key: expect.any(String), name: 'bar' },
      { key: expect.any(String), name: 'baz' },
    ],
  });
});

test('handles navigating to a newly added screen from a layout effect', async () => {
  const TestNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      MockRouter,
      props
    );

    const route = state.routes[state.index];

    if (route == null) {
      return null;
    }

    return render(descriptors[route.key]?.render());
  };

  const TestScreen = ({ navigation, signal }: any) => {
    React.useLayoutEffect(() => {
      if (signal) {
        navigation.navigate('qux');
      }
    }, [navigation, signal]);

    return null;
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  const Test = ({ condition }: { condition: boolean }) => (
    <BaseNavigationContainer ref={navigation}>
      <TestNavigator>
        <Screen name="foo">
          {(props: any) => <TestScreen {...props} signal={condition} />}
        </Screen>
        <Screen name="bar">{() => null}</Screen>
        {condition ? <Screen name="qux">{() => null}</Screen> : null}
      </TestNavigator>
    </BaseNavigationContainer>
  );

  const root = await render(<Test condition={false} />);

  await root.rerender(<Test condition />);

  expect(navigation.getRootState()).toEqual({
    stale: false,
    type: 'test',
    index: 2,
    key: expect.any(String),
    routeNames: ['foo', 'bar', 'qux'],
    routes: [
      { key: expect.any(String), name: 'foo' },
      { key: expect.any(String), name: 'bar' },
      { key: expect.any(String), name: 'qux' },
    ],
  });
});

test("doesn't lose navigation from a layout effect when screens change in the same update", async () => {
  const TestNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      MockRouter,
      props
    );

    const route = state.routes[state.index];

    if (route == null) {
      return null;
    }

    return render(descriptors[route.key]?.render());
  };

  const TestScreen = ({ navigation, signal }: any) => {
    React.useLayoutEffect(() => {
      if (signal) {
        navigation.navigate('bar');
      }
    }, [navigation, signal]);

    return null;
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  const Test = ({ condition }: { condition: boolean }) => (
    <BaseNavigationContainer ref={navigation}>
      <TestNavigator>
        <Screen name="foo">
          {(props: any) => <TestScreen {...props} signal={condition} />}
        </Screen>
        <Screen name="bar">{() => null}</Screen>
        {condition ? null : <Screen name="baz">{() => null}</Screen>}
      </TestNavigator>
    </BaseNavigationContainer>
  );

  const root = await render(<Test condition={false} />);

  await root.rerender(<Test condition />);

  expect(navigation.getRootState()).toEqual({
    stale: false,
    type: 'test',
    index: 1,
    key: expect.any(String),
    routeNames: ['foo', 'bar'],
    routes: [
      { key: expect.any(String), name: 'foo' },
      { key: expect.any(String), name: 'bar' },
    ],
  });
});

test("doesn't lose changes from an action dispatched in a 'beforeRemove' listener", async () => {
  const TestNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const onBeforeRemove = jest.fn();

  let dispatched = false;

  const TestScreen = (props: any) => {
    React.useEffect(
      () =>
        props.navigation.addListener('beforeRemove', () => {
          onBeforeRemove();

          if (!dispatched) {
            dispatched = true;

            props.navigation.dispatch({
              ...CommonActions.setParams({ answer: 42 }),
              source: props.navigation.getState().routes[0].key,
            });
          }
        }),
      [props.navigation]
    );

    return null;
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  await render(
    <BaseNavigationContainer
      ref={navigation}
      initialState={{
        index: 2,
        routes: [{ name: 'foo' }, { name: 'bar' }, { name: 'baz' }],
      }}
    >
      <TestNavigator>
        <Screen name="foo">{() => null}</Screen>
        <Screen name="bar">{() => null}</Screen>
        <Screen name="baz" component={TestScreen} />
      </TestNavigator>
    </BaseNavigationContainer>
  );

  await act(() => navigation.goBack());

  expect(onBeforeRemove).toHaveBeenCalledTimes(2);

  const state = navigation.getRootState();

  expect(state?.routes.map((route) => route.name)).toEqual(['foo', 'bar']);
  expect(state?.routes[0]?.params).toEqual({ answer: 42 });
  expect(state?.index).toBe(1);
});

test("keeps state from a 'beforeRemove' listener when the original action no longer applies", async () => {
  const TestNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const onBeforeRemove = jest.fn();

  let dispatched = false;

  const TestScreen = (props: any) => {
    React.useEffect(
      () =>
        props.navigation.addListener('beforeRemove', () => {
          onBeforeRemove();

          if (!dispatched) {
            dispatched = true;
            props.navigation.dispatch(StackActions.popToTop());
          }
        }),
      [props.navigation]
    );

    return null;
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  await render(
    <BaseNavigationContainer
      ref={navigation}
      initialState={{
        index: 2,
        routes: [{ name: 'foo' }, { name: 'bar' }, { name: 'baz' }],
      }}
    >
      <TestNavigator>
        <Screen name="foo">{() => null}</Screen>
        <Screen name="bar">{() => null}</Screen>
        <Screen name="baz" component={TestScreen} />
      </TestNavigator>
    </BaseNavigationContainer>
  );

  const spy = jest.spyOn(console, 'error').mockImplementation(() => {});

  await act(() => navigation.goBack());

  expect(onBeforeRemove).toHaveBeenCalledTimes(2);
  expect(spy).toHaveBeenCalledWith(
    expect.stringContaining("The action 'GO_BACK' was not handled")
  );

  const state = navigation.getRootState();

  expect(state?.routes.map((route) => route.name)).toEqual(['foo']);
  expect(state?.index).toBe(0);
});

test('navigates relative to the containing parent screen through multiple nested navigators', async () => {
  const TestNavigator = (props: Parameters<typeof useNavigationBuilder>[1]) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const screens: Record<string, any> = {};

  const TestScreen = (props: any) => {
    screens[props.route.name] = props;

    return null;
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  await render(
    <BaseNavigationContainer
      ref={navigation}
      initialState={{
        index: 1,
        routes: [{ name: 'Parent' }, { name: 'Later' }],
      }}
    >
      <TestNavigator>
        <Screen name="Parent">
          {() => (
            <TestNavigator>
              <Screen name="Nested">
                {() => (
                  <TestNavigator>
                    <Screen name="Child" component={TestScreen} />
                  </TestNavigator>
                )}
              </Screen>
            </TestNavigator>
          )}
        </Screen>
        <Screen name="Later" component={TestScreen} />
        <Screen name="Destination" component={TestScreen} />
      </TestNavigator>
    </BaseNavigationContainer>
  );

  await act(() => screens.Child?.navigation.navigate('Destination'));

  expect(navigation.getRootState()?.routes.map((route) => route.name)).toEqual([
    'Parent',
    'Destination',
  ]);
});

test('goes back from the containing parent of an unfocused child when another parent screen is focused', async () => {
  const TestNavigator = (props: Parameters<typeof useNavigationBuilder>[1]) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const screens: Record<string, any> = {};

  const TestScreen = (props: any) => {
    screens[props.route.name] = props;

    return null;
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  await render(
    <BaseNavigationContainer
      ref={navigation}
      initialState={{
        index: 1,
        routes: [
          { name: 'Home' },
          {
            name: 'Parent',
            state: {
              index: 1,
              routes: [{ name: 'Child' }, { name: 'Next' }],
            },
          },
        ],
      }}
    >
      <TestNavigator>
        <Screen name="Home" component={TestScreen} />
        <Screen name="Parent">
          {() => (
            <TestNavigator>
              <Screen name="Child" component={TestScreen} />
              <Screen name="Next" component={TestScreen} />
            </TestNavigator>
          )}
        </Screen>
        <Screen name="Later" component={TestScreen} />
      </TestNavigator>
    </BaseNavigationContainer>
  );

  expect(navigation.getCurrentRoute()?.name).toBe('Next');

  await act(() => screens.Child?.navigation.navigate('Later'));

  expect(navigation.getCurrentRoute()?.name).toBe('Later');

  await act(() => screens.Child?.navigation.goBack());

  expect(navigation.getRootState()?.routes.map((route) => route.name)).toEqual([
    'Home',
  ]);
});

test('navigates from the specified parent screen when called from a child', async () => {
  const TestNavigator = (props: Parameters<typeof useNavigationBuilder>[1]) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const screens: Record<string, any> = {};

  const TestScreen = (props: any) => {
    screens[props.route.name] = props;

    return null;
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  await render(
    <BaseNavigationContainer
      ref={navigation}
      initialState={{
        index: 1,
        routes: [{ name: 'Parent' }, { name: 'Later' }],
      }}
    >
      <TestNavigator>
        <Screen name="Parent">
          {() => (
            <TestNavigator>
              <Screen name="Child" component={TestScreen} />
            </TestNavigator>
          )}
        </Screen>
        <Screen name="Later" component={TestScreen} />
        <Screen name="Destination" component={TestScreen} />
      </TestNavigator>
    </BaseNavigationContainer>
  );

  await act(() =>
    screens.Child?.navigation.dispatch({
      ...CommonActions.navigate('Destination'),
      source: screens.Later?.route.key,
    })
  );

  expect(navigation.getRootState()?.routes.map((route) => route.name)).toEqual([
    'Parent',
    'Later',
    'Destination',
  ]);
});

test('preserves an unknown source when bubbling to a parent', async () => {
  const TestNavigator = (props: Parameters<typeof useNavigationBuilder>[1]) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const screens: Record<string, any> = {};

  const onUnhandledAction = jest.fn();

  const TestScreen = (props: any) => {
    screens[props.route.name] = props;

    return null;
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  await render(
    <BaseNavigationContainer
      ref={navigation}
      onUnhandledAction={onUnhandledAction}
      initialState={{
        index: 1,
        routes: [{ name: 'Home' }, { name: 'Parent' }],
      }}
    >
      <TestNavigator>
        <Screen name="Home" component={TestScreen} />
        <Screen name="Parent">
          {() => (
            <TestNavigator>
              <Screen name="Child" component={TestScreen} />
            </TestNavigator>
          )}
        </Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  const state = navigation.getRootState();

  const action = { ...CommonActions.goBack(), source: 'missing' };

  await act(() => screens.Child?.navigation.dispatch(action));

  expect(navigation.getRootState()).toEqual(state);

  expect(onUnhandledAction).toHaveBeenCalledTimes(1);
  expect(onUnhandledAction).toHaveBeenCalledWith(action);
});

test('reports the original screen source when action is unhandled', async () => {
  const TestNavigator = (props: Parameters<typeof useNavigationBuilder>[1]) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const screens: Record<string, any> = {};

  const onUnhandledAction = jest.fn();

  const TestScreen = (props: any) => {
    screens[props.route.name] = props;

    return null;
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  await render(
    <BaseNavigationContainer
      ref={navigation}
      onUnhandledAction={onUnhandledAction}
      initialState={{
        index: 0,
        routes: [{ name: 'Parent' }],
      }}
    >
      <TestNavigator>
        <Screen name="Home" component={TestScreen} />
        <Screen name="Parent">
          {() => (
            <TestNavigator>
              <Screen name="Child" component={TestScreen} />
            </TestNavigator>
          )}
        </Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  const state = navigation.getRootState();

  const source = screens.Child?.route.key;

  await act(() => screens.Child?.navigation.goBack());

  expect(navigation.getRootState()).toEqual(state);

  expect(onUnhandledAction).toHaveBeenCalledTimes(1);
  expect(onUnhandledAction).toHaveBeenCalledWith({
    ...CommonActions.goBack(),
    source,
  });
});

test('navigates from the focused parent screen when source is explicitly undefined', async () => {
  const TestNavigator = (props: Parameters<typeof useNavigationBuilder>[1]) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const screens: Record<string, any> = {};

  const TestScreen = (props: any) => {
    screens[props.route.name] = props;

    return null;
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  await render(
    <BaseNavigationContainer
      ref={navigation}
      initialState={{
        index: 1,
        routes: [{ name: 'Parent' }, { name: 'Later' }],
      }}
    >
      <TestNavigator>
        <Screen name="Parent">
          {() => (
            <TestNavigator>
              <Screen name="Child" component={TestScreen} />
            </TestNavigator>
          )}
        </Screen>
        <Screen name="Later" component={TestScreen} />
        <Screen name="Destination" component={TestScreen} />
      </TestNavigator>
    </BaseNavigationContainer>
  );

  await act(() =>
    screens.Child?.navigation.dispatch(() => ({
      ...CommonActions.navigate('Destination'),
      source: undefined,
    }))
  );

  expect(navigation.getRootState()?.routes.map((route) => route.name)).toEqual([
    'Parent',
    'Later',
    'Destination',
  ]);
});

test('navigates from the containing screen when targeting a parent navigator', async () => {
  const TestNavigator = (props: Parameters<typeof useNavigationBuilder>[1]) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const screens: Record<string, any> = {};

  const TestScreen = (props: any) => {
    screens[props.route.name] = props;

    return null;
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  await render(
    <BaseNavigationContainer
      ref={navigation}
      initialState={{
        index: 1,
        routes: [{ name: 'Parent' }, { name: 'Later' }],
      }}
    >
      <TestNavigator>
        <Screen name="Parent">
          {() => (
            <TestNavigator>
              <Screen name="Child" component={TestScreen} />
            </TestNavigator>
          )}
        </Screen>
        <Screen name="Later" component={TestScreen} />
        <Screen name="Destination" component={TestScreen} />
      </TestNavigator>
    </BaseNavigationContainer>
  );

  await act(() =>
    screens.Child?.navigation.dispatch({
      ...CommonActions.navigate('Destination'),
      target: navigation.getRootState()?.key,
    })
  );

  expect(navigation.getRootState()?.routes.map((route) => route.name)).toEqual([
    'Parent',
    'Destination',
  ]);
});

test('navigates in a targeted sibling navigator from its focused screen', async () => {
  const TestNavigator = (props: Parameters<typeof useNavigationBuilder>[1]) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const screens: Record<string, any> = {};

  const TestScreen = (props: any) => {
    screens[props.route.name] = props;

    return null;
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  await render(
    <BaseNavigationContainer
      ref={navigation}
      initialState={{
        index: 1,
        routes: [
          {
            name: 'Left',
            state: {
              index: 1,
              routes: [{ name: 'First' }, { name: 'Second' }],
            },
          },
          { name: 'Right' },
        ],
      }}
    >
      <TestNavigator>
        <Screen name="Left">
          {() => (
            <TestNavigator>
              <Screen name="First" component={TestScreen} />
              <Screen name="Second" component={TestScreen} />
              <Screen name="Destination" component={TestScreen} />
            </TestNavigator>
          )}
        </Screen>
        <Screen name="Right">
          {() => (
            <TestNavigator>
              <Screen name="Child" component={TestScreen} />
            </TestNavigator>
          )}
        </Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  await act(() =>
    screens.Child?.navigation.dispatch({
      ...CommonActions.navigate('Destination'),
      target: screens.First?.navigation.getState().key,
    })
  );

  expect(
    screens.First?.navigation.getState().routes.map((route: any) => route.name)
  ).toEqual(['First', 'Second', 'Destination']);
});

test('navigates from the specified child screen when targeting its navigator', async () => {
  const TestNavigator = (props: Parameters<typeof useNavigationBuilder>[1]) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const screens: Record<string, any> = {};

  const TestScreen = (props: any) => {
    screens[props.route.name] = props;

    return null;
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  await render(
    <BaseNavigationContainer
      ref={navigation}
      initialState={{
        index: 1,
        routes: [
          {
            name: 'Parent',
            state: {
              index: 1,
              routes: [{ name: 'First' }, { name: 'Second' }],
            },
          },
          { name: 'Other' },
        ],
      }}
    >
      <TestNavigator>
        <Screen name="Parent">
          {() => (
            <TestNavigator>
              <Screen name="First" component={TestScreen} />
              <Screen name="Second" component={TestScreen} />
              <Screen name="Destination" component={TestScreen} />
            </TestNavigator>
          )}
        </Screen>
        <Screen name="Other" component={TestScreen} />
      </TestNavigator>
    </BaseNavigationContainer>
  );

  await act(() =>
    screens.Other?.navigation.dispatch({
      ...CommonActions.navigate('Destination'),
      target: screens.First?.navigation.getState().key,
      source: screens.First?.route.key,
    })
  );

  expect(
    screens.First?.navigation.getState().routes.map((route: any) => route.name)
  ).toEqual(['First', 'Destination']);
});

test('bubbles actions to the parent even when the source is unknown', async () => {
  function ParentRouter(options: DefaultRouterOptions) {
    const router = MockRouter(options);
    const parentRouter: Router<
      NavigationState,
      MockActions | { type: 'REVERSE' }
    > = {
      ...router,
      getStateForAction(state, action, options) {
        if (action.type === 'REVERSE') {
          return {
            ...state,
            routes: state.routes.slice().reverse(),
          };
        }

        return router.getStateForAction(state, action, options);
      },
    };

    return parentRouter;
  }

  const ParentNavigator = (
    props: Parameters<typeof useNavigationBuilder>[1]
  ) => {
    const { state, descriptors, render } = useNavigationBuilder(
      ParentRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const ChildNavigator = (
    props: Parameters<typeof useNavigationBuilder>[1]
  ) => {
    const { state, descriptors, render } = useNavigationBuilder(
      MockRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const screens: Record<string, any> = {};

  const onUnhandledAction = jest.fn();

  const TestScreen = (props: any) => {
    screens[props.route.name] = props;

    return null;
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  await render(
    <BaseNavigationContainer
      ref={navigation}
      onUnhandledAction={onUnhandledAction}
    >
      <ParentNavigator initialRouteName="Parent">
        <Screen name="Home" component={TestScreen} />
        <Screen name="Parent">
          {() => (
            <ChildNavigator>
              <Screen name="Child" component={TestScreen} />
            </ChildNavigator>
          )}
        </Screen>
      </ParentNavigator>
    </BaseNavigationContainer>
  );

  expect(navigation.getCurrentRoute()?.name).toBe('Child');

  await act(() =>
    screens.Child?.navigation.dispatch({
      type: 'REVERSE',
      source: 'missing',
    })
  );

  expect(navigation.getCurrentRoute()?.name).toBe('Home');

  expect(onUnhandledAction).not.toHaveBeenCalled();
});
