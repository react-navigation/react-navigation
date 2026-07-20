import { beforeEach, expect, jest, test } from '@jest/globals';
import {
  type DefaultRouterOptions,
  type NavigationAction,
  type NavigationState,
  type ParamListBase,
  type Router,
  StackActions,
  StackRouter,
  TabRouter,
} from '@react-navigation/routers';
import { act, render, screen, userEvent } from '@testing-library/react-native';
import * as React from 'react';
import { Button, Text } from 'react-native';

import { BaseNavigationContainer } from '../BaseNavigationContainer';
import { createNavigationContainerRef } from '../createNavigationContainerRef';
import { NavigationIndependentTree } from '../NavigationIndependentTree';
import { NavigationStateContext } from '../NavigationStateContext';
import { Screen } from '../Screen';
import type {
  DefaultNavigatorOptions,
  EventListenerCallback,
  EventMapBase,
  NavigationContainerEventMap,
} from '../types';
import { useNavigationBuilder } from '../useNavigationBuilder';
import {
  type MockActions,
  MockRouter,
  MockRouterKey,
} from './__fixtures__/MockRouter';

beforeEach(() => {
  MockRouterKey.current = 0;
});

type TestNavigatorProps = DefaultNavigatorOptions<
  ParamListBase,
  NavigationState,
  {},
  EventMapBase,
  unknown
>;

test('throws when getState is accessed without a container', async () => {
  expect.assertions(1);

  const Test = () => {
    const { getState } = React.use(NavigationStateContext);

    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    getState;

    return null;
  };

  const element = <Test />;

  await expect(render(element)).rejects.toThrow(
    "Couldn't find a navigation context. Have you wrapped your app with 'NavigationContainer'?"
  );
});

test('throws when setState is accessed without a container', async () => {
  expect.assertions(1);

  const Test = () => {
    const { setState } = React.use(NavigationStateContext);

    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    setState;

    return null;
  };

  const element = <Test />;

  await expect(render(element)).rejects.toThrow(
    "Couldn't find a navigation context. Have you wrapped your app with 'NavigationContainer'?"
  );
});

test('throws when nesting containers', async () => {
  await expect(
    render(
      <BaseNavigationContainer>
        <BaseNavigationContainer>
          <React.Fragment />
        </BaseNavigationContainer>
      </BaseNavigationContainer>
    )
  ).rejects.toThrow(
    "Looks like you have nested a 'NavigationContainer' inside another."
  );

  await expect(
    render(
      <BaseNavigationContainer>
        <NavigationIndependentTree>
          <BaseNavigationContainer>
            <React.Fragment />
          </BaseNavigationContainer>
        </NavigationIndependentTree>
      </BaseNavigationContainer>
    )
  ).resolves.toBeDefined();
});

test('handle dispatching with ref', async () => {
  function CurrentRootRouter(options: DefaultRouterOptions) {
    const CurrentMockRouter = MockRouter(options);
    const RootRouter: Router<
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
    return RootRouter;
  }

  const RootNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      CurrentRootRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  const onStateChange = jest.fn();

  const initialState = {
    index: 1,
    routes: [
      { key: 'baz', name: 'baz' },
      { key: 'bar', name: 'bar' },
    ],
  };

  const element = (
    <BaseNavigationContainer
      ref={navigation}
      initialState={initialState}
      onStateChange={onStateChange}
    >
      <RootNavigator>
        <Screen name="foo">{() => null}</Screen>
        <Screen name="foo2">{() => null}</Screen>
        <Screen name="bar">{() => null}</Screen>
        <Screen name="baz">{() => null}</Screen>
      </RootNavigator>
    </BaseNavigationContainer>
  );

  await render(element);

  await act(() => {
    // @ts-expect-error: intentionally dispatching an action outside the typed dispatch union
    navigation.dispatch({ type: 'REVERSE' });
  });

  expect(onStateChange).toHaveBeenCalledTimes(1);
  expect(onStateChange).toHaveBeenLastCalledWith({
    stale: false,
    type: 'test',
    index: 1,
    key: '0',
    routeNames: ['foo', 'foo2', 'bar', 'baz'],
    routes: [
      { key: 'bar', name: 'bar' },
      { key: 'baz', name: 'baz' },
    ],
  });
});

