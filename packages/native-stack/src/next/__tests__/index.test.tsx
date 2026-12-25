import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals';
import {
  CommonActions,
  createNavigationContainerRef,
  NavigationContainer,
  type NavigationContainerRefWithCurrent,
  StackActions,
  useIsFocused,
} from '@react-navigation/native';
import {
  act,
  fireEvent,
  isHiddenFromAccessibility,
  render,
  screen,
} from '@testing-library/react-native';
import * as React from 'react';
import { Text } from 'react-native';

import type {
  NativeStackNavigationOptions,
  NativeStackScreenProps,
} from '../../types';
import { createNativeStackNavigator } from '../index';

type RouteName = 'A' | 'B' | 'C' | 'D' | 'E';

type ParamList = Record<RouteName, { title?: string } | undefined>;

type Options = Partial<
  Record<
    RouteName,
    | NativeStackNavigationOptions
    | ((
        props: NativeStackScreenProps<ParamList, RouteName>
      ) => NativeStackNavigationOptions)
  >
>;

const ROUTE_NAMES: RouteName[] = ['A', 'B', 'C', 'D', 'E'];

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.runOnlyPendingTimers();
  jest.useRealTimers();
  jest.restoreAllMocks();
});

const TestScreen = ({ route }: NativeStackScreenProps<ParamList>) => (
  <Text>Screen {route.name}</Text>
);

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: Error | null }
> {
  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  override state: { error: Error | null } = { error: null };

  override render() {
    if (this.state.error) {
      return <Text>{this.state.error.message}</Text>;
    }

    return this.props.children;
  }
}

const renderStack = async (
  initialRouteNames: RouteName[],
  {
    options,
    components,
    wrapper: Wrapper = React.Fragment,
  }: {
    options?: Options;
    components?: Partial<
      Record<
        RouteName,
        React.ComponentType<NativeStackScreenProps<ParamList, RouteName>>
      >
    >;
    wrapper?: React.ComponentType<{ children: React.ReactNode }>;
  } = {}
) => {
  const Stack = createNativeStackNavigator<ParamList>();

  const navigation = createNavigationContainerRef<ParamList>();

  await render(
    <Wrapper>
      <NavigationContainer
        ref={navigation}
        initialState={{
          index: initialRouteNames.length - 1,
          routes: initialRouteNames.map((name) => ({ name })),
        }}
      >
        <Stack.Navigator>
          {ROUTE_NAMES.map((name) => (
            <Stack.Screen
              key={name}
              name={name}
              component={components?.[name] ?? TestScreen}
              options={options?.[name]}
            />
          ))}
        </Stack.Navigator>
      </NavigationContainer>
    </Wrapper>
  );

  return navigation;
};

const getScreen = (name: RouteName) =>
  screen.getByText(`Screen ${name}`, { includeHiddenElements: true });

// Screens are listed from the bottom to the top of the stack
const getRenderedScreens = () =>
  screen
    .queryAllByText(/^Screen /, { includeHiddenElements: true })
    .map((element) => element.children.join('').replace('Screen ', ''));

const finishClosing = (name: RouteName) =>
  fireEvent(getScreen(name), 'dismiss', {
    nativeEvent: { isNativeDismiss: false },
  });

const goBackNatively = (name: RouteName) =>
  fireEvent(getScreen(name), 'dismiss', {
    nativeEvent: { isNativeDismiss: true },
  });

const getState = (navigation: NavigationContainerRefWithCurrent<ParamList>) => {
  const state = navigation.getRootState();

  if (state == null) {
    throw new Error("Couldn't get the navigation state.");
  }

  return state;
};

const removeRoute = (
  navigation: NavigationContainerRefWithCurrent<ParamList>,
  name: RouteName
) => {
  const state = getState(navigation);
  const routes = state.routes.filter((route) => route.name !== name);

  navigation.dispatch(
    CommonActions.reset({ ...state, routes, index: routes.length - 1 })
  );
};

