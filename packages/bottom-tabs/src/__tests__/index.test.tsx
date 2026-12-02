import { afterEach, expect, jest, test } from '@jest/globals';
import {
  CommonActions,
  createNavigationContainerRef,
  createNavigatorFactory,
  NavigationContainer,
  type NavigatorScreenParams,
  StackRouter,
  useNavigationBuilder,
} from '@react-navigation/native';
import { act, render, screen, userEvent } from '@testing-library/react-native';
import { useEffect } from 'react';
import {
  Animated,
  Keyboard,
  type KeyboardEventName,
  Text,
  View,
} from 'react-native';

import {
  type BottomTabScreenProps,
  createBottomTabNavigator,
  useTabAnimation,
} from '../index';

type BottomTabParamList = {
  A: undefined;
  B: undefined;
};

jest.useFakeTimers();

afterEach(() => {
  jest.restoreAllMocks();
});

test('renders a bottom tab navigator with screens', async () => {
  const Test = ({ route }: BottomTabScreenProps<BottomTabParamList>) => (
    <View>
      <Text>Screen {route.name}</Text>
    </View>
  );

  const Tab = createBottomTabNavigator<BottomTabParamList>();
  const user = userEvent.setup();

  await render(
    <NavigationContainer>
      <Tab.Navigator implementation="custom">
        <Tab.Screen name="A" component={Test} />
        <Tab.Screen name="B" component={Test} />
      </Tab.Navigator>
    </NavigationContainer>
  );

  expect(screen.getByText('Screen A')).not.toBeNull();
  expect(screen.queryByText('Screen B')).toBeNull();

  expect(
    screen.getAllByRole('button', { name: /(A|B), (selected|unselected)/ })
  ).toHaveLength(2);

  await user.press(screen.getByRole('button', { name: 'B, unselected' }));

  expect(screen.getByText('Screen B')).not.toBeNull();
});

test('handles screens preloading', async () => {
  const Tab = createBottomTabNavigator<BottomTabParamList>();

  const navigation = createNavigationContainerRef<BottomTabParamList>();

  await render(
    <NavigationContainer ref={navigation}>
      <Tab.Navigator implementation="custom">
        <Tab.Screen name="A">{() => null}</Tab.Screen>
        <Tab.Screen name="B">{() => <Text>Screen B</Text>}</Tab.Screen>
      </Tab.Navigator>
    </NavigationContainer>
  );

  expect(
    screen.queryByText('Screen B', { includeHiddenElements: true })
  ).toBeNull();

  await act(() => navigation.preload('B'));

  expect(
    screen.getByText('Screen B', { includeHiddenElements: true })
  ).not.toBeNull();
});

test('tab bar cannot be tapped when hidden', async () => {
  // @ts-expect-error: mock implementation for testing
  const listeners: Record<
    KeyboardEventName,
    Parameters<typeof Keyboard.addListener>[1][]
  > = {
    keyboardWillShow: [],
    keyboardWillHide: [],
  };

  const spy = jest
    .spyOn(Keyboard, 'addListener')
    .mockImplementation((name, callback) => {
      listeners[name].push(callback);

      return {
        remove: () => {
          listeners[name] = listeners[name].filter((c) => c !== callback);
        },
      };
    });

  const Test = ({ route }: BottomTabScreenProps<BottomTabParamList>) => (
    <View>
      <Text>Screen {route.name}</Text>
    </View>
  );

  const Tab = createBottomTabNavigator<BottomTabParamList>();
  const user = userEvent.setup();

  await render(
    <NavigationContainer>
      <Tab.Navigator
        implementation="custom"
        screenOptions={{
          tabBarHideOnKeyboard: true,
        }}
      >
        <Tab.Screen name="A" component={Test} />
        <Tab.Screen name="B" component={Test} />
      </Tab.Navigator>
    </NavigationContainer>
  );

  expect(screen.queryByText('Screen B')).toBeNull();

  await user.press(screen.getByRole('button', { name: 'B, unselected' }));

  await act(() => jest.runAllTimers());

  expect(screen.getByText('Screen B')).not.toBeNull();

  await act(() => {
    // Show the keyboard to hide the tab bar
    listeners.keyboardWillShow.forEach((listener) =>
      // @ts-expect-error: mock event
      listener({})
    );
  });

  await user.press(screen.getByRole('button', { name: 'A, unselected' }));

  await act(() => jest.runAllTimers());

  expect(screen.queryByText('Screen A')).toBeNull();
  expect(screen.getByText('Screen B')).not.toBeNull();

  spy.mockRestore();
});

