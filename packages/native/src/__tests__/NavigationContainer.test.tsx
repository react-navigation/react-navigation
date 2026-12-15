import { afterEach, expect, jest, test } from '@jest/globals';
import {
  createNavigationContainerRef,
  createNavigatorFactory,
  type NavigationState,
  type ParamListBase,
  StackRouter,
  useNavigationBuilder,
} from '@react-navigation/core';
import { act, render, screen, waitFor } from '@testing-library/react-native';
import { Text } from 'react-native';

import { NavigationContainer } from '../NavigationContainer';

afterEach(() => {
  jest.restoreAllMocks();
});

test('renders fallback before state is restored asynchronously', async () => {
  const createStackNavigator = createNavigatorFactory((props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    const route = state.routes[state.index];

    return render(route ? descriptors[route.key]?.render() : null);
  });

  const Stack = createStackNavigator();

  const TestScreen = ({ route }: any): any => (
    <Text>
      {route.name}
      {JSON.stringify(route.params)}
    </Text>
  );

  const navigation = createNavigationContainerRef<ParamListBase>();

  const { promise, resolve } = Promise.withResolvers<string | undefined>();

  await render(
    <NavigationContainer
      ref={navigation}
      fallback={<Text>Loading</Text>}
      persistor={{
        persist() {},
        restore: () => promise,
      }}
    >
      <Stack.Navigator>
        <Stack.Screen name="Home" component={TestScreen} />
        <Stack.Screen name="Profile" component={TestScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );

  expect(screen.getByText('Loading')).toBeOnTheScreen();
  expect(screen.queryByText('Home')).not.toBeOnTheScreen();

  await act(() => {
    resolve(
      JSON.stringify({
        routes: [{ name: 'Profile', params: { user: 'jane' } }],
      })
    );
  });

  expect(screen.getByText('Profile{"user":"jane"}')).toBeOnTheScreen();
  expect(screen.queryByText('Loading')).not.toBeOnTheScreen();

  expect(navigation.getCurrentRoute()).toMatchObject({
    name: 'Profile',
    params: { user: 'jane' },
  });
});

test('restores state with a custom parser', async () => {
  const createStackNavigator = createNavigatorFactory((props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    const route = state.routes[state.index];

    return render(route ? descriptors[route.key]?.render() : null);
  });

  const Stack = createStackNavigator();

  const TestScreen = ({ route }: any): any => (
    <Text>
      {route.name}
      {JSON.stringify(route.params)}
    </Text>
  );

  const parse = jest.fn((state: string | undefined) =>
    state === 'profile:jane'
      ? {
          routes: [{ name: 'Profile', params: { user: 'jane' } }],
        }
      : undefined
  );

  const navigation = createNavigationContainerRef<ParamListBase>();

  await render(
    <NavigationContainer
      ref={navigation}
      persistor={{
        persist() {},
        restore: () => 'profile:jane',
        parse,
      }}
    >
      <Stack.Navigator>
        <Stack.Screen name="Home" component={TestScreen} />
        <Stack.Screen name="Profile" component={TestScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );

  expect(parse).toHaveBeenCalledWith('profile:jane');
  expect(screen.getByText('Profile{"user":"jane"}')).toBeOnTheScreen();
  expect(navigation.getCurrentRoute()).toMatchObject({
    name: 'Profile',
    params: { user: 'jane' },
  });
});

test('persists state from a custom stringifier', async () => {
  const createStackNavigator = createNavigatorFactory((props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    const route = state.routes[state.index];

    return render(route ? descriptors[route.key]?.render() : null);
  });

  const Stack = createStackNavigator();

  const TestScreen = ({ route }: any): any => <Text>{route.name}</Text>;

  const persist = jest.fn<(state: string | undefined) => void>();
  const stringify = jest.fn((state: NavigationState | undefined) =>
    state ? 'serialized-state' : undefined
  );

  const navigation = createNavigationContainerRef<ParamListBase>();

  await render(
    <NavigationContainer
      ref={navigation}
      persistor={{
        persist,
        restore: () => undefined,
        stringify,
      }}
    >
      <Stack.Navigator>
        <Stack.Screen name="Home" component={TestScreen} />
        <Stack.Screen name="Profile" component={TestScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );

  await act(() => navigation.current?.navigate('Profile'));

  await waitFor(() => {
    expect(persist).toHaveBeenLastCalledWith('serialized-state');
  });

  expect(stringify).toHaveBeenLastCalledWith(navigation.getRootState());
  expect(screen.getByText('Profile')).toBeOnTheScreen();
});

test('persists and restores params with a custom stringify and parse in the linking config', async () => {
  const createStackNavigator = createNavigatorFactory((props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    const route = state.routes[state.index];

    return render(route ? descriptors[route.key]?.render() : null);
  });

  const Stack = createStackNavigator();

  const TestScreen = ({ route }: any): any => (
    <Text>
      {route.name}
      {route.params?.date instanceof Date
        ? ` ${route.params.date.toISOString()}`
        : null}
    </Text>
  );

  const linking = {
    prefixes: [],
    config: {
      screens: {
        Home: '',
        Profile: {
          path: 'profile/:date',
          stringify: { date: (value: Date) => value.toISOString() },
          parse: { date: (value: string) => new Date(value) },
        },
      },
    },
  };

  const persist = jest.fn<(state: string | undefined) => void>();

  const navigation = createNavigationContainerRef<ParamListBase>();

  const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});

  const { unmount } = await render(
    <NavigationContainer
      ref={navigation}
      linking={linking}
      persistor={{ persist, restore: () => undefined }}
    >
      <Stack.Navigator>
        <Stack.Screen name="Home" component={TestScreen} />
        <Stack.Screen name="Profile" component={TestScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );

  await screen.findByText('Home');

  await act(() => navigation.navigate('Profile', { date: new Date(0) }));

  await waitFor(() => {
    expect(persist).toHaveBeenCalled();
  });

  expect(warn).not.toHaveBeenCalled();

  const persisted = persist.mock.lastCall?.[0];

  await unmount();

  await render(
    <NavigationContainer
      linking={linking}
      persistor={{ persist() {}, restore: () => persisted }}
    >
      <Stack.Navigator>
        <Stack.Screen name="Home" component={TestScreen} />
        <Stack.Screen name="Profile" component={TestScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );

  expect(
    await screen.findByText('Profile 1970-01-01T00:00:00.000Z')
  ).toBeOnTheScreen();
});

test("doesn't persist state with non-serializable values", async () => {
  const createStackNavigator = createNavigatorFactory((props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    const route = state.routes[state.index];

    return render(route ? descriptors[route.key]?.render() : null);
  });

  const Stack = createStackNavigator();

  const TestScreen = ({ route }: any): any => <Text>{route.name}</Text>;

  const persist = jest.fn<(state: string | undefined) => void>();

  const navigation = createNavigationContainerRef<ParamListBase>();

  const error = jest.spyOn(console, 'error').mockImplementation(() => {});

  jest.spyOn(console, 'warn').mockImplementation(() => {});

  await render(
    <NavigationContainer
      ref={navigation}
      persistor={{ persist, restore: () => undefined }}
    >
      <Stack.Navigator>
        <Stack.Screen name="Home" component={TestScreen} />
        <Stack.Screen name="Profile" component={TestScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );

  await act(() => navigation.navigate('Profile', { onDone: () => null }));

  expect(screen.getByText('Profile')).toBeOnTheScreen();

  expect(persist).not.toHaveBeenCalled();

  expect(error).toHaveBeenCalledWith(
    'Failed to stringify the navigation state. The state will not be persisted.',
    expect.objectContaining({
      message:
        'The navigation state contains a value that cannot be serialized at Profile > params.onDone (Function).',
    })
  );
});

test('discards persisted state with an invalid shape', async () => {
  const createStackNavigator = createNavigatorFactory((props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    const route = state.routes[state.index];

    return render(route ? descriptors[route.key]?.render() : null);
  });

  const Stack = createStackNavigator();

  const TestScreen = ({ route }: any): any => <Text>{route.name}</Text>;

  const error = jest.spyOn(console, 'error').mockImplementation(() => {});

  await render(
    <NavigationContainer
      persistor={{
        persist() {},
        restore: () => '{"routes":[{"name":"Profile","state":{"routes":4}}]}',
      }}
    >
      <Stack.Navigator>
        <Stack.Screen name="Home" component={TestScreen} />
        <Stack.Screen name="Profile" component={TestScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );

  expect(screen.getByText('Home')).toBeOnTheScreen();

  expect(error).toHaveBeenCalledWith(
    'Failed to parse the restored navigation state. The state will be initialized based on the navigation tree.',
    expect.objectContaining({
      message: 'The persisted navigation state is invalid.',
    })
  );
});

test('warns for non-serializable values in navigation state', async () => {
  const createStackNavigator = createNavigatorFactory((props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    const route = state.routes[state.index];

    return render(route ? descriptors[route.key]?.render() : null);
  });

  const Stack = createStackNavigator();

  const TestScreen = () => null;

  const navigation = createNavigationContainerRef<ParamListBase>();

  const spy = jest.spyOn(console, 'warn').mockImplementation(() => {});

  await render(
    <NavigationContainer ref={navigation}>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={TestScreen} />
        <Stack.Screen name="Profile" component={TestScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );

  await act(() => navigation.navigate('Profile', { callback: () => null }));

  expect(spy).toHaveBeenCalledWith(
    "Non-serializable values were found in the navigation state. Check:\n\nProfile > params.callback (Function)\n\nThis can break usage such as persisting and restoring state. This might happen if you passed non-serializable values such as function, class instances etc. in params. If you need to use components with callbacks in your options, you can use 'navigation.setOptions' instead. See https://reactnavigation.org/docs/troubleshooting#i-get-the-warning-non-serializable-values-were-found-in-the-navigation-state for more details."
  );
});

test('renders navigation tree immediately when state is restored synchronously', async () => {
  const createStackNavigator = createNavigatorFactory((props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    const route = state.routes[state.index];

    return render(route ? descriptors[route.key]?.render() : null);
  });

  const Stack = createStackNavigator();

  const TestScreen = ({ route }: any): any => (
    <Text>
      {route.name}
      {JSON.stringify(route.params)}
    </Text>
  );

  const navigation = createNavigationContainerRef<ParamListBase>();

  await render(
    <NavigationContainer
      ref={navigation}
      fallback={<Text>Loading</Text>}
      persistor={{
        persist() {},
        restore: () =>
          JSON.stringify({
            routes: [{ name: 'Profile', params: { user: 'jane' } }],
          }),
      }}
    >
      <Stack.Navigator>
        <Stack.Screen name="Home" component={TestScreen} />
        <Stack.Screen name="Profile" component={TestScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );

  expect(screen.getByText('Profile{"user":"jane"}')).toBeOnTheScreen();
  expect(screen.queryByText('Loading')).not.toBeOnTheScreen();

  expect(navigation.getCurrentRoute()).toMatchObject({
    name: 'Profile',
    params: { user: 'jane' },
  });
});

test('renders normally when state restoration throws', async () => {
  const createStackNavigator = createNavigatorFactory((props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    const route = state.routes[state.index];

    return render(route ? descriptors[route.key]?.render() : null);
  });

  const Stack = createStackNavigator();

  const TestScreen = ({ route }: any): any => (
    <Text>
      {route.name}
      {JSON.stringify(route.params)}
    </Text>
  );

  const navigation = createNavigationContainerRef<ParamListBase>();

  const spy = jest.spyOn(console, 'error').mockImplementation(() => {});

  await render(
    <NavigationContainer
      ref={navigation}
      persistor={{
        persist() {},
        restore() {
          throw new Error('Failed');
        },
      }}
    >
      <Stack.Navigator>
        <Stack.Screen name="Home" component={TestScreen} />
        <Stack.Screen name="Profile" component={TestScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );

  expect(screen.getByText('Home')).toBeOnTheScreen();

  await waitFor(() => {
    expect(navigation.getCurrentRoute()?.name).toBe('Home');
  });

  expect(spy).toHaveBeenCalledWith(
    'Failed to restore navigation state. The state will be initialized based on the navigation tree.',
    expect.objectContaining({
      message: 'Failed',
    })
  );
});

test('renders normally when state restoration rejects', async () => {
  const createStackNavigator = createNavigatorFactory((props: any) => {
    const { state, descriptors, render } = useNavigationBuilder(
      StackRouter,
      props
    );

    const route = state.routes[state.index];

    return render(route ? descriptors[route.key]?.render() : null);
  });

  const Stack = createStackNavigator();

  const TestScreen = ({ route }: any): any => (
    <Text>
      {route.name}
      {JSON.stringify(route.params)}
    </Text>
  );

  const navigation = createNavigationContainerRef<ParamListBase>();

  const spy = jest.spyOn(console, 'error').mockImplementation(() => {});

  await render(
    <NavigationContainer
      ref={navigation}
      persistor={{
        persist() {},
        restore() {
          return Promise.reject(new Error('Failed'));
        },
      }}
    >
      <Stack.Navigator>
        <Stack.Screen name="Home" component={TestScreen} />
        <Stack.Screen name="Profile" component={TestScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );

  await waitFor(() => {
    expect(screen.getByText('Home')).toBeOnTheScreen();
    expect(navigation.getCurrentRoute()?.name).toBe('Home');
  });

  expect(spy).toHaveBeenCalledWith(
    'Failed to restore navigation state. The state will be initialized based on the navigation tree.',
    expect.objectContaining({
      message: 'Failed',
    })
  );
});