test('keeps showing a screen until it finishes closing after going back', async () => {
  const navigation = await renderStack(['A', 'B', 'C']);

  await act(() => navigation.goBack());

  expect(getRenderedScreens()).toEqual(['A', 'B', 'C']);
  expect(isHiddenFromAccessibility(getScreen('B'))).toBe(false);
  expect(isHiddenFromAccessibility(getScreen('C'))).toBe(true);

  await finishClosing('C');

  expect(getRenderedScreens()).toEqual(['A', 'B']);
  expect(navigation.getCurrentRoute()?.name).toBe('B');
});

test('keeps closing screens in order when going back again before the previous one closed', async () => {
  const navigation = await renderStack(['A', 'B', 'C']);

  await act(() => navigation.goBack());
  await act(() => navigation.goBack());

  expect(getRenderedScreens()).toEqual(['A', 'B', 'C']);
  expect(isHiddenFromAccessibility(getScreen('A'))).toBe(false);

  await finishClosing('C');

  expect(getRenderedScreens()).toEqual(['A', 'B']);

  await finishClosing('B');

  expect(getRenderedScreens()).toEqual(['A']);
});

test('keeps all screens above the first one until they close when going back to the top', async () => {
  const navigation = await renderStack(['A', 'B', 'C']);

  await act(() => navigation.dispatch(StackActions.popToTop()));

  expect(getRenderedScreens()).toEqual(['A', 'B', 'C']);
  expect(isHiddenFromAccessibility(getScreen('A'))).toBe(false);
  expect(isHiddenFromAccessibility(getScreen('B'))).toBe(true);
  expect(isHiddenFromAccessibility(getScreen('C'))).toBe(true);

  await finishClosing('C');
  await finishClosing('B');

  expect(getRenderedScreens()).toEqual(['A']);
});

test('keeps a replaced screen above the new screen until it closes', async () => {
  const navigation = await renderStack(['A', 'B', 'C']);

  await act(() => navigation.dispatch(StackActions.replace('D')));

  expect(getRenderedScreens()).toEqual(['A', 'B', 'D', 'C']);
  expect(isHiddenFromAccessibility(getScreen('D'))).toBe(false);
  expect(isHiddenFromAccessibility(getScreen('C'))).toBe(true);

  await finishClosing('C');

  expect(getRenderedScreens()).toEqual(['A', 'B', 'D']);
});

test('keeps replaced screens in order when replacing again before the previous one closed', async () => {
  const navigation = await renderStack(['A', 'B', 'C']);

  await act(() => navigation.dispatch(StackActions.replace('D')));
  await act(() => navigation.dispatch(StackActions.replace('E')));

  expect(getRenderedScreens()).toEqual(['A', 'B', 'E', 'D', 'C']);
  expect(isHiddenFromAccessibility(getScreen('E'))).toBe(false);
});

test('keeps all replaced screens above the new screen when replacing the whole stack', async () => {
  const navigation = await renderStack(['A', 'B', 'C']);

  await act(() =>
    navigation.dispatch(
      CommonActions.reset({ index: 0, routes: [{ name: 'D' }] })
    )
  );

  expect(getRenderedScreens()).toEqual(['D', 'A', 'B', 'C']);
  expect(isHiddenFromAccessibility(getScreen('D'))).toBe(false);
});

test('keeps a screen removed from the middle of the stack in place until it closes', async () => {
  const navigation = await renderStack(['A', 'B', 'C']);

  await act(() => removeRoute(navigation, 'B'));

  expect(getRenderedScreens()).toEqual(['A', 'B', 'C']);
  expect(isHiddenFromAccessibility(getScreen('C'))).toBe(false);

  await finishClosing('B');

  expect(getRenderedScreens()).toEqual(['A', 'C']);
});

test('keeps a closing screen above a newly opened screen', async () => {
  const navigation = await renderStack(['A', 'B']);

  await act(() => navigation.goBack());
  await act(() => navigation.navigate('C'));

  expect(getRenderedScreens()).toEqual(['A', 'C', 'B']);
  expect(isHiddenFromAccessibility(getScreen('C'))).toBe(false);

  await finishClosing('B');

  expect(getRenderedScreens()).toEqual(['A', 'C']);
});