test('inactiveBehavior="none" keeps effects active when switching tabs', async () => {
  let effectActive = false;

  const ScreenA = () => {
    useEffect(() => {
      effectActive = true;
      return () => {
        effectActive = false;
      };
    }, []);
    return null;
  };

  const Tab = createBottomTabNavigator<BottomTabParamList>();
  const navigation = createNavigationContainerRef<BottomTabParamList>();

  await render(
    <NavigationContainer ref={navigation}>
      <Tab.Navigator implementation="custom">
        <Tab.Screen
          name="A"
          component={ScreenA}
          options={{ inactiveBehavior: 'none' }}
        />
        <Tab.Screen name="B">{() => null}</Tab.Screen>
      </Tab.Navigator>
    </NavigationContainer>
  );

  expect(effectActive).toBe(true);

  await act(() => navigation.navigate('B'));

  expect(effectActive).toBe(true);
});

test('default inactiveBehavior="pause" unmounts effects when switching tabs', async () => {
  let effectActive = false;

  const ScreenA = () => {
    useEffect(() => {
      effectActive = true;
      return () => {
        effectActive = false;
      };
    }, []);
    return null;
  };

  const Tab = createBottomTabNavigator<BottomTabParamList>();
  const navigation = createNavigationContainerRef<BottomTabParamList>();

  await render(
    <NavigationContainer ref={navigation}>
      <Tab.Navigator implementation="custom">
        <Tab.Screen name="A" component={ScreenA} />
        <Tab.Screen name="B">{() => null}</Tab.Screen>
      </Tab.Navigator>
    </NavigationContainer>
  );

  expect(effectActive).toBe(true);

  await act(() => navigation.navigate('B'));

  expect(effectActive).toBe(true);

  await act(() => jest.runAllTimers());
  await act(() => jest.runAllTimers());

  expect(effectActive).toBe(false);
});

test('preloading a screen runs effects', async () => {
  let effectActive = false;

  const ScreenB = () => {
    useEffect(() => {
      effectActive = true;
      return () => {
        effectActive = false;
      };
    }, []);
    return null;
  };

  const Tab = createBottomTabNavigator<BottomTabParamList>();
  const navigation = createNavigationContainerRef<BottomTabParamList>();

  await render(
    <NavigationContainer ref={navigation}>
      <Tab.Navigator implementation="custom">
        <Tab.Screen name="A">{() => null}</Tab.Screen>
        <Tab.Screen name="B" component={ScreenB} />
      </Tab.Navigator>
    </NavigationContainer>
  );

  expect(effectActive).toBe(false);

  await act(() => navigation.preload('B'));

  expect(effectActive).toBe(true);
});

test('lazy=false pre-renders screen with effects active, pauses after first visit', async () => {
  let effectActive = false;

  const ScreenB = () => {
    useEffect(() => {
      effectActive = true;
      return () => {
        effectActive = false;
      };
    }, []);
    return <Text>Screen B</Text>;
  };

  const Tab = createBottomTabNavigator<BottomTabParamList>();
  const navigation = createNavigationContainerRef<BottomTabParamList>();

  await render(
    <NavigationContainer ref={navigation}>
      <Tab.Navigator implementation="custom">
        <Tab.Screen name="A">{() => null}</Tab.Screen>
        <Tab.Screen name="B" component={ScreenB} options={{ lazy: false }} />
      </Tab.Navigator>
    </NavigationContainer>
  );

  expect(
    screen.getByText('Screen B', { includeHiddenElements: true })
  ).not.toBeNull();

  expect(effectActive).toBe(true);

  await act(() => navigation.navigate('B'));
  await act(() => navigation.navigate('A'));

  expect(effectActive).toBe(true);

  await act(() => jest.runAllTimers());
  await act(() => jest.runAllTimers());

  expect(effectActive).toBe(false);
});