test('handle resetting state with ref', async () => {
  const TestNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      MockRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  const onStateChange = jest.fn();

  const element = (
    <BaseNavigationContainer ref={navigation} onStateChange={onStateChange}>
      <TestNavigator>
        <Screen name="foo">{() => null}</Screen>
        <Screen name="foo2">
          {() => (
            <TestNavigator>
              <Screen name="qux1">{() => null}</Screen>
              <Screen name="lex1">{() => null}</Screen>
            </TestNavigator>
          )}
        </Screen>
        <Screen name="bar">{() => null}</Screen>
        <Screen name="baz">
          {() => (
            <TestNavigator>
              <Screen name="qux2">{() => null}</Screen>
              <Screen name="lex2">{() => null}</Screen>
            </TestNavigator>
          )}
        </Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  await render(element);

  const state = {
    index: 1,
    routes: [
      {
        key: 'baz',
        name: 'baz',
        state: {
          index: 0,
          key: '4',
          routeNames: ['qux2', 'lex2'],
          routes: [
            { key: 'qux2', name: 'qux2' },
            { key: 'lex2', name: 'lex2' },
          ],
        },
      },
      { key: 'bar', name: 'bar' },
    ],
  };

  await act(() => {
    navigation.resetRoot(state);
  });

  expect(onStateChange).toHaveBeenCalledTimes(1);
  expect(onStateChange).toHaveBeenLastCalledWith({
    index: 1,
    key: '3',
    routeNames: ['foo', 'foo2', 'bar', 'baz'],
    routes: [
      {
        key: 'baz',
        name: 'baz',
        state: {
          index: 0,
          key: '4',
          routeNames: ['qux2', 'lex2'],
          routes: [
            { key: 'qux2', name: 'qux2' },
            { key: 'lex2', name: 'lex2' },
          ],
          stale: false,
          type: 'test',
        },
      },
      { key: 'bar', name: 'bar' },
    ],
    stale: false,
    type: 'test',
  });
});

test('resets root to a state with a different key', async () => {
  const TestNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      MockRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  await render(
    <BaseNavigationContainer ref={navigation}>
      <TestNavigator>
        <Screen name="foo">{() => null}</Screen>
        <Screen name="bar">{() => null}</Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  const state: NavigationState = {
    stale: false,
    type: 'test',
    key: 'restored',
    index: 1,
    routeNames: ['foo', 'bar'],
    routes: [
      { key: 'foo', name: 'foo' },
      { key: 'bar', name: 'bar' },
    ],
  };

  await act(() => {
    navigation.resetRoot(state);
  });

  expect(navigation.getRootState()).toEqual(state);
});

test('returns whether the root navigation can go back', async () => {
  const navigation = createNavigationContainerRef<ParamListBase>();

  const TestNavigator = (props: TestNavigatorProps) => {
    const { state, descriptors, render } = useNavigationBuilder(
      MockRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  await render(
    <BaseNavigationContainer ref={navigation}>
      <TestNavigator>
        <Screen name="foo">{() => null}</Screen>
        <Screen name="bar">{() => null}</Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  expect(navigation.canGoBack()).toBe(false);

  await act(() => navigation.navigate('bar'));

  expect(navigation.canGoBack()).toBe(true);
});

test('handles getRootState', async () => {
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

  const element = (
    <BaseNavigationContainer ref={navigation}>
      <TestNavigator initialRouteName="foo">
        <Screen name="foo">
          {() => (
            <TestNavigator>
              <Screen name="qux">{() => null}</Screen>
              <Screen name="lex">{() => null}</Screen>
            </TestNavigator>
          )}
        </Screen>
        <Screen name="bar">{() => null}</Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  await render(element);

  expect(navigation.getRootState()).toEqual({
    index: 0,
    key: '0',
    routeNames: ['foo', 'bar'],
    routes: [
      {
        key: 'foo',
        name: 'foo',
        state: {
          index: 0,
          key: '1',
          routeNames: ['qux', 'lex'],
          routes: [
            { key: 'qux', name: 'qux' },
            { key: 'lex', name: 'lex' },
          ],
          stale: false,
          type: 'test',
        },
      },
      { key: 'bar', name: 'bar' },
    ],
    stale: false,
    type: 'test',
  });
});

test('emits ready event when the container is ready with synchronous content', async () => {
  const TestNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      MockRouter,
      props
    );
    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  const listener = jest.fn();

  navigation.addListener('ready', () => {
    listener(navigation.isReady(), navigation.getCurrentRoute()?.name);
  });

  expect(listener).not.toHaveBeenCalled();

  await render(
    <BaseNavigationContainer ref={navigation}>
      <TestNavigator>
        <Screen name="foo">{() => null}</Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  expect(listener).toHaveBeenCalledTimes(1);
  expect(listener).toHaveBeenCalledWith(true, 'foo');
});

test('emits ready event when the container is ready with asynchronous content', async () => {
  const TestNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      MockRouter,
      props
    );
    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  const listener = jest.fn();

  navigation.addListener('ready', () => {
    listener(navigation.isReady(), navigation.getCurrentRoute()?.name);
  });

  const wrapper = await render(
    <BaseNavigationContainer ref={navigation}>{null}</BaseNavigationContainer>
  );

  expect(listener).not.toHaveBeenCalled();

  await Promise.resolve();

  await wrapper.rerender(
    <BaseNavigationContainer ref={navigation}>
      <TestNavigator>
        <Screen name="foo">{() => null}</Screen>
        <Screen name="bar">{() => null}</Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  expect(listener).toHaveBeenCalledTimes(1);
  expect(listener).toHaveBeenCalledWith(true, 'foo');
});

test('emits state events when the state changes', async () => {
  const TestNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      MockRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  const element = (
    <BaseNavigationContainer ref={navigation}>
      <TestNavigator>
        <Screen name="foo">{() => null}</Screen>
        <Screen name="bar">{() => null}</Screen>
        <Screen name="baz">{() => null}</Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  await render(element);

  const listener =
    jest.fn<EventListenerCallback<NavigationContainerEventMap, 'state'>>();

  navigation.addListener('state', listener);

  expect(listener).not.toHaveBeenCalled();

  await act(() => {
    navigation.navigate('bar');
  });

  expect(listener).toHaveBeenCalledTimes(1);
  expect(listener.mock.calls[0]?.[0]?.data.state).toEqual({
    type: 'test',
    stale: false,
    index: 1,
    key: '0',
    routeNames: ['foo', 'bar', 'baz'],
    routes: [
      { key: 'foo', name: 'foo' },
      { key: 'bar', name: 'bar' },
      { key: 'baz', name: 'baz' },
    ],
  });

  await act(() => {
    navigation.navigate('baz', { answer: 42 });
  });

  expect(listener).toHaveBeenCalledTimes(2);
  expect(listener.mock.calls[1]?.[0]?.data.state).toEqual({
    type: 'test',
    stale: false,
    index: 2,
    key: '0',
    routeNames: ['foo', 'bar', 'baz'],
    routes: [
      { key: 'foo', name: 'foo' },
      { key: 'bar', name: 'bar' },
      { key: 'baz', name: 'baz', params: { answer: 42 } },
    ],
  });
});

test('emits state events when new navigator mounts', async () => {
  jest.useFakeTimers();

  // eslint-disable-next-line @eslint-react/no-nested-component-definitions, @eslint-react/static-components
  const TestNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      MockRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  // eslint-disable-next-line @eslint-react/no-nested-component-definitions
  const NestedNavigator = () => {
    const [isRendered, setIsRendered] = React.useState(false);

    React.useEffect(() => {
      const timer = setTimeout(() => setIsRendered(true), 100);

      return () => clearTimeout(timer);
    }, []);

    if (!isRendered) {
      return null;
    }

    return (
      // eslint-disable-next-line @eslint-react/static-components
      <TestNavigator>
        <Screen name="baz">{() => null}</Screen>
        <Screen name="bax">{() => null}</Screen>
      </TestNavigator>
    );
  };

  const onStateChange = jest.fn();

  const element = (
    <BaseNavigationContainer ref={navigation} onStateChange={onStateChange}>
      {/* eslint-disable-next-line @eslint-react/static-components */}
      <TestNavigator>
        <Screen name="foo">{() => null}</Screen>
        <Screen name="bar" component={NestedNavigator} />
      </TestNavigator>
    </BaseNavigationContainer>
  );

  await render(element);

  const listener =
    jest.fn<EventListenerCallback<NavigationContainerEventMap, 'state'>>();

  navigation.addListener('state', listener);

  expect(listener).not.toHaveBeenCalled();
  expect(onStateChange).not.toHaveBeenCalled();

  await act(() => {
    jest.runAllTimers();
  });

  const resultState = {
    stale: false,
    type: 'test',
    index: 0,
    key: '0',
    routeNames: ['foo', 'bar'],
    routes: [
      { key: 'foo', name: 'foo' },
      {
        key: 'bar',
        name: 'bar',
        state: {
          stale: false,
          type: 'test',
          index: 0,
          key: '1',
          routeNames: ['baz', 'bax'],
          routes: [
            { key: 'baz', name: 'baz' },
            { key: 'bax', name: 'bax' },
          ],
        },
      },
    ],
  };

  expect(listener).toHaveBeenCalledTimes(1);
  expect(listener.mock.calls[0]?.[0]?.data.state).toEqual(resultState);

  expect(onStateChange).toHaveBeenCalledTimes(1);
  expect(onStateChange).toHaveBeenLastCalledWith(resultState);
});

test('emits state events when a screen with a nested navigator mounts later', async () => {
  const TestNavigator = ({ show, ...props }: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      MockRouter,
      props
    );

    return render(
      show
        ? state.routes.map((route) => descriptors[route.key]?.render())
        : null
    );
  };

  const navigation = createNavigationContainerRef<ParamListBase>();
  const onStateChange = jest.fn();

  const Test = ({ show }: { show: boolean }) => (
    <BaseNavigationContainer ref={navigation} onStateChange={onStateChange}>
      <TestNavigator show={show}>
        <Screen name="foo">
          {() => (
            <TestNavigator>
              <Screen name="bar">{() => null}</Screen>
            </TestNavigator>
          )}
        </Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  const root = await render(<Test show={false} />);

  const listener =
    jest.fn<EventListenerCallback<NavigationContainerEventMap, 'state'>>();

  navigation.addListener('state', listener);

  expect(listener).not.toHaveBeenCalled();
  expect(onStateChange).not.toHaveBeenCalled();

  await root.rerender(<Test show />);

  const resultState = {
    stale: false,
    type: 'test',
    index: 0,
    key: '0',
    routeNames: ['foo'],
    routes: [
      {
        key: 'foo',
        name: 'foo',
        state: {
          stale: false,
          type: 'test',
          index: 0,
          key: '1',
          routeNames: ['bar'],
          routes: [{ key: 'bar', name: 'bar' }],
        },
      },
    ],
  };

  expect(listener).toHaveBeenCalledTimes(1);
  expect(listener.mock.calls[0]?.[0].data.state).toEqual(resultState);

  expect(onStateChange).toHaveBeenCalledTimes(1);
  expect(onStateChange).toHaveBeenLastCalledWith(resultState);
});

test("emits '__unsafe_action__' with noop false when action updates state", async () => {
  const TestNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  const events: NavigationContainerEventMap['__unsafe_action__']['data'][] = [];

  await render(
    <BaseNavigationContainer ref={navigation}>
      <TestNavigator>
        <Screen name="foo">{() => null}</Screen>
        <Screen name="bar">{() => null}</Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  navigation.addListener('__unsafe_action__', (e) => {
    events.push(e.data);
  });

  await act(() => navigation.navigate('bar'));

  expect(events).toEqual([
    expect.objectContaining({
      action: expect.objectContaining({ type: 'NAVIGATE' }),
      noop: false,
    }),
  ]);
});

test("emits '__unsafe_action__' with noop true when action is handled without changing state", async () => {
  const TestNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const navigation = createNavigationContainerRef<
    ParamListBase,
    NavigationAction
  >();

  const events: NavigationContainerEventMap['__unsafe_action__']['data'][] = [];

  await render(
    <BaseNavigationContainer ref={navigation}>
      <TestNavigator>
        <Screen name="foo">{() => null}</Screen>
        <Screen name="bar">{() => null}</Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  navigation.addListener('__unsafe_action__', (e) => {
    events.push(e.data);
  });

  await act(() => navigation.dispatch(StackActions.retain(false)));

  expect(events).toEqual([
    expect.objectContaining({
      action: expect.objectContaining({ type: 'RETAIN' }),
      noop: true,
    }),
  ]);
});

test("doesn't emit '__unsafe_action__' when action isn't handled", async () => {
  const TestNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  const listener =
    jest.fn<
      EventListenerCallback<NavigationContainerEventMap, '__unsafe_action__'>
    >();

  const spy = jest.spyOn(console, 'error').mockImplementation(() => {});

  await render(
    <BaseNavigationContainer ref={navigation}>
      <TestNavigator>
        <Screen name="foo">{() => null}</Screen>
        <Screen name="bar">{() => null}</Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  navigation.addListener('__unsafe_action__', listener);

  await act(() =>
    navigation.dispatch({
      // @ts-expect-error: intentionally dispatching an action outside the typed dispatch union
      type: 'UNKNOWN',
    })
  );

  expect(listener).not.toHaveBeenCalled();

  expect(spy).toHaveBeenCalledTimes(1);
  expect(spy.mock.calls[0]?.[0]).toMatch(
    "The action 'UNKNOWN' was not handled by any navigator."
  );

  spy.mockRestore();
});

test('invokes unhandled action listener when targeted action is not handled', async () => {
  const TestNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const navigation = createNavigationContainerRef<ParamListBase>();
  const onUnhandledAction = jest.fn();

  const events: NavigationContainerEventMap['__unsafe_action__']['data'][] = [];

  await render(
    <BaseNavigationContainer
      ref={navigation}
      onUnhandledAction={onUnhandledAction}
    >
      <TestNavigator>
        <Screen name="foo">{() => null}</Screen>
        <Screen name="bar">{() => null}</Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  navigation.addListener('__unsafe_action__', (e) => {
    events.push(e.data);
  });

  const target = navigation.getRootState()?.key;

  // @ts-expect-error: intentionally dispatching an action outside the typed dispatch union
  await act(() => navigation.dispatch({ type: 'UNKNOWN', target }));

  expect(events).toEqual([]);
  expect(onUnhandledAction).toHaveBeenCalledWith({ type: 'UNKNOWN', target });
});

test("emits '__unsafe_action__' with noop false when beforeRemove doesn't prevent removal", async () => {
  const TestNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const navigation = createNavigationContainerRef<
    ParamListBase,
    NavigationAction
  >();

  const events: string[] = [];

  const actionEvents: NavigationContainerEventMap['__unsafe_action__']['data'][] =
    [];
  const beforeRemoveEvents: NavigationContainerEventMap['__unsafe_event__']['data'][] =
    [];

  const TestScreen = (props: any) => {
    React.useEffect(
      () =>
        props.navigation.addListener('beforeRemove', () => {
          events.push('beforeRemove listener');
        }),
      [props.navigation]
    );

    return null;
  };

  await render(
    <BaseNavigationContainer ref={navigation}>
      <TestNavigator initialRouteName="bar">
        <Screen name="foo">{() => null}</Screen>
        <Screen name="bar" component={TestScreen} />
      </TestNavigator>
    </BaseNavigationContainer>
  );

  navigation.addListener('__unsafe_event__', (e) => {
    if (e.data.type === 'beforeRemove') {
      events.push('unsafe event');
      beforeRemoveEvents.push(e.data);
    }
  });

  navigation.addListener('__unsafe_action__', (e) => {
    events.push('unsafe action');
    actionEvents.push(e.data);
  });

  await act(() => navigation.dispatch(StackActions.popTo('foo')));

  expect(events).toEqual([
    'beforeRemove listener',
    'unsafe event',
    'unsafe action',
  ]);

  expect(beforeRemoveEvents).toEqual([
    expect.objectContaining({
      type: 'beforeRemove',
      defaultPrevented: false,
    }),
  ]);

  expect(actionEvents).toEqual([
    expect.objectContaining({
      action: expect.objectContaining({ type: 'POP_TO' }),
      noop: false,
    }),
  ]);

  expect(navigation.getRootState()?.routes).toEqual([
    expect.objectContaining({ name: 'foo' }),
  ]);
});

test("emits '__unsafe_event__' before noop true '__unsafe_action__' when beforeRemove prevents removal", async () => {
  const TestNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const navigation = createNavigationContainerRef<
    ParamListBase,
    NavigationAction
  >();

  const actionEvents: NavigationContainerEventMap['__unsafe_action__']['data'][] =
    [];

  const calls: string[] = [];

  const TestScreen = (props: any) => {
    React.useEffect(
      () =>
        props.navigation.addListener('beforeRemove', (e: any) => {
          calls.push('navigation listener');
          e.preventDefault();
        }),
      [props.navigation]
    );

    return null;
  };

  const unsafeEventListener = jest.fn<
    EventListenerCallback<NavigationContainerEventMap, '__unsafe_event__'>
  >((e) => {
    calls.push('unsafe event');

    expect(e.data.type).toBe('beforeRemove');
    expect(e.data.defaultPrevented).toBe(true);
  });

  const unsafeActionListener = jest.fn<
    EventListenerCallback<NavigationContainerEventMap, '__unsafe_action__'>
  >((e) => {
    calls.push('unsafe action');
    actionEvents.push(e.data);
  });

  await render(
    <BaseNavigationContainer ref={navigation}>
      <TestNavigator initialRouteName="bar">
        <Screen name="foo">{() => null}</Screen>
        <Screen
          name="bar"
          component={TestScreen}
          listeners={{
            beforeRemove: () => {
              calls.push('screen listener');
            },
          }}
        />
      </TestNavigator>
    </BaseNavigationContainer>
  );

  navigation.addListener('__unsafe_event__', unsafeEventListener);
  navigation.addListener('__unsafe_action__', unsafeActionListener);

  await act(() => navigation.dispatch(StackActions.popTo('foo')));

  expect(unsafeEventListener).toHaveBeenCalledTimes(1);
  expect(unsafeActionListener).toHaveBeenCalledTimes(1);

  expect(calls).toEqual([
    'screen listener',
    'navigation listener',
    'unsafe event',
    'unsafe action',
  ]);

  expect(actionEvents).toEqual([
    expect.objectContaining({
      action: expect.objectContaining({ type: 'POP_TO' }),
      noop: true,
    }),
  ]);

  expect(navigation.getRootState()?.routes).toEqual([
    expect.objectContaining({ name: 'bar' }),
  ]);
});

test('emits option events when options change with tab router', async () => {
  const TestNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      TabRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  const element = (
    <BaseNavigationContainer ref={navigation}>
      <TestNavigator>
        <Screen name="foo" options={{ x: 1 }}>
          {() => null}
        </Screen>
        <Screen name="bar" options={{ y: 2 }}>
          {() => null}
        </Screen>
        <Screen name="baz" options={{ v: 3 }}>
          {() => (
            <TestNavigator>
              <Screen name="qux" options={{ g: 5 }}>
                {() => null}
              </Screen>
              <Screen name="quxx" options={{ h: 9 }}>
                {() => null}
              </Screen>
            </TestNavigator>
          )}
        </Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  const listener =
    jest.fn<EventListenerCallback<NavigationContainerEventMap, 'options'>>();

  await render(element);
  navigation.addListener('options', listener);

  await act(() => {
    navigation.navigate('bar');
  });

  expect(listener).toHaveBeenCalledTimes(1);
  expect(listener.mock.calls[0]?.[0]?.data.options).toEqual({ y: 2 });
  expect(navigation.getCurrentOptions()).toEqual({ y: 2 });

  navigation.removeListener('options', listener);

  const listener2 =
    jest.fn<EventListenerCallback<NavigationContainerEventMap, 'options'>>();

  navigation.addListener('options', listener2);

  await act(() => {
    navigation.navigate('baz');
  });

  expect(listener2).toHaveBeenCalledTimes(1);
  expect(listener2.mock.calls[0]?.[0]?.data.options).toEqual({ g: 5 });
  expect(navigation.getCurrentOptions()).toEqual({ g: 5 });

  await act(() => {
    navigation.navigate('quxx');
  });

  expect(listener2).toHaveBeenCalledTimes(2);
  expect(listener2.mock.calls[1]?.[0]?.data.options).toEqual({ h: 9 });
  expect(navigation.getCurrentOptions()).toEqual({ h: 9 });
});

test('emits option events when options change with stack router', async () => {
  const TestNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  const element = (
    <BaseNavigationContainer ref={navigation}>
      <TestNavigator>
        <Screen name="foo" options={{ x: 1 }}>
          {() => null}
        </Screen>
        <Screen name="bar" options={{ y: 2 }}>
          {() => null}
        </Screen>
        <Screen name="baz" options={{ v: 3 }}>
          {() => (
            <TestNavigator>
              <Screen name="qux" options={{ g: 5 }}>
                {() => null}
              </Screen>
              <Screen name="quxx" options={{ h: 9 }}>
                {() => null}
              </Screen>
            </TestNavigator>
          )}
        </Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  const listener =
    jest.fn<EventListenerCallback<NavigationContainerEventMap, 'options'>>();

  await render(element);
  navigation.addListener('options', listener);

  await act(() => {
    navigation.navigate('bar');
  });

  expect(listener).toHaveBeenCalledTimes(1);
  expect(listener.mock.calls[0]?.[0]?.data.options).toEqual({ y: 2 });
  expect(navigation.getCurrentOptions()).toEqual({ y: 2 });

  navigation.removeListener('options', listener);

  const listener2 =
    jest.fn<EventListenerCallback<NavigationContainerEventMap, 'options'>>();

  navigation.addListener('options', listener2);

  await act(() => {
    navigation.navigate('baz');
  });

  expect(listener2).toHaveBeenCalledTimes(1);
  expect(listener2.mock.calls[0]?.[0]?.data.options).toEqual({ g: 5 });
  expect(navigation.getCurrentOptions()).toEqual({ g: 5 });

  await act(() => {
    navigation.navigate('quxx');
  });

  expect(listener2).toHaveBeenCalledTimes(2);
  expect(listener2.mock.calls[1]?.[0]?.data.options).toEqual({ h: 9 });
  expect(navigation.getCurrentOptions()).toEqual({ h: 9 });
});

test('reports the parent screen options when its nested navigator is removed', async () => {
  const user = userEvent.setup();

  const TestNavigator = (props: Parameters<typeof useNavigationBuilder>[1]) => {
    const { descriptors, render } = useNavigationBuilder(TabRouter, props);

    return render(Object.values(descriptors).map((it) => it.render()));
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  let notifiedOptions: object | undefined;

  navigation.addListener('options', ({ data }) => {
    notifiedOptions = data.options;
  });

  const Nested = () => {
    const [mounted, setMounted] = React.useState(true);

    return (
      <>
        <Button
          title="Remove nested navigator"
          onPress={() => setMounted(false)}
        />
        {mounted ? (
          <TestNavigator>
            <Screen name="child" options={{ title: 'Child' }}>
              {() => null}
            </Screen>
          </TestNavigator>
        ) : null}
      </>
    );
  };

  await render(
    <BaseNavigationContainer ref={navigation}>
      <TestNavigator>
        <Screen
          name="parent"
          component={Nested}
          options={{ title: 'Parent' }}
        />
      </TestNavigator>
    </BaseNavigationContainer>
  );

  expect(notifiedOptions).toEqual({ title: 'Child' });

  await user.press(
    screen.getByRole('button', { name: 'Remove nested navigator' })
  );

  expect(notifiedOptions).toEqual({ title: 'Parent' });
});

test('reports the parent screen options when an initially hidden nested navigator is removed', async () => {
  const user = userEvent.setup();

  const TestNavigator = (props: Parameters<typeof useNavigationBuilder>[1]) => {
    const { descriptors, render } = useNavigationBuilder(TabRouter, props);

    return render(Object.values(descriptors).map((it) => it.render()));
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  let notifiedOptions: object | undefined;

  navigation.addListener('options', ({ data }) => {
    notifiedOptions = data.options;
  });

  const Nested = () => {
    const [mounted, setMounted] = React.useState(true);

    return (
      <>
        <Button
          title="Remove nested navigator"
          onPress={() => setMounted(false)}
        />
        {mounted ? (
          <React.Activity mode="hidden">
            <TestNavigator>
              <Screen name="child" options={{ title: 'Child' }}>
                {() => null}
              </Screen>
            </TestNavigator>
          </React.Activity>
        ) : null}
      </>
    );
  };

  const App = () => (
    <BaseNavigationContainer ref={navigation}>
      <TestNavigator>
        <Screen
          name="parent"
          component={Nested}
          options={{ title: 'Parent' }}
        />
      </TestNavigator>
    </BaseNavigationContainer>
  );

  const root = await render(<App />);

  await root.rerender(<App />);

  expect(notifiedOptions).toEqual({ title: 'Child' });

  await user.press(
    screen.getByRole('button', { name: 'Remove nested navigator' })
  );

  expect(notifiedOptions).toEqual({ title: 'Parent' });
});

test('reports options for the current route when the available screens change', async () => {
  const navigation = createNavigationContainerRef<ParamListBase>();

  let notifiedOptions: object | undefined;

  const TestNavigator = (props: Parameters<typeof useNavigationBuilder>[1]) => {
    const { state, descriptors, render } = useNavigationBuilder(
      TabRouter,
      props
    );

    const route = state.routes[state.index];

    return render(route ? descriptors[route.key]?.render() : null);
  };

  navigation.addListener('options', ({ data }) => {
    expect(data.options).toEqual({ title: navigation.getCurrentRoute()?.name });

    notifiedOptions = data.options;
  });

  const Test = ({ showSecond }: { showSecond: boolean }) => (
    <BaseNavigationContainer ref={navigation}>
      <TestNavigator>
        {showSecond ? (
          <Screen name="Second" options={{ title: 'Second' }}>
            {() => <Text>Second</Text>}
          </Screen>
        ) : (
          <Screen name="First" options={{ title: 'First' }}>
            {() => <Text>First</Text>}
          </Screen>
        )}
      </TestNavigator>
    </BaseNavigationContainer>
  );

  const root = await render(<Test showSecond={false} />);

  expect(notifiedOptions).toEqual({ title: 'First' });

  await root.rerender(<Test showSecond />);

  expect(screen.getByText('Second')).toBeOnTheScreen();

  expect(notifiedOptions).toEqual({ title: 'Second' });
});

test("keeps the current screen's options while the next screen is loading", async () => {
  const { promise, resolve } = Promise.withResolvers<void>();

  const navigation = createNavigationContainerRef<ParamListBase>();

  const events: object[] = [];

  const Second = () => {
    React.use(promise);

    return <Text>Second</Text>;
  };

  const FocusedNavigator = (
    props: Parameters<typeof useNavigationBuilder>[1]
  ) => {
    const { state, descriptors, render } = useNavigationBuilder(
      TabRouter,
      props
    );
    const route = state.routes[state.index];

    return render(route ? descriptors[route.key]?.render() : null);
  };

  await render(
    <BaseNavigationContainer ref={navigation}>
      <React.Suspense fallback={<Text>Loading</Text>}>
        <FocusedNavigator>
          <Screen name="first" options={{ title: 'First' }}>
            {() => <Text>First</Text>}
          </Screen>
          <Screen
            name="second"
            component={Second}
            options={{ title: 'Second' }}
          />
        </FocusedNavigator>
      </React.Suspense>
    </BaseNavigationContainer>
  );

  navigation.addListener('options', ({ data }) => events.push(data.options));

  await act(() => navigation.navigate('second'));

  expect(screen.getByText('First')).toBeOnTheScreen();

  expect(events).toEqual([]);

  await act(() => resolve());

  expect(screen.getByText('Second')).toBeOnTheScreen();

  expect(events).toEqual([{ title: 'Second' }]);
});

test("reports the active screen's options when switching between hidden screens", async () => {
  const navigation = createNavigationContainerRef<ParamListBase>();

  const events: object[] = [];

  const ActivityNavigator = (
    props: Parameters<typeof useNavigationBuilder>[1]
  ) => {
    const { state, descriptors, render } = useNavigationBuilder(
      TabRouter,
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

  await render(
    <BaseNavigationContainer ref={navigation}>
      <ActivityNavigator>
        <Screen name="first" options={{ title: 'First' }}>
          {() => <Text>First</Text>}
        </Screen>
        <Screen name="second" options={{ title: 'Second' }}>
          {() => <Text>Second</Text>}
        </Screen>
      </ActivityNavigator>
    </BaseNavigationContainer>
  );

  navigation.addListener('options', ({ data }) => events.push(data.options));

  await act(() => navigation.navigate('second'));

  expect(screen.getByText('Second')).toBeOnTheScreen();

  expect(navigation.getCurrentOptions()).toEqual({ title: 'Second' });

  expect(events).toEqual([{ title: 'Second' }]);

  events.length = 0;

  await act(() => navigation.navigate('first'));

  expect(screen.getByText('First')).toBeOnTheScreen();

  expect(navigation.getCurrentOptions()).toEqual({ title: 'First' });

  expect(events).toEqual([{ title: 'First' }]);
});

test('throws if there is no navigator rendered', async () => {
  expect.assertions(4);

  const navigation = createNavigationContainerRef<ParamListBase>();

  const element = (
    <BaseNavigationContainer ref={navigation}>{null}</BaseNavigationContainer>
  );

  await render(element);

  const spy = jest.spyOn(console, 'error').mockImplementation(() => {});

  // @ts-expect-error: intentionally dispatching an action outside the typed dispatch union
  navigation.dispatch({ type: 'WHATEVER' });
  navigation.resetRoot({ routes: [] });

  expect(spy.mock.calls[0]?.[0]).toMatch(
    "The 'navigation' object hasn't been initialized yet."
  );
  expect(spy.mock.calls[1]?.[0]).toMatch(
    "The 'navigation' object hasn't been initialized yet."
  );

  expect(navigation.canGoBack()).toBe(false);
  expect(navigation.getCurrentRoute()).toBeUndefined();

  spy.mockRestore();
});

test('warns for unhandled go back action', async () => {
  const navigation = createNavigationContainerRef<ParamListBase>();

  const TestNavigator = (props: TestNavigatorProps) => {
    const { state, descriptors, render } = useNavigationBuilder(
      MockRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const spy = jest.spyOn(console, 'error').mockImplementation(() => {});

  await render(
    <BaseNavigationContainer ref={navigation}>
      <TestNavigator>
        <Screen name="foo">{() => null}</Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  await act(() => navigation.goBack());

  expect(spy.mock.calls[0]?.[0]).toMatch(
    "The action 'GO_BACK' was not handled by any navigator."
  );
  expect(spy.mock.calls[0]?.[0]).toMatch('Is there any screen to go back to?');

  spy.mockRestore();
});

test('warns for unhandled navigate action without a screen name', async () => {
  const navigation = createNavigationContainerRef<ParamListBase>();

  const TestNavigator = (props: TestNavigatorProps) => {
    const { state, descriptors, render } = useNavigationBuilder(
      MockRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const spy = jest.spyOn(console, 'error').mockImplementation(() => {});

  await render(
    <BaseNavigationContainer ref={navigation}>
      <TestNavigator>
        <Screen name="foo">{() => null}</Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  // @ts-expect-error: intentionally dispatching an action outside the typed dispatch union
  await act(() => navigation.dispatch({ type: 'NAVIGATE', payload: {} }));

  expect(spy.mock.calls[0]?.[0]).toMatch(
    "The action 'NAVIGATE' with payload {} was not handled by any navigator."
  );
  expect(spy.mock.calls[0]?.[0]).toMatch(
    'You need to pass the name of the screen to navigate to.'
  );

  spy.mockRestore();
});

test('warns for unhandled drawer actions', async () => {
  const navigation = createNavigationContainerRef<
    ParamListBase,
    NavigationAction
  >();

  const TestNavigator = (props: TestNavigatorProps) => {
    const { state, descriptors, render } = useNavigationBuilder(
      MockRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const spy = jest.spyOn(console, 'error').mockImplementation(() => {});

  await render(
    <BaseNavigationContainer ref={navigation}>
      <TestNavigator>
        <Screen name="foo">{() => null}</Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  await act(() => navigation.dispatch({ type: 'OPEN_DRAWER' }));

  expect(spy.mock.calls[0]?.[0]).toMatch(
    "The action 'OPEN_DRAWER' was not handled by any navigator."
  );
  expect(spy.mock.calls[0]?.[0]).toMatch(
    'Is your screen inside a Drawer navigator?'
  );

  spy.mockRestore();
});

test("throws if the ref hasn't finished initializing", async () => {
  expect.assertions(1);

  const navigation = createNavigationContainerRef<ParamListBase>();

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

  const TestScreen = () => {
    React.useInsertionEffect(() => {
      const spy = jest.spyOn(console, 'error').mockImplementation(() => {});

      // @ts-expect-error: intentionally dispatching an action outside the typed dispatch union
      navigation.dispatch({ type: 'WHATEVER' });

      expect(spy.mock.calls[0]?.[0]).toMatch(
        "The 'navigation' object hasn't been initialized yet."
      );

      spy.mockRestore();
    }, []);

    return null;
  };

  const element = (
    <BaseNavigationContainer ref={navigation}>
      <TestNavigator>
        <Screen name="foo" component={TestScreen} />
      </TestNavigator>
    </BaseNavigationContainer>
  );

  await render(element);
});

test('handles action dispatched on the ref after navigator is rendered', async () => {
  function CurrentRouter(options: DefaultRouterOptions) {
    const CurrentMockRouter = MockRouter(options);
    const RootRouter: Router<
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

    return RootRouter;
  }

  const navigation = createNavigationContainerRef<ParamListBase>();
  const onStateChange = jest.fn();

  const TestNavigator = (props: any) => {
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

  const TestScreen = () => {
    React.useEffect(() => {
      // @ts-expect-error: intentionally dispatching an action outside the typed dispatch union
      navigation.dispatch({ type: 'REVERSE' });
    }, []);

    return null;
  };

  const element = (
    <BaseNavigationContainer ref={navigation} onStateChange={onStateChange}>
      <TestNavigator>
        <Screen name="foo" component={TestScreen} />
        <Screen name="bar">{() => null}</Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  await render(element);

  expect(onStateChange).toHaveBeenCalledWith({
    index: 0,
    key: '0',
    routeNames: ['foo', 'bar'],
    routes: [
      { key: 'bar', name: 'bar' },
      { key: 'foo', name: 'foo' },
    ],
    stale: false,
    type: 'test',
  });
});

test('fires onReady after navigator is rendered', async () => {
  const navigation = createNavigationContainerRef<ParamListBase>();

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

  const onReady = jest.fn();

  const element = (
    <BaseNavigationContainer ref={navigation} onReady={onReady}>
      {null}
    </BaseNavigationContainer>
  );

  const root = await render(element);

  expect(onReady).not.toHaveBeenCalled();
  expect(navigation.isReady()).toBe(false);

  await root.rerender(
    <BaseNavigationContainer ref={navigation} onReady={onReady}>
      <TestNavigator>
        <Screen name="foo">{() => null}</Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  expect(onReady).toHaveBeenCalledTimes(1);
  expect(navigation.isReady()).toBe(true);
});

test('invokes the unhandled action listener with the unhandled action', async () => {
  const navigation = createNavigationContainerRef<ParamListBase>();
  const fn = jest.fn();

  const TestNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      MockRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const TestScreen = () => <></>;

  await render(
    <BaseNavigationContainer ref={navigation} onUnhandledAction={fn}>
      <TestNavigator>
        <Screen name="foo" component={TestScreen} />
        <Screen name="bar" component={TestScreen} />
      </TestNavigator>
    </BaseNavigationContainer>
  );

  await act(() => navigation.navigate('bar'));
  await act(() => navigation.navigate('baz'));

  expect(fn).toHaveBeenCalledWith({
    payload: {
      name: 'baz',
    },
    type: 'NAVIGATE',
  });
});

test('works with state change events in independent nested container', async () => {
  const TestNavigator = (props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      MockRouter,
      props
    );

    return render(
      state.routes.map((route) => descriptors[route.key]?.render())
    );
  };

  const navigation = createNavigationContainerRef<ParamListBase>();

  const onStateChange = jest.fn();

  await render(
    <BaseNavigationContainer>
      <TestNavigator>
        <Screen name="foo">
          {() => (
            <NavigationIndependentTree>
              <BaseNavigationContainer
                ref={navigation}
                onStateChange={onStateChange}
              >
                <TestNavigator>
                  <Screen name="qux">{() => null}</Screen>
                  <Screen name="lex">{() => null}</Screen>
                </TestNavigator>
              </BaseNavigationContainer>
            </NavigationIndependentTree>
          )}
        </Screen>
        <Screen name="bar">{() => null}</Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  await act(() => navigation.navigate('lex'));

  expect(onStateChange).toHaveBeenCalledWith({
    index: 1,
    key: '1',
    routeNames: ['qux', 'lex'],
    routes: [
      { key: 'qux', name: 'qux' },
      { key: 'lex', name: 'lex' },
    ],
    stale: false,
    type: 'test',
  });

  expect(navigation.getRootState()).toEqual({
    index: 1,
    key: '1',
    routeNames: ['qux', 'lex'],
    routes: [
      { key: 'qux', name: 'qux' },
      { key: 'lex', name: 'lex' },
    ],
    stale: false,
    type: 'test',
  });
});

test('applies updates from parent and child navigators scheduled in the same phase', async () => {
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

  const Test = ({ expanded }: { expanded: boolean }) => (
    <BaseNavigationContainer ref={navigation}>
      <TestNavigator>
        <Screen name="parent-a">
          {() => (
            <TestNavigator>
              <Screen name="child-a">{() => null}</Screen>
              {expanded ? <Screen name="child-b">{() => null}</Screen> : null}
            </TestNavigator>
          )}
        </Screen>
        {expanded ? <Screen name="parent-b">{() => null}</Screen> : null}
      </TestNavigator>
    </BaseNavigationContainer>
  );

  const root = await render(<Test expanded={false} />);

  expect(navigation.getRootState()).toMatchObject({
    routeNames: ['parent-a'],
    routes: [{ name: 'parent-a', state: { routeNames: ['child-a'] } }],
  });

  await root.rerender(<Test expanded={true} />);

  expect(navigation.getRootState()).toMatchObject({
    routeNames: ['parent-a', 'parent-b'],
    routes: [
      { name: 'parent-a', state: { routeNames: ['child-a', 'child-b'] } },
    ],
  });
});

test('warns for duplicate route names nested inside each other', async () => {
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

  const TestScreen = () => <></>;

  const spy = jest.spyOn(console, 'warn').mockImplementation(() => {});

  await render(
    <BaseNavigationContainer>
      <TestNavigator>
        <Screen name="foo">
          {() => (
            <TestNavigator>
              <Screen name="foo" component={TestScreen} />
              <Screen name="baz" component={TestScreen} />
            </TestNavigator>
          )}
        </Screen>
        <Screen name="bar" component={TestScreen} />
      </TestNavigator>
    </BaseNavigationContainer>
  );

  expect(spy.mock.calls[0]?.[0]).toMatch(
    'Found screens with the same name nested inside one another.'
  );

  await render(
    <BaseNavigationContainer>
      <TestNavigator>
        <Screen name="qux">
          {() => (
            <TestNavigator>
              <Screen name="foo">
                {() => (
                  <TestNavigator>
                    <Screen name="foo" component={TestScreen} />
                    <Screen name="baz" component={TestScreen} />
                  </TestNavigator>
                )}
              </Screen>
              <Screen name="bar" component={TestScreen} />
            </TestNavigator>
          )}
        </Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  expect(spy.mock.calls[1]?.[0]).toMatch(
    'Found screens with the same name nested inside one another.'
  );

  await render(
    <BaseNavigationContainer>
      <TestNavigator initialRouteName="bar">
        <Screen name="foo" component={TestScreen} />
        <Screen name="bar">
          {() => (
            <TestNavigator>
              <Screen name="foo" component={TestScreen} />
              <Screen name="baz" component={TestScreen} />
            </TestNavigator>
          )}
        </Screen>
      </TestNavigator>
    </BaseNavigationContainer>
  );

  expect(spy).toHaveBeenCalledTimes(2);

  spy.mockRestore();
});