test('keeps a screen open when it is reopened before it finished closing', async () => {
  const navigation = await renderStack(['A', 'B']);

  const state = getState(navigation);

  await act(() => navigation.goBack());
  await act(() => navigation.dispatch(CommonActions.reset(state)));

  expect(getRenderedScreens()).toEqual(['A', 'B']);
  expect(isHiddenFromAccessibility(getScreen('B'))).toBe(false);

  await finishClosing('B');

  expect(getRenderedScreens()).toEqual(['A', 'B']);
  expect(isHiddenFromAccessibility(getScreen('B'))).toBe(false);
});

test('throws when the order of open screens changes', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});

  const navigation = await renderStack(['A', 'B', 'C'], {
    wrapper: ErrorBoundary,
  });

  await act(() => {
    const state = getState(navigation);

    navigation.dispatch(
      CommonActions.reset({ ...state, routes: state.routes.toReversed() })
    );
  });

  expect(
    screen.getByText(
      'Changing the order of active routes is not supported in native stack.'
    )
  ).toBeTruthy();
});

test('opens a preloaded screen', async () => {
  const navigation = await renderStack(['A']);

  await act(() => navigation.preload('B'));
  await act(() => navigation.preload('C'));

  expect(isHiddenFromAccessibility(getScreen('A'))).toBe(false);

  await act(() => navigation.navigate('C'));

  expect(getRenderedScreens()).toEqual(['A', 'C', 'B']);
  expect(navigation.getCurrentRoute()?.name).toBe('C');
});

test('keeps a replaced screen until it closes when replacing it with a preloaded screen', async () => {
  const navigation = await renderStack(['A', 'B']);

  await act(() => navigation.preload('C'));
  await act(() => navigation.dispatch(StackActions.replace('C')));

  expect(getRenderedScreens()).toEqual(['A', 'B', 'C']);
  expect(isHiddenFromAccessibility(getScreen('B'))).toBe(true);
  expect(isHiddenFromAccessibility(getScreen('C'))).toBe(false);

  await finishClosing('B');

  expect(getRenderedScreens()).toEqual(['A', 'C']);
});

test('removes a preloaded screen immediately when it was never opened', async () => {
  const navigation = await renderStack(['A']);

  await act(() => navigation.preload('B'));

  expect(getRenderedScreens()).toEqual(['A', 'B']);

  await act(() => removeRoute(navigation, 'B'));

  expect(getRenderedScreens()).toEqual(['A']);
});

test('keeps a retained screen after it finishes closing', async () => {
  const navigation = await renderStack(['A', 'B']);

  await act(() => navigation.dispatch(StackActions.retain(true)));
  await act(() => navigation.goBack());
  await finishClosing('B');

  expect(getRenderedScreens()).toEqual(['A', 'B']);
  expect(navigation.getCurrentRoute()?.name).toBe('A');
});

test('keeps a retained screen when it is dismissed from the middle of the stack', async () => {
  const navigation = await renderStack(['A', 'B', 'C']);

  const source = getState(navigation).routes.find(
    (route) => route.name === 'B'
  )?.key;

  if (source == null) {
    throw new Error("Couldn't find the route for screen B.");
  }

  await act(() =>
    navigation.dispatch({ ...StackActions.retain(true), source })
  );

  await act(() => navigation.dispatch({ ...StackActions.dismiss(), source }));
  await finishClosing('B');

  expect(getRenderedScreens()).toEqual(['A', 'C', 'B']);
  expect(isHiddenFromAccessibility(getScreen('C'))).toBe(false);
});

test('removes a screen immediately after going back natively', async () => {
  const navigation = await renderStack(['A', 'B', 'C']);

  await goBackNatively('C');

  expect(getRenderedScreens()).toEqual(['A', 'B']);
  expect(navigation.getCurrentRoute()?.name).toBe('B');
});