test('pops nested stack to top on blur even when tab transition animation is interrupted', async () => {
  const createStackNavigator = createNavigatorFactory(
    (props: Parameters<typeof useNavigationBuilder>[1]) => {
      const { state, descriptors, render } = useNavigationBuilder(
        StackRouter,
        props
      );

      return render(
        state.routes.map((route) => {
          const descriptor = descriptors[route.key];

          if (descriptor == null) {
            throw new Error(
              `Couldn't find a descriptor for route '${route.key}'.`
            );
          }

          return descriptor.render();
        })
      );
    }
  );

  type NestedParamList = { Root: undefined; Detail: undefined };

  type TabParamList = {
    A: NavigatorScreenParams<NestedParamList>;
    B: undefined;
    C: undefined;
  };

  const Stack = createStackNavigator<NestedParamList>();

  const NestedStack = () => (
    <Stack.Navigator>
      <Stack.Screen name="Root">{() => null}</Stack.Screen>
      <Stack.Screen name="Detail">{() => null}</Stack.Screen>
    </Stack.Navigator>
  );

  const Tab = createBottomTabNavigator<TabParamList>();
  const navigation = createNavigationContainerRef<TabParamList>();

  await render(
    <NavigationContainer ref={navigation}>
      <Tab.Navigator
        implementation="custom"
        screenOptions={{ animation: 'fade' }}
      >
        <Tab.Screen
          name="A"
          component={NestedStack}
          options={{ popToTopOnBlur: true }}
        />
        <Tab.Screen name="B">{() => null}</Tab.Screen>
        <Tab.Screen name="C">{() => null}</Tab.Screen>
      </Tab.Navigator>
    </NavigationContainer>
  );

  await act(() =>
    navigation.navigate('A', {
      screen: 'Detail',
    })
  );

  expect(navigation.getRootState()).toEqual(
    expect.objectContaining({
      routes: expect.arrayContaining([
        expect.objectContaining({
          name: 'A',
          state: expect.objectContaining({
            routes: [
              expect.objectContaining({ name: 'Root' }),
              expect.objectContaining({ name: 'Detail' }),
            ],
          }),
        }),
      ]),
    })
  );

  await act(() => navigation.navigate('B'));

  await act(() => jest.advanceTimersByTime(1));

  await act(() => navigation.navigate('C'));

  expect(navigation.getRootState()).toEqual(
    expect.objectContaining({
      routes: expect.arrayContaining([
        expect.objectContaining({
          name: 'A',
          state: expect.objectContaining({
            routes: [expect.objectContaining({ name: 'Root' })],
          }),
        }),
      ]),
    })
  );
});