test.each<[string, RouteName[]]>([
  ['top', ['C', 'B']],
  ['bottom', ['B', 'C']],
])(
  'removes all screens after going back multiple screens natively from the %s',
  async (_, names) => {
    const navigation = await renderStack(['A', 'B', 'C']);

    await act(async () => {
      const elements = names.map(getScreen);

      for (const element of elements) {
        await fireEvent(element, 'dismiss', {
          nativeEvent: { isNativeDismiss: true },
        });
      }
    });

    expect(getRenderedScreens()).toEqual(['A']);
    expect(navigation.getCurrentRoute()?.name).toBe('A');
  }
);

test('removes a screen immediately if going back natively was prevented earlier', async () => {
  const onError = jest.spyOn(console, 'error').mockImplementation(() => {});

  let shouldPrevent = true;

  const PreventedScreen = ({
    navigation,
  }: NativeStackScreenProps<ParamList>) => {
    React.useEffect(
      () =>
        navigation.addListener('beforeRemove', (e) => {
          if (shouldPrevent) {
            e.preventDefault();
          }
        }),
      [navigation]
    );

    return <Text>Screen B</Text>;
  };

  const navigation = await renderStack(['A', 'B'], {
    components: { B: PreventedScreen },
  });

  await goBackNatively('B');
  await goBackNatively('B');

  expect(getRenderedScreens()).toEqual(['A', 'B']);
  expect(onError).toHaveBeenCalledWith(
    expect.stringContaining(
      "The screen 'B' was removed natively but didn't get removed from JS state."
    )
  );

  await act(() =>
    navigation.dispatch(CommonActions.setParams({ title: 'Updated' }))
  );

  shouldPrevent = false;

  await act(() => navigation.goBack());

  expect(getRenderedScreens()).toEqual(['A']);
});

const BackHeader: NativeStackNavigationOptions['header'] = ({
  back,
  options,
  route,
}) => (
  <Text>
    {options.title ?? route.name}: {back ? `Back to ${back.title}` : 'No back'}
  </Text>
);

test('shows the latest title and back button in the header while a screen closes', async () => {
  const RenameScreen = ({ navigation }: NativeStackScreenProps<ParamList>) => (
    <Text onPress={() => navigation.setOptions({ title: 'Third' })}>
      Rename
    </Text>
  );

  const navigation = await renderStack(['A', 'B', 'C'], {
    options: {
      B: { title: 'Second' },
      C: { header: BackHeader },
    },
    components: { C: RenameScreen },
  });

  expect(screen.getByText('C: Back to Second')).toBeTruthy();

  await fireEvent.press(screen.getByText('Rename'));

  expect(screen.getByText('Third: Back to Second')).toBeTruthy();

  await act(() => navigation.goBack());

  expect(
    screen.getByText('Third: Back to Second', { includeHiddenElements: true })
  ).toBeTruthy();
});

test('shows the updated title of the previous screen in the back button while a screen closes', async () => {
  const navigation = await renderStack(['A', 'B', 'C'], {
    options: {
      B: ({ route }) => ({ title: route.params?.title ?? 'Second' }),
      C: { header: BackHeader },
    },
  });

  await act(() =>
    navigation.dispatch(StackActions.popTo('B', { title: 'Updated' }))
  );

  expect(
    screen.getByText('C: Back to Updated', { includeHiddenElements: true })
  ).toBeTruthy();
});

test('keeps the back button in the header when multiple screens close together', async () => {
  const navigation = await renderStack(['A', 'B', 'C'], {
    options: {
      B: { title: 'Second', header: BackHeader },
      C: { header: BackHeader },
    },
  });

  await act(() => navigation.dispatch(StackActions.popToTop()));

  expect(
    screen.getByText('Second: Back to A', { includeHiddenElements: true })
  ).toBeTruthy();
  expect(
    screen.getByText('C: Back to Second', { includeHiddenElements: true })
  ).toBeTruthy();
});