test('keeps tab transition running when navigating to a nested screen in a visited tab', async () => {
  const createStackNavigator = createNavigatorFactory(
    (props: Parameters<typeof useNavigationBuilder>[1]) => {
      const { state, descriptors, render } = useNavigationBuilder(
        StackRouter,
        props
      );

      return render(
        state.routes.map((route) => descriptors[route.key]?.render())
      );
    }
  );

  type NestedParamList = { Root: undefined; Inner: { x: number } };

  type TabParamList = {
    A: undefined;
    B: NavigatorScreenParams<NestedParamList> | undefined;
  };

  const Stack = createStackNavigator<NestedParamList>();

  const progress: Record<string, Animated.Value> = {};

  const Progress = ({ name }: { name: string }) => {
    progress[name] = useTabAnimation().current.progress;

    return null;
  };

  const NestedStack = () => (
    <Stack.Navigator>
      <Stack.Screen name="Root">{() => <Progress name="B" />}</Stack.Screen>
      <Stack.Screen name="Inner">{() => null}</Stack.Screen>
    </Stack.Navigator>
  );

  const Tab = createBottomTabNavigator<TabParamList>();
  const navigation = createNavigationContainerRef<TabParamList>();

  await render(
    <NavigationContainer ref={navigation}>
      <Tab.Navigator
        implementation="custom"
        screenOptions={{ animation: 'shift' }}
      >
        <Tab.Screen name="A">{() => <Progress name="A" />}</Tab.Screen>
        <Tab.Screen name="B" component={NestedStack} />
      </Tab.Navigator>
    </NavigationContainer>
  );

  // Visit the tab first so that it has a nested state
  await act(() => navigation.navigate('B'));
  await act(() => jest.runAllTimers());
  await act(() => navigation.navigate('A'));
  await act(() => jest.runAllTimers());

  const timing = jest.spyOn(Animated, 'timing');

  await act(() =>
    navigation.navigate('B', { screen: 'Inner', params: { x: 1 } })
  );

  await act(() => jest.runAllTimers());

  expect(navigation.getCurrentRoute()?.name).toBe('Inner');

  const getAnimations = (value: Animated.Value | undefined) =>
    timing.mock.calls
      .filter(([animatedValue]) => animatedValue === value)
      .map(([, config]) => config);

  // Each tab is animated once with the shift transition
  // The nested navigation must not restart or skip the transition
  expect(getAnimations(progress.A)).toEqual([
    expect.objectContaining({ toValue: -1, duration: 150 }),
  ]);

  expect(getAnimations(progress.B)).toEqual([
    expect.objectContaining({ toValue: 0, duration: 150 }),
  ]);
});

test('pauses the previous tab after popToTopOnBlur updates its state at the end of the transition', async () => {
  const createStackNavigator = createNavigatorFactory(
    (props: Parameters<typeof useNavigationBuilder>[1]) => {
      const { state, descriptors, render } = useNavigationBuilder(
        StackRouter,
        props
      );

      return render(
        state.routes.map((route) => descriptors[route.key]?.render())
      );
    }
  );

  type NestedParamList = { Root: undefined; Detail: undefined };

  type TabParamList = {
    A: NavigatorScreenParams<NestedParamList> | undefined;
    B: undefined;
  };

  let effectActive = false;

  const Root = () => {
    useEffect(() => {
      effectActive = true;
      return () => {
        effectActive = false;
      };
    }, []);
    return null;
  };

  const Stack = createStackNavigator<NestedParamList>();

  const NestedStack = () => (
    <Stack.Navigator>
      <Stack.Screen name="Root" component={Root} />
      <Stack.Screen name="Detail">{() => null}</Stack.Screen>
    </Stack.Navigator>
  );

  const Tab = createBottomTabNavigator<TabParamList>();
  const navigation = createNavigationContainerRef<TabParamList>();

  await render(
    <NavigationContainer ref={navigation}>
      <Tab.Navigator
        implementation="custom"
        screenOptions={{ animation: 'shift' }}
      >
        <Tab.Screen
          name="A"
          component={NestedStack}
          options={{ popToTopOnBlur: true }}
        />
        <Tab.Screen name="B">{() => null}</Tab.Screen>
      </Tab.Navigator>
    </NavigationContainer>
  );

  await act(() => navigation.navigate('A', { screen: 'Detail' }));

  expect(effectActive).toBe(true);

  await act(() => navigation.navigate('B'));

  // Advance in steps shorter than the delay after the animation
  // So the popToTop dispatched when it ends is rendered during that delay
  for (let i = 0; i < 20; i++) {
    await act(() => jest.advanceTimersByTime(16));
  }

  await act(() => jest.runAllTimers());
  await act(() => jest.runAllTimers());

  expect(navigation.getRootState()).toEqual(
    expect.objectContaining({
      routes: expect.arrayContaining([
        expect.objectContaining({
          name: 'A',
          state: expect.objectContaining({
            routes: [expect.objectContaining({ name: 'Root' })],
          }),
        }),
      ]),
    })
  );

  expect(effectActive).toBe(false);
});

test('updates tab positions when tabs are reordered without changing focus', async () => {
  const progress: Record<string, Animated.Value> = {};

  const Progress = ({ name }: { name: string }) => {
    progress[name] = useTabAnimation().current.progress;

    return null;
  };

  const Tab = createBottomTabNavigator();

  // Keys that would collide if the order was compared by joining them
  const initialState = {
    index: 1,
    routes: [
      { name: 'B', key: 'x' },
      { name: 'A', key: 'x\nx' },
      { name: 'C', key: 'x\nx\nx' },
    ],
  };

  const App = ({ order }: { order: string[] }) => (
    <NavigationContainer initialState={initialState}>
      <Tab.Navigator
        implementation="custom"
        screenOptions={{ animation: 'shift', lazy: false }}
      >
        {order.map((name) => (
          <Tab.Screen key={name} name={name}>
            {() => <Progress name={name} />}
          </Tab.Screen>
        ))}
      </Tab.Navigator>
    </NavigationContainer>
  );

  const root = await render(<App order={['B', 'A', 'C']} />);

  await act(() => jest.runAllTimers());

  const timing = jest.spyOn(Animated, 'timing');

  // The focused tab keeps its key and its index
  await root.rerender(<App order={['C', 'A', 'B']} />);
  await act(() => jest.runAllTimers());

  const getAnimations = (value: Animated.Value | undefined) =>
    timing.mock.calls
      .filter(([animatedValue]) => animatedValue === value)
      .map(([, config]) => config);

  // B is now after the focused tab, so the next shift must start from the right
  expect(getAnimations(progress.B)).toEqual([
    expect.objectContaining({ toValue: 1 }),
  ]);

  expect(getAnimations(progress.C)).toEqual([
    expect.objectContaining({ toValue: -1 }),
  ]);
});

test('keeps tab transition running when params change during the transition', async () => {
  const progress: Record<string, Animated.Value> = {};

  const Progress = ({ name }: { name: string }) => {
    progress[name] = useTabAnimation().current.progress;

    return null;
  };

  const Tab = createBottomTabNavigator<{ A: undefined; B: { x: number } }>();
  const navigation = createNavigationContainerRef<{
    A: undefined;
    B: { x: number };
  }>();

  await render(
    <NavigationContainer ref={navigation}>
      <Tab.Navigator
        implementation="custom"
        screenOptions={{ animation: 'shift' }}
      >
        <Tab.Screen name="A">{() => <Progress name="A" />}</Tab.Screen>
        <Tab.Screen name="B">{() => <Progress name="B" />}</Tab.Screen>
      </Tab.Navigator>
    </NavigationContainer>
  );

  const timing = jest.spyOn(Animated, 'timing');

  await act(() => navigation.navigate('B', { x: 1 }));

  await act(() =>
    navigation.dispatch({
      ...CommonActions.setParams({ x: 2 }),
      source: navigation.getCurrentRoute()?.key,
    })
  );

  await act(() => jest.runAllTimers());

  expect(navigation.getCurrentRoute()?.params).toEqual({ x: 2 });

  const getAnimations = (value: Animated.Value | undefined) =>
    timing.mock.calls
      .filter(([animatedValue]) => animatedValue === value)
      .map(([, config]) => config);

  expect(getAnimations(progress.A)).toEqual([
    expect.objectContaining({ toValue: -1, duration: 150 }),
  ]);

  expect(getAnimations(progress.B)).toEqual([
    expect.objectContaining({ toValue: 0, duration: 150 }),
  ]);
});