test("doesn't show a back button when the first screen closes", async () => {
  const navigation = await renderStack(['A'], {
    options: { A: { header: BackHeader } },
  });

  await act(() => navigation.dispatch(StackActions.replace('B')));

  expect(
    screen.getByText('A: No back', { includeHiddenElements: true })
  ).toBeTruthy();
});

test.each<{
  title: string;
  options: Options;
  isPreloaded?: boolean;
  message: string;
}>([
  {
    title: 'a form sheet with another form sheet',
    options: {
      B: { presentation: 'formSheet' },
      C: { presentation: 'formSheet' },
    },
    message:
      "The 'formSheet' route 'C' cannot replace the 'formSheet' route 'B' in the same native stack.",
  },
  {
    title: 'a form sheet with a page sheet',
    options: {
      B: { presentation: 'formSheet' },
      C: { presentation: 'pageSheet' },
    },
    message:
      "The 'pageSheet' route 'C' cannot replace the 'formSheet' route 'B' in the same native stack.",
  },
  {
    title: 'a form sheet with a preloaded form sheet',
    options: {
      B: { presentation: 'formSheet' },
      C: { presentation: 'formSheet' },
    },
    isPreloaded: true,
    message:
      "The 'formSheet' route 'C' cannot replace the 'formSheet' route 'B' in the same native stack.",
  },
])(
  'throws when replacing $title',
  async ({ options, isPreloaded, message }) => {
    jest.spyOn(console, 'error').mockImplementation(() => {});

    const navigation = await renderStack(['A', 'B'], {
      options,
      wrapper: ErrorBoundary,
    });

    if (isPreloaded) {
      await act(() => navigation.preload('C'));
    }

    await act(() => navigation.dispatch(StackActions.replace('C')));

    expect(screen.getByText(message, { exact: false })).toBeTruthy();
  }
);

test('keeps a card until it closes when replacing it with a form sheet', async () => {
  const navigation = await renderStack(['A', 'B'], {
    options: { C: { presentation: 'formSheet' } },
  });

  await act(() => navigation.dispatch(StackActions.replace('C')));

  expect(getRenderedScreens()).toEqual(['A', 'B', 'C']);

  await finishClosing('B');

  expect(getRenderedScreens()).toEqual(['A', 'C']);
});

test('keeps a form sheet until it closes when replacing it with a card', async () => {
  const navigation = await renderStack(['A', 'B'], {
    options: { B: { presentation: 'formSheet' } },
  });

  await act(() => navigation.dispatch(StackActions.replace('C')));

  expect(getRenderedScreens()).toEqual(['A', 'C', 'B']);

  await fireEvent(getScreen('B'), 'didDisappear');

  expect(getRenderedScreens()).toEqual(['A', 'C']);
});

test('opens a form sheet while a replaced form sheet is closing', async () => {
  const navigation = await renderStack(['A', 'B'], {
    options: {
      B: { presentation: 'formSheet' },
      D: { presentation: 'formSheet' },
    },
  });

  await act(() => navigation.dispatch(StackActions.replace('C')));
  await act(() => navigation.navigate('D'));

  expect(getRenderedScreens()).toEqual(['A', 'C', 'D', 'B']);

  await fireEvent(getScreen('B'), 'didDisappear');

  expect(getRenderedScreens()).toEqual(['A', 'C', 'D']);
});

describe('when navigation overlaps with going back natively', () => {
  const Suspended = ({ children }: { children: React.ReactNode }) => (
    <React.Suspense fallback={<Text>Loading</Text>}>{children}</React.Suspense>
  );

  // Loads data whenever the screen is focused
  // So navigating to it doesn't finish until the data is loaded
  const createLoadingScreen = () => {
    const { promise, resolve } = Promise.withResolvers<void>();

    let isLoading = false;

    const LoadingScreen = ({ route }: NativeStackScreenProps<ParamList>) => {
      const isFocused = useIsFocused();

      if (isFocused && isLoading) {
        React.use(promise);
      }

      return <Text>Screen {route.name}</Text>;
    };

    return {
      LoadingScreen,
      startLoading: () => {
        isLoading = true;
      },
      finishLoading: () => act(() => resolve()),
    };
  };

  test('removes a screen when going back natively right after going back', async () => {
    const navigation = await renderStack(['A', 'B']);

    await act(async () => {
      navigation.goBack();

      await goBackNatively('B');
    });

    expect(getRenderedScreens()).toEqual(['A']);
    expect(navigation.getCurrentRoute()?.name).toBe('A');
  });

  test('removes a screen when going back natively while it is closing', async () => {
    const navigation = await renderStack(['A', 'B']);

    await act(() => navigation.goBack());
    await goBackNatively('B');

    expect(getRenderedScreens()).toEqual(['A']);
    expect(navigation.getCurrentRoute()?.name).toBe('A');
  });

  test('closes the next screen when going back right after going back natively', async () => {
    const navigation = await renderStack(['A', 'B', 'C']);

    await act(async () => {
      await goBackNatively('C');

      navigation.goBack();
    });

    expect(getRenderedScreens()).toEqual(['A', 'B']);
    expect(isHiddenFromAccessibility(getScreen('B'))).toBe(true);

    await finishClosing('B');

    expect(getRenderedScreens()).toEqual(['A']);
  });

  test('keeps a screen open until the previous screen is ready when going back', async () => {
    const { LoadingScreen, startLoading, finishLoading } =
      createLoadingScreen();

    const navigation = await renderStack(['A', 'B'], {
      components: { A: LoadingScreen },
      wrapper: Suspended,
    });

    startLoading();

    await act(() => navigation.goBack());

    expect(getRenderedScreens()).toEqual(['A', 'B']);
    expect(isHiddenFromAccessibility(getScreen('B'))).toBe(false);

    await finishLoading();

    expect(getRenderedScreens()).toEqual(['A', 'B']);
    expect(isHiddenFromAccessibility(getScreen('A'))).toBe(false);
    expect(isHiddenFromAccessibility(getScreen('B'))).toBe(true);

    await finishClosing('B');

    expect(getRenderedScreens()).toEqual(['A']);
  });

  test('removes a screen when going back natively while the previous screen is loading', async () => {
    const { LoadingScreen, startLoading, finishLoading } =
      createLoadingScreen();

    const navigation = await renderStack(['A', 'B'], {
      components: { A: LoadingScreen },
      wrapper: Suspended,
    });

    startLoading();

    await act(() => navigation.goBack());
    await goBackNatively('B');
    await finishLoading();

    expect(getRenderedScreens()).toEqual(['A']);
    expect(isHiddenFromAccessibility(getScreen('A'))).toBe(false);
  });

  test('keeps a screen open when it is reopened while the previous screen is loading', async () => {
    const { LoadingScreen, startLoading, finishLoading } =
      createLoadingScreen();

    const navigation = await renderStack(['A', 'B'], {
      components: { A: LoadingScreen },
      wrapper: Suspended,
    });

    const state = getState(navigation);

    startLoading();

    await act(() => navigation.goBack());
    await act(() => navigation.dispatch(CommonActions.reset(state)));
    await finishLoading();

    expect(getRenderedScreens()).toEqual(['A', 'B']);
    expect(isHiddenFromAccessibility(getScreen('B'))).toBe(false);
  });

  test('keeps a new screen until it closes after going back natively while it was loading', async () => {
    const { LoadingScreen, startLoading, finishLoading } =
      createLoadingScreen();

    const navigation = await renderStack(['A', 'B'], {
      components: { C: LoadingScreen },
      wrapper: Suspended,
    });

    startLoading();

    await act(() => navigation.navigate('C'));
    await goBackNatively('B');
    await finishLoading();

    expect(getRenderedScreens()).toEqual(['A', 'C']);
    expect(isHiddenFromAccessibility(getScreen('C'))).toBe(false);

    await act(() => navigation.goBack());

    expect(getRenderedScreens()).toEqual(['A', 'C']);
    expect(isHiddenFromAccessibility(getScreen('C'))).toBe(true);

    await finishClosing('C');

    expect(getRenderedScreens()).toEqual(['A']);
  });

  test('keeps a new screen until it closes after it was opened while going back natively', async () => {
    const navigation = await renderStack(['A', 'B']);

    await act(() => navigation.navigate('C'));
    await goBackNatively('B');

    expect(getRenderedScreens()).toEqual(['A', 'C']);

    await act(() => navigation.goBack());

    expect(getRenderedScreens()).toEqual(['A', 'C']);

    await finishClosing('C');

    expect(getRenderedScreens()).toEqual(['A']);
  });

  test('keeps a reopened screen until it closes after going back natively right after going back', async () => {
    const navigation = await renderStack(['A', 'B']);

    const state = getState(navigation);

    await act(async () => {
      navigation.goBack();

      await goBackNatively('B');
    });

    await act(() => navigation.dispatch(CommonActions.reset(state)));
    await act(() => navigation.goBack());

    expect(getRenderedScreens()).toEqual(['A', 'B']);

    await finishClosing('B');

    expect(getRenderedScreens()).toEqual(['A']);
  });

  test('keeps a reopened screen until it closes after going back natively while it was closing', async () => {
    const navigation = await renderStack(['A', 'B']);

    const state = getState(navigation);

    await act(() => navigation.goBack());
    await goBackNatively('B');

    expect(getRenderedScreens()).toEqual(['A']);

    await act(() => navigation.dispatch(CommonActions.reset(state)));
    await act(() => navigation.goBack());

    expect(getRenderedScreens()).toEqual(['A', 'B']);

    await finishClosing('B');

    expect(getRenderedScreens()).toEqual(['A']);
  });

  test('closes screens correctly in strict mode', async () => {
    // FIXME: `react-native-screens` uses `findNodeHandle` for debug info in development.
    // It logs a deprecation error in strict mode, so we need to ignore it.
    jest.spyOn(console, 'error').mockImplementation(() => {});

    const navigation = await renderStack(['A', 'B', 'C', 'D'], {
      wrapper: React.StrictMode,
    });

    await act(() => navigation.goBack());

    expect(getRenderedScreens()).toEqual(['A', 'B', 'C', 'D']);

    await finishClosing('D');
    await goBackNatively('C');

    expect(getRenderedScreens()).toEqual(['A', 'B']);

    await act(async () => {
      navigation.goBack();

      await goBackNatively('B');
    });

    expect(getRenderedScreens()).toEqual(['A']);
  });

  test('closes a screen in a nested stack after its parent screen is active again', async () => {
    const NestedStack = createNativeStackNavigator<ParamList>();

    // Goes back after a delay, by which time the parent screen is inactive
    const DelayedScreen = ({
      navigation,
    }: NativeStackScreenProps<ParamList>) => (
      <Text onPress={() => setTimeout(() => navigation.goBack(), 2000)}>
        Screen E
      </Text>
    );

    const navigation = await renderStack(['A'], {
      components: {
        A: () => (
          <NestedStack.Navigator initialRouteName="D">
            <NestedStack.Screen name="D" component={TestScreen} />
            <NestedStack.Screen name="E" component={DelayedScreen} />
          </NestedStack.Navigator>
        ),
      },
    });

    await act(() => navigation.navigate('E'));

    await fireEvent.press(getScreen('E'));
    await act(() => navigation.navigate('B'));
    await act(() => navigation.navigate('C'));

    // The parent screen is paused before the timer goes back
    await act(() => jest.advanceTimersByTime(1000));
    await act(() => jest.advanceTimersByTime(1000));

    await act(() => navigation.dispatch(StackActions.popToTop()));

    expect(getRenderedScreens()).toEqual(['D', 'E', 'B', 'C']);
    expect(isHiddenFromAccessibility(getScreen('D'))).toBe(false);
    expect(isHiddenFromAccessibility(getScreen('E'))).toBe(true);

    await finishClosing('E');

    expect(getRenderedScreens()).toEqual(['D', 'B', 'C']);
  });
});
