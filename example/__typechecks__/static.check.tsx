/* eslint-disable @typescript-eslint/ban-ts-comment */

import {
  type BottomTabNavigationOptions,
  type BottomTabNavigationProp,
  createBottomTabNavigator,
  createBottomTabScreen,
} from '@react-navigation/bottom-tabs';
import {
  type CompositeNavigationProp,
  createNavigatorFactory,
  createStaticNavigation,
  type DefaultNavigatorOptions,
  type Href,
  type NavigationContainerRef,
  type NavigationListForNested,
  type NavigationProp,
  type NavigatorScreenParams,
  type NavigatorTypeBagBase,
  type ParamListBase,
  type RouteProp,
  type ScreenLayoutArgs,
  type StackActionHelpers,
  type StackNavigationState,
  type StaticParamList,
  type StaticScreenProps,
  type Theme,
  useNavigation,
  useNavigationState,
} from '@react-navigation/native';
import {
  createNativeStackNavigator,
  createNativeStackScreen,
} from '@react-navigation/native-stack';
import {
  createStackNavigator,
  createStackScreen,
  type StackNavigationOptions,
  type StackNavigationProp,
} from '@react-navigation/stack';
import * as arktype from 'arktype';
import { expectTypeOf } from 'expect-type';
import * as v from 'valibot';
import { z } from 'zod';

const NativeStack = createNativeStackNavigator({
  groups: {
    GroupA: {
      screenLayout: ({ navigation, children }) => {
        expectTypeOf(navigation.getState().type).toEqualTypeOf<'stack'>();
        expectTypeOf(navigation.push).toExtend<() => void>();

        return <>{children}</>;
      },
      screens: {
        Foo: createNativeStackScreen({
          screen: () => <></>,
          options: { presentation: 'modal' },
        }),
      },
    },
  },
});

createStaticNavigation(NativeStack);

expectTypeOf<StaticParamList<typeof NativeStack>>().toEqualTypeOf<{
  Foo: undefined;
}>();

/**
 * Infer params for a widened screen map without producing a complex union
 */
{
  const S0 = () => null;
  const S1 = () => null;
  const S2 = () => null;
  const S3 = () => null;
  const S4 = () => null;
  const S5 = () => null;
  const S6 = () => null;
  const S7 = () => null;
  const S8 = () => null;
  const S9 = () => null;
  const S10 = () => null;
  const S11 = () => null;
  const S12 = () => null;
  const S13 = () => null;
  const S14 = () => null;
  const S15 = () => null;
  const S16 = () => null;
  const S17 = () => null;
  const S18 = () => null;
  const S19 = () => null;
  const S20 = () => null;
  const S21 = () => null;
  const S22 = () => null;
  const S23 = () => null;
  const S24 = () => null;
  const S25 = () => null;
  const S26 = () => null;
  const S27 = () => null;
  const S28 = () => null;
  const S29 = () => null;
  const S30 = () => null;
  const S31 = () => null;
  const S32 = () => null;
  const S33 = () => null;
  const S34 = () => null;
  const S35 = () => null;
  const S36 = () => null;
  const S37 = () => null;
  const S38 = () => null;
  const S39 = () => null;
  const S40 = () => null;
  const S41 = () => null;
  const S42 = () => null;
  const S43 = () => null;
  const S44 = () => null;
  const S45 = () => null;
  const S46 = () => null;
  const S47 = () => null;
  const S48 = () => null;
  const S49 = () => null;

  const screens = {
    S0,
    S1,
    S2,
    S3,
    S4,
    S5,
    S6,
    S7,
    S8,
    S9,
    S10,
    S11,
    S12,
    S13,
    S14,
    S15,
    S16,
    S17,
    S18,
    S19,
    S20,
    S21,
    S22,
    S23,
    S24,
    S25,
    S26,
    S27,
    S28,
    S29,
    S30,
    S31,
    S32,
    S33,
    S34,
    S35,
    S36,
    S37,
    S38,
    S39,
    S40,
    S41,
    S42,
    S43,
    S44,
    S45,
    S46,
    S47,
    S48,
    S49,
  };

  type ScreenId = keyof typeof screens;

  const fromEntries = <K extends PropertyKey, V>(entries: [K, V][]) =>
    Object.fromEntries(entries) as Record<K, V>;

  const ManyScreensStack = createNativeStackNavigator({
    screens: {
      ...fromEntries(
        (Object.keys(screens) as ScreenId[]).map((id) => [
          id,
          createNativeStackScreen({ screen: screens[id] }),
        ])
      ),
    },
  });

  const ManyScreensNavigation = createStaticNavigation(ManyScreensStack);

  <ManyScreensNavigation />;

  type ManyScreensParamList = StaticParamList<typeof ManyScreensStack>;

  expectTypeOf<ManyScreensParamList>().toEqualTypeOf<
    Record<ScreenId, undefined>
  >();

  function ManyScreensChild() {
    const navigation = useNavigation<typeof ManyScreensStack>('S0');

    expectTypeOf(navigation.getState().type).toEqualTypeOf<'stack'>();

    navigation.navigate('S1');
    navigation.preload('S2');

    return null;
  }

  <ManyScreensChild />;
}

const HomeTabs = createBottomTabNavigator({
  screens: {
    Groups: () => null,
    Chat: (_: StaticScreenProps<{ id: number }>) => null,
  },
});

const RootStack = createStackNavigator({
  screens: {
    Home: HomeTabs,
    Profile: (_: StaticScreenProps<{ user: string }>) => null,
    Feed: createStackScreen({
      screen: (_: StaticScreenProps<{ sort: 'hot' | 'recent' }>) => null,
      options: {
        headerTitle: 'My Feed',
      },
      linking: {
        path: 'feed/:sort',
        parse: {
          sort: (value) => value as 'hot' | 'recent',
        },
      },
      initialParams: {
        sort: 'hot',
      },
      listeners: {
        transitionEnd: (e) => {
          expectTypeOf(e.data).toEqualTypeOf<Readonly<{ closing: boolean }>>();
        },
      },
    }),
    Settings: () => null,
    // TypeScript has a limit of 24 items in mapped types
    // So we add more items to make sure we don't hit the issue
    A: () => null,
    B: () => null,
    C: () => null,
    D: () => null,
    E: () => null,
    F: () => null,
    G: () => null,
    H: () => null,
    I: () => null,
    J: () => null,
    K: () => null,
    L: () => null,
    M: () => null,
    N: () => null,
    O: () => null,
    P: () => null,
    Q: () => null,
    R: () => null,
    S: () => null,
    T: () => null,
    U: () => null,
    V: () => null,
    W: () => null,
    X: () => null,
    Y: () => null,
    Z: () => null,
  },
  groups: {
    Guest: {
      screens: {
        Login: () => null,
        Register: (_: StaticScreenProps<{ method: 'email' | 'social' }>) =>
          null,
      },
    },
    User: {
      screens: {
        Account: () => null,
      },
    },
  },
  screenOptions: {
    animationTypeForReplace: 'pop',
  },
});

const Navigation = createStaticNavigation(RootStack);

<Navigation />;

type RootParamList = StaticParamList<typeof RootStack>;

type RooStackRouteName =
  | 'Home'
  | 'Profile'
  | 'Feed'
  | 'Settings'
  | 'Login'
  | 'Register'
  | 'Account'
  | 'A'
  | 'B'
  | 'C'
  | 'D'
  | 'E'
  | 'F'
  | 'G'
  | 'H'
  | 'I'
  | 'J'
  | 'K'
  | 'L'
  | 'M'
  | 'N'
  | 'O'
  | 'P'
  | 'Q'
  | 'R'
  | 'S'
  | 'T'
  | 'U'
  | 'V'
  | 'W'
  | 'X'
  | 'Y'
  | 'Z';

expectTypeOf<keyof RootParamList>().toEqualTypeOf<RooStackRouteName>();

declare let navigation: NavigationProp<RootParamList>;

/**
 * Infer param list from navigator
 */
expectTypeOf<RootParamList>().toEqualTypeOf<{
  Home: NavigatorScreenParams<{
    Groups: undefined;
    Chat: { id: number };
  }>;
  Profile: { user: string };
  Feed: { sort: 'hot' | 'recent' };
  Settings: undefined;
  Login: undefined;
  Register: { method: 'email' | 'social' };
  Account: undefined;
  A: undefined;
  B: undefined;
  C: undefined;
  D: undefined;
  E: undefined;
  F: undefined;
  G: undefined;
  H: undefined;
  I: undefined;
  J: undefined;
  K: undefined;
  L: undefined;
  M: undefined;
  N: undefined;
  O: undefined;
  P: undefined;
  Q: undefined;
  R: undefined;
  S: undefined;
  T: undefined;
  U: undefined;
  V: undefined;
  W: undefined;
  X: undefined;
  Y: undefined;
  Z: undefined;
}>();

/**
 * Infer navigation props from navigator
 */
expectTypeOf<NavigationListForNested<typeof RootStack>['Home']>().toEqualTypeOf<
  StackNavigationProp<RootParamList, 'Home'>
>();

expectTypeOf<NavigationListForNested<typeof RootStack>['Feed']>().toEqualTypeOf<
  StackNavigationProp<RootParamList, 'Feed'>
>();

expectTypeOf<
  NavigationListForNested<typeof RootStack>['Settings']
>().toEqualTypeOf<StackNavigationProp<RootParamList, 'Settings'>>();

expectTypeOf<NavigationListForNested<typeof RootStack>['Chat']>().toEqualTypeOf<
  CompositeNavigationProp<
    BottomTabNavigationProp<StaticParamList<typeof HomeTabs>, 'Chat'>,
    StackNavigationProp<RootParamList, 'Home'>
  >
>();

expectTypeOf<
  // @ts-expect-error
  NavigationListForNested<typeof RootStack>['Invalid']
>().toEqualTypeOf<unknown>();

expectTypeOf<keyof NavigationListForNested<typeof RootStack>>().toEqualTypeOf<
  RooStackRouteName | 'Groups' | 'Chat'
>();

function StaticNavigatorHookTypeChecks() {
  // @ts-expect-error
  useNavigation<typeof RootStack>('Invalid');

  // @ts-expect-error
  useNavigationState<unknown, typeof RootStack, 'Invalid'>(
    'Invalid',
    (state) => state
  );

  return null;
}

<StaticNavigatorHookTypeChecks />;

/**
 * Infer screen names from config
 */
expectTypeOf(navigation.getState().routes[0]?.name).toEqualTypeOf<
  RooStackRouteName | undefined
>();

/**
 * Infer params from component props
 */
navigation.navigate('Profile', { user: '123' });

// @ts-expect-error
navigation.navigate('Profile');

// @ts-expect-error
navigation.navigate('Profile', { user: 123 });

// @ts-expect-error
navigation.navigate('Profile', { nonexistent: 'test' });

/**
 * Infer params from component props for config object
 */
navigation.navigate('Feed', { sort: 'hot' });
navigation.navigate('Feed', { sort: 'recent' });

// @ts-expect-error
navigation.navigate('Feed');

// @ts-expect-error
navigation.navigate('Feed', { sort: '42' });

// @ts-expect-error
navigation.navigate('Feed', { nonexistent: 'test' });

/**
 * Infer params for component without props
 */
navigation.navigate('Settings');
navigation.navigate('Settings', undefined);

// @ts-expect-error
navigation.navigate('Settings', { nonexistent: 'test' });

/**
 * Infer params from component props for inside group
 */
navigation.navigate('Register', { method: 'email' });

// @ts-expect-error
navigation.navigate('Register', { method: 'token' });

/**
 * Infer params from nested navigator
 */
// @ts-expect-error
navigation.navigate('Home');
navigation.navigate('Home', { screen: 'Groups' });
navigation.navigate('Home', { screen: 'Chat', params: { id: 123 } });

// @ts-expect-error
navigation.navigate('Home', { screen: 'Groups', params: { id: '123' } });

// @ts-expect-error
navigation.navigate('Home', { screen: 'Chat' });

/**
 * Deeply nested static config (stack > tabs > stack > stack).
 * Models a typical media app to exercise composite navigation props across
 * several levels of nesting.
 */
{
  const PlayerStack = createStackNavigator({
    screens: {
      NowPlaying: () => null,
      Queue: () => null,
      Lyrics: (_: StaticScreenProps<{ trackId: string }>) => null,
    },
  });

  const HomeStack = createStackNavigator({
    screens: {
      Feed: () => null,
      Album: (_: StaticScreenProps<{ albumId: string }>) => null,
      Player: PlayerStack,
    },
  });

  const LibraryStack = createStackNavigator({
    screens: {
      Library: () => null,
      Playlist: (_: StaticScreenProps<{ playlistId: string }>) => null,
    },
  });

  const AppTabs = createBottomTabNavigator({
    screens: {
      HomeTab: HomeStack,
      LibraryTab: LibraryStack,
      Account: () => null,
    },
  });

  const AppStack = createStackNavigator({
    screens: {
      Main: AppTabs,
      Login: () => null,
      Settings: (_: StaticScreenProps<{ section: 'general' | 'privacy' }>) =>
        null,
    },
  });

  createStaticNavigation(AppStack);

  expectTypeOf<keyof NavigationListForNested<typeof AppStack>>().toEqualTypeOf<
    | 'Main'
    | 'Login'
    | 'Settings'
    | 'HomeTab'
    | 'LibraryTab'
    | 'Account'
    | 'Feed'
    | 'Album'
    | 'Player'
    | 'Library'
    | 'Playlist'
    | 'NowPlaying'
    | 'Queue'
    | 'Lyrics'
  >();

  /**
   * A route nested four levels deep resolves to the full composite chain
   */
  expectTypeOf<
    NavigationListForNested<typeof AppStack>['Lyrics']
  >().toEqualTypeOf<
    CompositeNavigationProp<
      StackNavigationProp<StaticParamList<typeof PlayerStack>, 'Lyrics'>,
      CompositeNavigationProp<
        StackNavigationProp<StaticParamList<typeof HomeStack>, 'Player'>,
        CompositeNavigationProp<
          BottomTabNavigationProp<StaticParamList<typeof AppTabs>, 'HomeTab'>,
          StackNavigationProp<StaticParamList<typeof AppStack>, 'Main'>
        >
      >
    >
  >();

  /**
   * A route nested three levels deep also resolves to its composite chain
   */
  expectTypeOf<
    NavigationListForNested<typeof AppStack>['Playlist']
  >().toEqualTypeOf<
    CompositeNavigationProp<
      StackNavigationProp<StaticParamList<typeof LibraryStack>, 'Playlist'>,
      CompositeNavigationProp<
        BottomTabNavigationProp<StaticParamList<typeof AppTabs>, 'LibraryTab'>,
        StackNavigationProp<StaticParamList<typeof AppStack>, 'Main'>
      >
    >
  >();

  // Navigate to nested screens through the full hierarchy
  function NestedNavigateChecks(
    navigation: NavigationProp<StaticParamList<typeof AppStack>>
  ) {
    navigation.navigate('Login');
    navigation.navigate('Settings', { section: 'general' });
    navigation.navigate('Main', { screen: 'Account' });
    navigation.navigate('Main', {
      screen: 'HomeTab',
      params: { screen: 'Album', params: { albumId: 'album-1' } },
    });
    navigation.navigate('Main', {
      screen: 'HomeTab',
      params: {
        screen: 'Player',
        params: { screen: 'Lyrics', params: { trackId: 'track-1' } },
      },
    });
    navigation.navigate('Main', {
      screen: 'HomeTab',
      params: {
        screen: 'Player',
        // @ts-expect-error - trackId is required for the Lyrics screen
        params: { screen: 'Lyrics' },
      },
    });
  }

  void NestedNavigateChecks;

  function MediaAppScreen() {
    const navigation = useNavigation<typeof AppStack, 'NowPlaying'>(
      'NowPlaying'
    );

    expectTypeOf(navigation).toEqualTypeOf<
      CompositeNavigationProp<
        StackNavigationProp<StaticParamList<typeof PlayerStack>, 'NowPlaying'>,
        CompositeNavigationProp<
          StackNavigationProp<StaticParamList<typeof HomeStack>, 'Player'>,
          CompositeNavigationProp<
            BottomTabNavigationProp<StaticParamList<typeof AppTabs>, 'HomeTab'>,
            StackNavigationProp<StaticParamList<typeof AppStack>, 'Main'>
          >
        >
      >
    >();

    expectTypeOf(navigation.getState()).toEqualTypeOf<
      StackNavigationState<StaticParamList<typeof PlayerStack>>
    >();

    navigation.navigate('Queue');
    navigation.navigate('Lyrics', { trackId: 'track-1' });
    navigation.navigate('Album', { albumId: 'album-1' });
    navigation.navigate('LibraryTab', {
      screen: 'Playlist',
      params: { playlistId: 'playlist-1' },
    });
    navigation.navigate('Settings', { section: 'privacy' });

    // @ts-expect-error: trackId is required for the Lyrics screen.
    navigation.navigate('Lyrics');

    // @ts-expect-error: albumId is required for the Album screen.
    navigation.navigate('Album');

    // @ts-expect-error: section must be a valid Settings section.
    navigation.navigate('Settings', { section: 'account' });

    const lyricsIndex = useNavigationState<number, typeof AppStack, 'Lyrics'>(
      'Lyrics',
      (state) => state.index
    );

    expectTypeOf(lyricsIndex).toEqualTypeOf<number>();

    const state = useNavigationState<
      StackNavigationState<StaticParamList<typeof PlayerStack>>,
      typeof AppStack,
      'Lyrics'
    >('Lyrics', (state) => state);

    expectTypeOf(state.type).toEqualTypeOf<'stack'>();

    expectTypeOf(state.routeNames).toEqualTypeOf<
      (keyof StaticParamList<typeof PlayerStack>)[]
    >();

    return null;
  }

  <MediaAppScreen />;
}

/**
 * Infer navigator config options
 */
createBottomTabNavigator({
  backBehavior: 'initialRoute',
  screenOptions: {
    tabBarActiveTintColor: 'tomato',
  },
  screens: {},
});

createBottomTabNavigator({
  // @ts-expect-error
  backBehavior: 'unsupported',
  screens: {},
});

createBottomTabNavigator({
  screenOptions: {
    // @ts-expect-error
    tabBarActiveTintColor: true,
  },
  screens: {},
});

createBottomTabNavigator({
  screenOptions: () => ({
    tabBarActiveTintColor: 'tomato',
  }),
  screens: {},
});

createBottomTabNavigator({
  // @ts-expect-error
  screenOptions: () => ({
    tabBarActiveTintColor: true,
  }),
  screens: {},
});

/**
 * Infer screen  options
 */
createBottomTabNavigator({
  screens: {
    Test: createBottomTabScreen({
      screen: () => null,
      options: {
        tabBarActiveTintColor: 'tomato',
      },
    }),
  },
});

createBottomTabNavigator({
  screens: {
    Test: createBottomTabScreen({
      screen: () => null,
      options: {
        // @ts-expect-error
        tabBarActiveTintColor: true,
      },
    }),
  },
});

createBottomTabNavigator({
  screens: {
    Test: createBottomTabScreen({
      screen: () => null,
      options: () => ({
        tabBarActiveTintColor: 'tomato',
      }),
    }),
  },
});

createBottomTabNavigator({
  screens: {
    Test: createBottomTabScreen({
      screen: () => null,
      // @ts-expect-error: tint color must be a ColorValue
      options: () => ({
        tabBarActiveTintColor: true,
      }),
    }),
  },
});

createBottomTabNavigator({
  screens: {
    Test: createBottomTabScreen({
      screen: (_: StaticScreenProps<{ foo: number }>) => null,
      initialParams: {
        // @ts-expect-error
        foo: 'test',
      },
    }),
  },
});

/**
 * Have correct type for screen options callback
 */
createBottomTabNavigator({
  screenOptions: ({ route, navigation, theme }) => {
    expectTypeOf(route.name).toEqualTypeOf<string>();
    expectTypeOf(navigation.getState().type).toEqualTypeOf<'tab'>();
    expectTypeOf(navigation.jumpTo).toExtend<() => void>();
    expectTypeOf(theme).toEqualTypeOf<Theme>();

    return {};
  },
  screens: {},
});

createBottomTabNavigator({
  screens: {
    Test: {
      screen: () => null,
      options: ({ route, navigation, theme }) => {
        expectTypeOf(route.name).toEqualTypeOf<string>();
        expectTypeOf(navigation.getState().type).toEqualTypeOf<'tab'>();
        expectTypeOf(navigation.jumpTo).toExtend<() => void>();
        expectTypeOf(theme).toEqualTypeOf<Theme>();

        return {};
      },
    },
  },
});

/**
 * Have correct type for listeners callback
 */
createBottomTabNavigator({
  screenListeners: ({ route, navigation }) => {
    expectTypeOf(route.name).toEqualTypeOf<string>();
    expectTypeOf(navigation.getState().type).toEqualTypeOf<'tab'>();
    expectTypeOf(navigation.jumpTo).toExtend<() => void>();

    return {};
  },
  screens: {},
});

createBottomTabNavigator({
  screens: {
    Test: {
      screen: () => null,
      listeners: ({ navigation, route }) => {
        expectTypeOf(route.name).toEqualTypeOf<string>();
        expectTypeOf(navigation.getState().type).toEqualTypeOf<'tab'>();
        expectTypeOf(navigation.jumpTo).toExtend<() => void>();

        return {};
      },
    },
  },
});

/**
 * Requires `screens` or `groups` to be defined
 */
// @ts-expect-error
createStackNavigator({});

createStackNavigator({
  screens: {},
});

createStackNavigator({
  groups: {},
});

/**
 * Rejects unknown properties on the navigator config
 */
createStackNavigator({
  screens: {},
  // @ts-expect-error
  bogusOption: 'oops',
});

createStackNavigator({
  groups: {},
  // @ts-expect-error
  unknownKey: true,
  // @ts-expect-error
  anotherOne: 123,
});

createBottomTabNavigator({
  screens: {},
  // @ts-expect-error
  notARealKey: 1,
});

createNativeStackNavigator({
  screens: {},
  // @ts-expect-error
  screenOption: {},
});

/**
 * Rejects unknown properties in `options`, `screenOptions`
 */

// Valid properties are accepted
createBottomTabNavigator({
  screenOptions: { title: 'Home', tabBarActiveTintColor: 'tomato' },
  screenListeners: { tabPress: () => {} },
  screens: {
    Test: {
      screen: () => null,
      options: { title: 'Test' },
      listeners: { focus: () => {} },
    },
  },
  groups: {
    Group: {
      screenOptions: { title: 'Group' },
      screens: {
        Nested: {
          screen: () => null,
          options: () => ({ title: 'Nested' }),
          listeners: () => ({ blur: () => {} }),
        },
      },
    },
  },
});

// `screenListeners` in a group is not supported, only on the navigator
createBottomTabNavigator({
  groups: {
    Group: {
      // @ts-expect-error
      screenListeners: { tabPress: () => {} },
      screens: {},
    },
  },
});

// Unknown property in `screenOptions`
createBottomTabNavigator({
  screenOptions: {
    title: 'Home',
    // @ts-expect-error
    titel: 'typo',
  },
  screens: {},
});

// Unknown property in `options`
createBottomTabNavigator({
  screens: {
    Test: {
      screen: () => null,
      options: {
        title: 'Test',
        // @ts-expect-error
        titel: 'typo',
      },
    },
  },
});

// Unknown property in `options` and `screenOptions` inside a group
createBottomTabNavigator({
  groups: {
    Group: {
      // @ts-expect-error
      screenOption: {},
      screenOptions: {
        title: 'Group',
        // @ts-expect-error
        titel: 'typo',
      },
      screens: {
        Test: {
          screen: () => null,
          options: {
            title: 'Test',
            // @ts-expect-error
            boo: 'typo',
          },
        },
      },
    },
  },
});

// Unknown property in `options` passed via the screen factory
createBottomTabNavigator({
  screens: {
    Test: createBottomTabScreen({
      screen: () => null,
      options: {
        title: 'Test',
        // @ts-expect-error
        titel: 'typo',
      },
    }),
  },
});

// Unknown property in the object returned from `options` passed via the screen factory
createBottomTabNavigator({
  screens: {
    Test: createBottomTabScreen({
      screen: () => null,
      // @ts-expect-error
      options: () => ({ title: 'Test', titel: 'typo' }),
    }),
  },
});

// Unknown event in `listeners` passed via the screen factory
createBottomTabNavigator({
  screens: {
    Test: createBottomTabScreen({
      screen: () => null,
      listeners: {
        focus: () => {},
        // @ts-expect-error
        focusTypo: () => {},
      },
    }),
  },
});

// Unknown event in the object returned from `listeners` passed via the screen factory
createBottomTabNavigator({
  screens: {
    Test: createBottomTabScreen({
      screen: () => null,
      // @ts-expect-error
      listeners: () => ({ focus: () => {}, focusTypo: () => {} }),
    }),
  },
});

// Unknown event in `listeners` in the object form
createBottomTabNavigator({
  screens: {
    Test: {
      screen: () => null,
      listeners: {
        focus: () => {},
        // @ts-expect-error
        focusTypo: () => {},
      },
    },
  },
});

// Unknown event in the object returned from `listeners` in the function form
createBottomTabNavigator({
  screens: {
    Test: {
      screen: () => null,
      // @ts-expect-error
      listeners: () => ({ focus: () => {}, focusTypo: () => {} }),
    },
  },
});

// Unknown event in `screenListeners` on the navigator
createBottomTabNavigator({
  screenListeners: {
    focus: () => {},
    // @ts-expect-error
    focusTypo: () => {},
  },
  screens: {},
});

// Unknown event in the object returned from the `screenListeners` function form
createBottomTabNavigator({
  // @ts-expect-error
  screenListeners: () => ({ focus: () => {}, focusTypo: () => {} }),
  screens: {},
});

// Only unknown property, without any known property
createBottomTabNavigator({
  screenOptions: {
    // @ts-expect-error
    titel: 'typo',
  },
  screens: {},
});

// Unknown property in the object returned from the function form
createNativeStackNavigator({
  screens: {
    Test: {
      screen: () => null,
      // @ts-expect-error
      options: () => ({ title: 'Test', titel: 'typo' }),
    },
  },
});

// Unknown property in the object returned from the `screenOptions` function form
createNativeStackNavigator({
  // @ts-expect-error
  screenOptions: () => ({ title: 'Test', titel: 'typo' }),
  screens: {},
});

/**
 * Infer types from group without screens
 */
const MyTabs = createBottomTabNavigator({
  groups: {
    Test: {
      screens: {
        Test: (_: StaticScreenProps<{ foo: string }>) => null,
      },
    },
  },
});

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const MyStack = createStackNavigator({
  groups: {
    Guest: {
      screens: {
        Login: () => null,
      },
    },
    User: {
      screens: {
        Home: () => null,
        Profile: (_: StaticScreenProps<{ id: number }>) => null,
        Forum: MyTabs,
      },
    },
  },
});

type MyParamList = StaticParamList<typeof MyStack>;

expectTypeOf<MyParamList>().toEqualTypeOf<{
  Login: undefined;
  Home: undefined;
  Profile: { id: number };
  Forum: NavigatorScreenParams<{
    Test: { foo: string };
  }>;
}>();

/**
 * Preserves all five generics across 3+ levels of nesting in `CompositeNavigationProp`
 */
{
  const NestedInner = createBottomTabNavigator({
    screens: {
      NestedLeaf: (_: StaticScreenProps<{ leafId: string } | undefined>) =>
        null,
    },
  });

  const NestedMiddle = createStackNavigator({
    screens: {
      NestedInner: NestedInner,
    },
  });

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const NestedOuter = createStackNavigator({
    screens: {
      NestedMiddle: NestedMiddle,
    },
  });

  type NestedLeafNav = NavigationListForNested<
    typeof NestedOuter
  >['NestedLeaf'];

  expectTypeOf<NestedLeafNav>().toEqualTypeOf<
    CompositeNavigationProp<
      CompositeNavigationProp<
        BottomTabNavigationProp<
          StaticParamList<typeof NestedInner>,
          'NestedLeaf'
        >,
        StackNavigationProp<StaticParamList<typeof NestedMiddle>, 'NestedInner'>
      >,
      StackNavigationProp<StaticParamList<typeof NestedOuter>, 'NestedMiddle'>
    >
  >();

  // State: `getState()` refers to the tab navigator's state
  expectTypeOf<
    ReturnType<NestedLeafNav['getState']>['type']
  >().toEqualTypeOf<'tab'>();

  // ScreenOptions: `setOptions` refers to the tab navigator's options
  expectTypeOf<Parameters<NestedLeafNav['setOptions']>[0]>().toEqualTypeOf<
    Partial<BottomTabNavigationOptions>
  >();

  // RouteName: `setParams` refers to `NestedLeaf`'s params
  expectTypeOf<Parameters<NestedLeafNav['setParams']>[0]>().toEqualTypeOf<
    Partial<{ leafId: string } | undefined>
  >();

  const navigation: NestedLeafNav = {} as any;

  // EventMap: `addListener` accepts tab-specific and core events
  navigation.addListener('tabPress', () => {});
  navigation.addListener('focus', () => {});

  // ParamList: `navigate` accepts route names from all three navigators
  navigation.navigate('NestedLeaf');
  navigation.navigate('NestedLeaf', { leafId: 'abc' });
  navigation.navigate('NestedInner');
  navigation.navigate('NestedMiddle');

  // Parent `RouteName`: `getParent` covers all ancestor screens
  navigation.getParent('NestedInner');
  navigation.getParent('NestedMiddle');
}

/**
 * Check for errors on getCurrentRoute
 */
declare const navigationRef: NavigationContainerRef<RootParamList>;
const route = navigationRef.getCurrentRoute()!;

switch (route.name) {
  case 'Profile':
    expectTypeOf(route.params).toEqualTypeOf<
      Readonly<{
        user: string;
      }>
    >();
    break;
  case 'Feed':
    expectTypeOf(route.params).toEqualTypeOf<
      Readonly<{
        sort: 'hot' | 'recent';
      }>
    >();
    break;
  case 'Settings':
    expectTypeOf(route.params).toEqualTypeOf<undefined>();
    break;
  case 'Login':
    expectTypeOf(route.params).toEqualTypeOf<undefined>();
    break;
  case 'Register':
    expectTypeOf(route.params).toEqualTypeOf<
      Readonly<{
        method: 'email' | 'social';
      }>
    >();
    break;
  case 'Account':
    expectTypeOf(route.params).toEqualTypeOf<undefined>();
    break;
  // Checks for nested routes
  case 'Groups':
    expectTypeOf(route.params).toEqualTypeOf<undefined>();
    break;
  case 'Chat':
    expectTypeOf(route.params).toEqualTypeOf<
      Readonly<{
        id: number;
      }>
    >();
    break;
}

/**
 * Infer types from typed screen component
 */
createStackNavigator({
  screens: {
    Profile: createStackScreen({
      screen: (
        _: StaticScreenProps<{ userId: string; filter?: 'recent' | 'popular' }>
      ) => null,
      options: ({ route, navigation }) => {
        expectTypeOf(route.name).toEqualTypeOf<string>();
        expectTypeOf(route.params).toEqualTypeOf<
          Readonly<{
            userId: string;
            filter?: 'recent' | 'popular';
          }>
        >();

        expectTypeOf(navigation.getState().type).toEqualTypeOf<'stack'>();

        return {
          headerTitle: route.params.userId,
        };
      },
      listeners: ({ route, navigation }) => {
        expectTypeOf(route.params).toEqualTypeOf<
          Readonly<{
            userId: string;
            filter?: 'recent' | 'popular';
          }>
        >();

        expectTypeOf(navigation.getState().type).toEqualTypeOf<'stack'>();

        return {};
      },
      layout: ({ route, navigation, children }) => {
        expectTypeOf(route.params).toEqualTypeOf<
          Readonly<{
            userId: string;
            filter?: 'recent' | 'popular';
          }>
        >();

        expectTypeOf(navigation.getState().type).toEqualTypeOf<'stack'>();

        return <>{children}</>;
      },
      getId: ({ params }) => {
        expectTypeOf(params).toEqualTypeOf<
          Readonly<{
            userId: string;
            filter?: 'recent' | 'popular';
          }>
        >();

        return params.userId;
      },
      initialParams: {
        filter: 'recent',
        // @ts-expect-error
        userId: 3,
      },
    }),
  },
});

/**
 * Handle screen component without optional params
 */
createStackNavigator({
  screens: {
    Details: createStackScreen({
      screen: (
        _: StaticScreenProps<{ itemId: number; info: string } | undefined>
      ) => null,
      options: ({ route, navigation }) => {
        expectTypeOf(route.name).toEqualTypeOf<string>();
        expectTypeOf(route.params).toEqualTypeOf<
          | Readonly<{
              itemId: number;
              info: string;
            }>
          | undefined
        >();
        expectTypeOf(navigation.getState().type).toEqualTypeOf<'stack'>();

        return {};
      },
      listeners: ({ route, navigation }) => {
        expectTypeOf(route.params).toEqualTypeOf<
          | Readonly<{
              itemId: number;
              info: string;
            }>
          | undefined
        >();
        expectTypeOf(navigation.getState().type).toEqualTypeOf<'stack'>();

        return {};
      },
      layout: ({ route, navigation, children }) => {
        expectTypeOf(route.params).toEqualTypeOf<
          | Readonly<{
              itemId: number;
              info: string;
            }>
          | undefined
        >();
        expectTypeOf(navigation.getState().type).toEqualTypeOf<'stack'>();

        return <>{children}</>;
      },
      getId: ({ params }) => {
        expectTypeOf(params).toEqualTypeOf<
          | Readonly<{
              itemId: number;
              info: string;
            }>
          | undefined
        >();

        return params?.itemId.toString();
      },
      initialParams: {
        itemId: 1,
        info: 'Item 1',
      },
    }),
  },
});

/**
 * Handle screen component without typed route prop
 */
createStackNavigator({
  screens: {
    Settings: createStackScreen({
      screen: () => null,
      options: ({ route, navigation }) => {
        expectTypeOf(route.name).toEqualTypeOf<string>();
        expectTypeOf(route.params).toEqualTypeOf<undefined>();
        expectTypeOf(navigation.getState().type).toEqualTypeOf<'stack'>();

        return {};
      },
      listeners: ({ route, navigation }) => {
        expectTypeOf(route.params).toEqualTypeOf<undefined>();
        expectTypeOf(navigation.getState().type).toEqualTypeOf<'stack'>();

        return {};
      },
      layout: ({ route, navigation, children }) => {
        expectTypeOf(route.params).toEqualTypeOf<undefined>();
        expectTypeOf(navigation.getState().type).toEqualTypeOf<'stack'>();

        return <>{children}</>;
      },
      getId: ({ params }) => {
        expectTypeOf(params).toEqualTypeOf<undefined>();

        return 'static-id';
      },
    }),
  },
});

/**
 * Handle screen which is a nested navigator
 */
createBottomTabNavigator({
  screens: {
    User: createBottomTabScreen({
      screen: createStackNavigator({
        screens: {
          Profile: (_: StaticScreenProps<{ userId: string }>) => null,
        },
      }),
      options: ({ route, navigation }) => {
        expectTypeOf(route.name).toEqualTypeOf<string>();
        expectTypeOf(route.params).toEqualTypeOf<
          Readonly<
            NavigatorScreenParams<{
              Profile: {
                userId: string;
              };
            }>
          >
        >();

        expectTypeOf(navigation.getState().type).toEqualTypeOf<'tab'>();

        return {};
      },
      listeners: ({ route, navigation }) => {
        expectTypeOf(route.params).toEqualTypeOf<
          Readonly<
            NavigatorScreenParams<{
              Profile: {
                userId: string;
              };
            }>
          >
        >();

        expectTypeOf(navigation.getState().type).toEqualTypeOf<'tab'>();

        return {};
      },
      layout: ({ route, navigation, children }) => {
        expectTypeOf(route.params).toEqualTypeOf<
          Readonly<
            NavigatorScreenParams<{
              Profile: {
                userId: string;
              };
            }>
          >
        >();

        expectTypeOf(navigation.getState().type).toEqualTypeOf<'tab'>();

        return <>{children}</>;
      },
      getId: ({ params }) => {
        expectTypeOf(params).toEqualTypeOf<
          Readonly<
            NavigatorScreenParams<{
              Profile: {
                userId: string;
              };
            }>
          >
        >();

        return 'static-id';
      },
    }),
  },
});

/**
 * Mark params as optional based on the nested screens' params
 */
{
  const ExactUndefinedStack = createStackNavigator({
    screens: {
      Home: () => null,
      Profile: () => null,
    },
  });

  type ExactUndefinedStackParamList = StaticParamList<
    typeof ExactUndefinedStack
  >;

  expectTypeOf<ExactUndefinedStackParamList>().toEqualTypeOf<{
    Home: undefined;
    Profile: undefined;
  }>();

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const ExactUndefinedTabs = createBottomTabNavigator({
    screens: {
      User: ExactUndefinedStack,
    },
  });

  expectTypeOf<StaticParamList<typeof ExactUndefinedTabs>>().toEqualTypeOf<{
    User: NavigatorScreenParams<ExactUndefinedStackParamList> | undefined;
  }>();

  const IncludedUndefinedStack = createStackNavigator({
    screens: {
      Home: (_: StaticScreenProps<{ homeId: string } | undefined>) => null,
      Profile: (_: StaticScreenProps<{ userId: string } | undefined>) => null,
    },
  });

  type IncludedUndefinedStackParamList = StaticParamList<
    typeof IncludedUndefinedStack
  >;

  expectTypeOf<IncludedUndefinedStackParamList>().toEqualTypeOf<{
    Home: { homeId: string } | undefined;
    Profile: { userId: string } | undefined;
  }>();

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const IncludedUndefinedTabs = createBottomTabNavigator({
    screens: {
      User: IncludedUndefinedStack,
    },
  });

  expectTypeOf<StaticParamList<typeof IncludedUndefinedTabs>>().toEqualTypeOf<{
    User: NavigatorScreenParams<IncludedUndefinedStackParamList> | undefined;
  }>();

  const OneExactUndefinedStack = createStackNavigator({
    screens: {
      Home: () => null,
      Profile: (_: StaticScreenProps<{ userId: string }>) => null,
    },
  });

  type OneExactUndefinedStackParamList = StaticParamList<
    typeof OneExactUndefinedStack
  >;

  expectTypeOf<OneExactUndefinedStackParamList>().toEqualTypeOf<{
    Home: undefined;
    Profile: { userId: string };
  }>();

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const OneExactUndefinedTabs = createBottomTabNavigator({
    screens: {
      User: OneExactUndefinedStack,
    },
  });

  expectTypeOf<StaticParamList<typeof OneExactUndefinedTabs>>().toEqualTypeOf<{
    User: NavigatorScreenParams<OneExactUndefinedStackParamList>;
  }>();

  const OneIncludedUndefinedStack = createStackNavigator({
    screens: {
      Home: (_: StaticScreenProps<{ homeId: string } | undefined>) => null,
      Profile: (_: StaticScreenProps<{ userId: string }>) => null,
    },
  });

  type OneIncludedUndefinedStackParamList = StaticParamList<
    typeof OneIncludedUndefinedStack
  >;

  expectTypeOf<OneIncludedUndefinedStackParamList>().toEqualTypeOf<{
    Home: { homeId: string } | undefined;
    Profile: { userId: string };
  }>();

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const OneIncludedUndefinedTabs = createBottomTabNavigator({
    screens: {
      User: OneIncludedUndefinedStack,
    },
  });

  expectTypeOf<
    StaticParamList<typeof OneIncludedUndefinedTabs>
  >().toEqualTypeOf<{
    User: NavigatorScreenParams<OneIncludedUndefinedStackParamList>;
  }>();

  const OptionalInitialStack = createStackNavigator({
    initialRouteName: 'Home',
    screens: {
      Home: () => null,
      Profile: (_: StaticScreenProps<{ userId: string }>) => null,
    },
  });

  type OptionalInitialStackParamList = StaticParamList<
    typeof OptionalInitialStack
  >;

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const OptionalInitialTabs = createBottomTabNavigator({
    screens: {
      User: OptionalInitialStack,
    },
  });

  expectTypeOf<StaticParamList<typeof OptionalInitialTabs>>().toEqualTypeOf<{
    User: NavigatorScreenParams<OptionalInitialStackParamList> | undefined;
  }>();

  const GroupedInitialStack = createStackNavigator({
    initialRouteName: 'Home',
    groups: {
      Main: {
        screens: {
          Home: () => null,
          Profile: (_: StaticScreenProps<{ userId: string }>) => null,
        },
      },
    },
  });

  type GroupedInitialStackParamList = StaticParamList<
    typeof GroupedInitialStack
  >;

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const GroupedInitialTabs = createBottomTabNavigator({
    screens: {
      User: GroupedInitialStack,
    },
  });

  expectTypeOf<StaticParamList<typeof GroupedInitialTabs>>().toEqualTypeOf<{
    User: NavigatorScreenParams<GroupedInitialStackParamList> | undefined;
  }>();

  const NoUndefinedStack = createStackNavigator({
    initialRouteName: 'Home',
    screens: {
      Home: (_: StaticScreenProps<{ homeId: string }>) => null,
      Profile: (_: StaticScreenProps<{ userId: string }>) => null,
    },
  });

  type NoUndefinedStackParamList = StaticParamList<typeof NoUndefinedStack>;

  expectTypeOf<NoUndefinedStackParamList>().toEqualTypeOf<{
    Home: { homeId: string };
    Profile: { userId: string };
  }>();

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const NoUndefinedTabs = createBottomTabNavigator({
    screens: {
      User: NoUndefinedStack,
    },
  });

  expectTypeOf<StaticParamList<typeof NoUndefinedTabs>>().toEqualTypeOf<{
    User: NavigatorScreenParams<NoUndefinedStackParamList>;
  }>();
}

/**
 * Infer hrefs from static linking configuration.
 */
{
  const Screen = () => null;

  const acceptsHrefFor =
    <Navigator,>(_navigator: Navigator) =>
    (_href: Href<Navigator>) =>
      undefined;

  const AutoNested = createStackNavigator({
    initialRouteName: 'NestedHomeScreen',
    screens: {
      NestedHomeScreen: Screen,
      NestedSettings: createStackScreen({ screen: Screen }),
    },
  });

  const FactoryScreen = createStackScreen({ screen: Screen });

  const AutoPaths = createStackNavigator({
    initialRouteName: 'HomeScreen',
    screens: {
      HomeScreen: Screen,
      WrappedLeaf: { screen: Screen },
      FactoryLeaf: FactoryScreen,
      XMLHttpRequest: Screen,
      OAuth2FA: Screen,
      URL2FAView: Screen,
      ConditionalScreen: { screen: Screen, if: () => false },
      ExplicitOverride: {
        screen: Screen,
        linking: 'custom-path',
      },
      DisabledScreen: {
        screen: Screen,
        linking: null,
      },
      Nested: AutoNested,
      Parent: {
        screen: AutoNested,
        linking: 'parent',
      },
    },
    groups: {
      Modal: {
        screens: {
          GroupLeaf: Screen,
        },
      },
    },
  });

  const autoHref = acceptsHrefFor(AutoPaths);

  autoHref('/');
  autoHref('/?from=notification');
  autoHref('/wrapped-leaf');
  autoHref('/factory-leaf');
  autoHref('/xml-http-request');
  autoHref('/o-auth2-fa');
  autoHref('/url2-fa-view');
  autoHref('/conditional-screen');
  autoHref('/custom-path');
  autoHref('/nested-home-screen');
  autoHref('/nested-settings');
  autoHref('/parent');
  autoHref('/parent/nested-home-screen');
  autoHref('/parent/nested-settings');
  autoHref('/group-leaf');
  autoHref('example://parent/nested-settings');

  // The generated path is replaced by the empty path at runtime. It remains
  // accepted because a runtime linking prop can override the initial route.
  autoHref('/home-screen');

  // @ts-expect-error - Explicit linking replaces the generated path.
  autoHref('/explicit-override');

  // @ts-expect-error - Linking is disabled for this screen.
  autoHref('/disabled-screen');

  // @ts-expect-error - This route doesn't exist.
  autoHref('/missing-screen');

  const OrderFallback = createStackNavigator({
    screens: {
      FirstScreen: Screen,
      SecondScreen: Screen,
    },
  });

  const orderFallbackHref = acceptsHrefFor(OrderFallback);

  orderFallbackHref('/');
  orderFallbackHref('/first-screen');
  orderFallbackHref('/second-screen');

  const ExplicitInitialRoute = createStackNavigator({
    initialRouteName: 'Landing',
    screens: {
      Landing: { screen: Screen, linking: 'landing' },
      OtherScreen: Screen,
    },
  });

  const explicitInitialHref = acceptsHrefFor(ExplicitInitialRoute);

  explicitInitialHref('/landing');
  explicitInitialHref('/other-screen');

  // @ts-expect-error - An explicit non-empty initial path prevents an auto home path.
  explicitInitialHref('/');

  const ExplicitEmptyPath = createStackNavigator({
    screens: {
      Home: { screen: Screen, linking: '' },
      Other: { screen: Screen, linking: 'other' },
    },
  });

  const explicitEmptyHref = acceptsHrefFor(ExplicitEmptyPath);

  explicitEmptyHref('/');
  explicitEmptyHref('/other');

  // @ts-expect-error - An explicit empty path replaces the generated path.
  explicitEmptyHref('/home');

  const NestedStaticInitial = createStackNavigator({
    initialRouteName: 'First',
    screens: {
      First: { screen: Screen, linking: 'first' },
      Second: Screen,
    },
  });

  const RootWithNestedInitialOverride = createStackNavigator({
    initialRouteName: 'Shell',
    screens: {
      Shell: {
        screen: NestedStaticInitial,
        linking: {
          path: '',
          initialRouteName: 'Second',
        },
      },
    },
  });

  acceptsHrefFor(RootWithNestedInitialOverride)('/');

  const ExplicitPaths = createStackNavigator({
    screens: {
      Catalog: { screen: Screen, linking: '/catalog/' },
      Product: {
        screen: Screen,
        linking: {
          path: 'products/:id([0-9]+)',
          alias: ['item/:id', { path: '/p/:id', exact: true }],
        },
      },
      Post: { screen: Screen, linking: 'posts/:slug?' },
      Search: { screen: Screen, linking: 'search/:query/:page?' },
      Archive: { screen: Screen, linking: 'archive/:year?/:month?' },
      Guide: { screen: Screen, linking: 'docs/:language?/guide' },
      SharedA: {
        screen: Screen,
        linking: { path: 'shared/:id', shared: true },
      },
      SharedB: {
        screen: Screen,
        linking: { path: 'shared/:id', shared: true },
      },
      Disabled: { screen: Screen, linking: null },
    },
  });

  const explicitHref = acceptsHrefFor(ExplicitPaths);

  explicitHref('/catalog');
  explicitHref('/catalog?sort=popular');
  explicitHref('/products/42');
  explicitHref('/item/42');
  explicitHref('/p/42');
  explicitHref('/posts');
  explicitHref('/posts/typed-links');
  explicitHref('/search/react-navigation');
  explicitHref('/search/react-navigation/2');
  explicitHref('/archive');
  explicitHref('/archive/2026');
  explicitHref('/archive/2026/08');
  explicitHref('/docs/guide');
  explicitHref('/docs/en/guide');
  explicitHref('/shared/42');

  // @ts-expect-error - Paths are normalized without a trailing slash.
  explicitHref('/catalog/');

  // @ts-expect-error - A required path parameter is missing.
  explicitHref('/products');

  // @ts-expect-error - Linking is disabled for this screen.
  explicitHref('/disabled');

  const ChildStack = createStackNavigator({
    screens: {
      Child: { screen: Screen, linking: 'child' },
      ExactChild: {
        screen: Screen,
        linking: { path: 'exact-child', exact: true },
      },
      ActualChild: { screen: Screen, linking: 'actual-child' },
    },
  });

  const NestedPaths = createStackNavigator({
    screens: {
      Parent: {
        screen: ChildStack,
        linking: {
          path: 'parent',
          alias: ['alternate', { path: 'root-alias', exact: true }],
        },
      },
      Manual: {
        screen: ChildStack,
        linking: {
          path: 'manual',
          screens: {
            ActualChild: 'overridden-child',
          },
        },
      },
    },
  });

  const nestedHref = acceptsHrefFor(NestedPaths);

  nestedHref('/parent');
  nestedHref('/alternate');
  nestedHref('/root-alias');
  nestedHref('/parent/child');
  nestedHref('/exact-child');
  nestedHref('/manual');
  nestedHref('/manual/overridden-child');

  // @ts-expect-error - Aliases don't become prefixes for child paths.
  nestedHref('/alternate/child');

  // @ts-expect-error - Explicit screens replace the static child config.
  nestedHref('/manual/actual-child');

  const WildcardPath = createStackNavigator({
    screens: {
      NotFound: { screen: Screen, linking: '*' },
    },
  });

  const wildcardHref = acceptsHrefFor(WildcardPath);

  wildcardHref('/anything');
  wildcardHref('/anything/nested');

  const runtimePath = '' as string;

  const WidenedPath = createStackNavigator({
    screens: {
      Runtime: { screen: Screen, linking: { path: runtimePath } },
    },
  });

  acceptsHrefFor(WidenedPath)('runtime-dependent-href');

  const _runtimeScreens = {} as Record<string, typeof Screen>;
  const runtimeGroups = {} as Record<
    string,
    { screens: typeof _runtimeScreens }
  >;
  const WidenedScreens = createStackNavigator({
    screens: {
      Known: { screen: Screen, linking: 'known' },
    },
    groups: runtimeGroups,
  });

  acceptsHrefFor(WidenedScreens)('/known');
  acceptsHrefFor(WidenedScreens)('runtime-dependent-href');
}

/**
 * Params type is `unknown` when `createXScreen` isn't used
 */
createStackNavigator({
  screens: {
    Profile: {
      screen: (_: StaticScreenProps<{ userId: string }>) => null,
      options: ({ route, navigation }) => {
        expectTypeOf(route.params).not.toBeAny();
        expectTypeOf(route.params).toBeUnknown();
        expectTypeOf(navigation.getState().type).toEqualTypeOf<'stack'>();

        return {};
      },
      listeners: ({ route, navigation }) => {
        expectTypeOf(route.params).not.toBeAny();
        expectTypeOf(route.params).toBeUnknown();
        expectTypeOf(navigation.getState().type).toEqualTypeOf<'stack'>();

        return {};
      },
      layout: ({ route, navigation, children }) => {
        expectTypeOf(route.params).not.toBeAny();
        expectTypeOf(route.params).toBeUnknown();
        expectTypeOf(navigation.getState().type).toEqualTypeOf<'stack'>();

        return <>{children}</>;
      },
      getId: ({ params }) => {
        expectTypeOf(params).not.toBeAny();
        expectTypeOf(params).toBeUnknown();

        return 'static-id';
      },
    },
  },
});

/**
 * Linking config validates parse/stringify keys against params
 */
createStackNavigator({
  screens: {
    Profile: createStackScreen({
      screen: (
        _: StaticScreenProps<{
          userId: string;
          postId: number;
          commentId: number;
        }>
      ) => null,
      linking: {
        path: 'profile/:userId/:postId',
        parse: {
          userId: String,
          postId: Number,
        },
        stringify: {
          userId: String,
          postId: String,
        },
        alias: [
          ':userId/:postId',
          {
            path: 'user/:userId/:postId',
            parse: {
              userId: String,
              postId: Number,
            },
          },
        ],
      },
    }),
    Details: createStackScreen({
      screen: (_: StaticScreenProps<{ id: string }>) => null,
      linking: 'details/:id',
    }),
    Item: createStackScreen({
      screen: (_: StaticScreenProps<{ itemId: string; category: string }>) =>
        null,
      linking: {
        path: 'item/:itemId/:category',
        parse: {
          itemId: String,
        },
      },
    }),
  },
});

/**
 * Linking config infers params from Standard Schema-compatible parsers
 */
createStackNavigator({
  screens: {
    ZodCoords: createStackScreen({
      screen: () => null,
      linking: {
        path: 'zod/:id/:coords',
        parse: {
          id: Number,
          coords: z
            .string()
            .transform((s) => s.split(',').map(Number))
            .pipe(z.tuple([z.number(), z.number()])),
        },
      },
      options: ({ route }) => {
        expectTypeOf(route.params).toEqualTypeOf<
          Readonly<{
            id: number;
            coords: [number, number];
          }>
        >();

        return {};
      },
    }),
    ValibotCoords: createStackScreen({
      screen: () => null,
      linking: {
        path: 'valibot/:id/:coords',
        parse: {
          id: Number,
          coords: v.pipe(
            v.string(),
            v.transform((s) => s.split(',').map(Number)),
            v.tuple([
              v.pipe(v.number(), v.finite()),
              v.pipe(v.number(), v.finite()),
            ])
          ),
        },
      },
      options: ({ route }) => {
        expectTypeOf(route.params).toEqualTypeOf<
          Readonly<{
            id: number;
            coords: [number, number];
          }>
        >();

        return {};
      },
    }),
    ArkTypeCoords: createStackScreen({
      screen: () => null,
      linking: {
        path: 'arktype/:id/:coords',
        parse: {
          id: Number,
          coords: arktype
            .type('string')
            .pipe(
              (s) => s.split(','),
              arktype.type(['string.numeric.parse', 'string.numeric.parse'])
            ),
        },
      },
      options: ({ route }) => {
        expectTypeOf(route.params).toEqualTypeOf<
          Readonly<{
            id: number;
            coords: [number, number];
          }>
        >();

        return {};
      },
    }),
    QueryParamZodCoords: createStackScreen({
      screen: () => null,
      linking: {
        path: 'query-param-zod/:id',
        parse: {
          id: Number,
          coords: z
            .union([z.string(), z.array(z.string()), z.null(), z.undefined()])
            .transform((value) => {
              if (value == null) {
                return [0, 0] as const;
              }

              if (Array.isArray(value)) {
                const [a = 0, b = 0] = value.slice(0, 2).map(Number);

                return [a, b] as const;
              }

              const [a = 0, b = 0] = value.split(',').map(Number);

              return [a, b] as const;
            })
            .pipe(z.tuple([z.number(), z.number()])),
        },
      },
      options: ({ route }) => {
        expectTypeOf(route.params).toEqualTypeOf<
          Readonly<{
            id: number;
            coords: [number, number];
          }>
        >();

        return {};
      },
    }),
    QueryParamValibotCoords: createStackScreen({
      screen: () => null,
      linking: {
        path: 'query-param-valibot/:id',
        parse: {
          id: Number,
          coords: v.pipe(
            v.union([v.string(), v.array(v.string()), v.null(), v.undefined()]),
            v.transform((value) => {
              if (value == null) {
                return [0, 0] as const;
              }

              if (Array.isArray(value)) {
                const [a = 0, b = 0] = value.slice(0, 2).map(Number);

                return [a, b] as const;
              }

              const [a = 0, b = 0] = value.split(',').map(Number);

              return [a, b] as const;
            }),
            v.tuple([v.number(), v.number()])
          ),
        },
      },
      options: ({ route }) => {
        expectTypeOf(route.params).toEqualTypeOf<
          Readonly<{
            id: number;
            coords: [number, number];
          }>
        >();

        return {};
      },
    }),
    QueryParamArktypeCoords: createStackScreen({
      screen: () => null,
      linking: {
        path: 'query-param-arktype/:id',
        parse: {
          id: Number,
          coords: arktype.type('string | string[] | null | undefined').pipe(
            (value) => {
              if (value == null) {
                return [0, 0];
              }

              if (Array.isArray(value)) {
                const [a = 0, b = 0] = value.slice(0, 2).map(Number);

                return [a, b];
              }

              const [a = 0, b = 0] = value.split(',').map(Number);

              return [a, b];
            },
            arktype.type(['number', 'number'])
          ),
        },
      },
      options: ({ route }) => {
        expectTypeOf(route.params).toEqualTypeOf<
          Readonly<{
            id: number;
            coords: [number, number];
          }>
        >();

        return {};
      },
    }),
    QueryParamFunctionParser: createStackScreen({
      screen: () => null,
      linking: {
        path: 'query-param-function/:id',
        parse: {
          id: Number,
          query: (value: string) => (value === 'new' ? 'new' : 'top'),
        },
      },
      options: ({ route }) => {
        expectTypeOf(route.params).toEqualTypeOf<
          Readonly<{
            id: number;
            query?: 'new' | 'top';
          }>
        >();

        return {};
      },
    }),
    QueryParamOnlyFunctionParser: createStackScreen({
      screen: () => null,
      linking: {
        path: 'query-param-function-only',
        parse: {
          query: (value: string) => (value === 'new' ? 'new' : 'top'),
        },
      },
      options: ({ route }) => {
        expectTypeOf(route.params).toEqualTypeOf<
          | Readonly<{
              query?: 'new' | 'top';
            }>
          | undefined
        >();

        return {};
      },
    }),
    QueryParamOptionalSchema: createStackScreen({
      screen: () => null,
      linking: {
        path: 'query-param-optional/:id',
        parse: {
          id: Number,
          query: z.string().optional(),
        },
      },
      options: ({ route }) => {
        expectTypeOf(route.params).toEqualTypeOf<
          Readonly<{
            id: number;
            query?: string | undefined;
          }>
        >();

        return {};
      },
    }),
    QueryParamDefaultSchema: createStackScreen({
      screen: () => null,
      linking: {
        path: 'query-param-default/:id',
        parse: {
          id: Number,
          query: z.string().optional().default('fallback'),
        },
      },
      options: ({ route }) => {
        expectTypeOf(route.params).toEqualTypeOf<
          Readonly<{
            id: number;
            query: string;
          }>
        >();

        return {};
      },
    }),
    QueryParamOnlySchema: createStackScreen({
      screen: () => null,
      linking: {
        path: 'query-param-only',
        parse: {
          query: z.string(),
        },
      },
      options: ({ route }) => {
        expectTypeOf(route.params).toEqualTypeOf<
          Readonly<{
            query: string;
          }>
        >();

        return {};
      },
    }),
    QueryParamOnlyOptionalSchema: createStackScreen({
      screen: () => null,
      linking: {
        path: 'query-param-only-optional',
        parse: {
          query: z.string().optional(),
        },
      },
      options: ({ route }) => {
        expectTypeOf(route.params).toEqualTypeOf<
          | Readonly<{
              query?: string | undefined;
            }>
          | undefined
        >();

        return {};
      },
    }),
    OptionalPathAndQueryFunctionParser: createStackScreen({
      screen: () => null,
      linking: {
        path: 'query-param-function-optional/:id?',
        parse: {
          query: (value: string) => (value === 'new' ? 'new' : 'top'),
        },
      },
      options: ({ route }) => {
        expectTypeOf(route.params).toEqualTypeOf<
          | Readonly<{
              id?: string;
              query?: 'new' | 'top';
            }>
          | undefined
        >();

        return {};
      },
    }),
    OptionalPathAndQueryOptionalSchema: createStackScreen({
      screen: () => null,
      linking: {
        path: 'query-param-schema-optional/:id?',
        parse: {
          query: z.string().optional(),
        },
      },
      options: ({ route }) => {
        expectTypeOf(route.params).toEqualTypeOf<
          | Readonly<{
              id?: string;
              query?: string | undefined;
            }>
          | undefined
        >();

        return {};
      },
    }),
    QueryParamOnlyDefaultSchema: createStackScreen({
      screen: () => null,
      linking: {
        path: 'query-param-default-only',
        parse: {
          query: z.string().optional().default('fallback'),
        },
      },
      options: ({ route }) => {
        expectTypeOf(route.params).toEqualTypeOf<
          Readonly<{
            query: string;
          }>
        >();

        return {};
      },
    }),
  },
});

/**
 * Path optionality should come from `?` in the pattern, not schema `.optional()`
 */
createStackNavigator({
  screens: {
    RequiredPathWithOptionalSchema: createStackScreen({
      screen: () => null,
      linking: {
        path: 'required/:id',
        parse: {
          id: z.string().optional(),
        },
      },
      options: ({ route }) => {
        expectTypeOf(route.params).toEqualTypeOf<
          Readonly<{
            id: string | undefined;
          }>
        >();

        return {};
      },
    }),
    OptionalPathWithRequiredSchema: createStackScreen({
      screen: () => null,
      linking: {
        path: 'optional/:id?',
        parse: {
          id: z.string(),
        },
      },
      options: ({ route }) => {
        expectTypeOf(route.params).toEqualTypeOf<
          | Readonly<{
              id?: string;
            }>
          | undefined
        >();

        return {};
      },
    }),
  },
});

/**
 * Type tests for param inference from linking config
 */
{
  const SupportTabs = createBottomTabNavigator({
    screens: {
      Faq: () => null,
      Contact: createBottomTabScreen({
        screen: () => null,
      }),
    },
  });

  type SupportTabsParamList = StaticParamList<typeof SupportTabs>;

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const TestNavigator = createStackNavigator({
    screens: {
      /**
       * Infer from path and parse
       */
      UserProfile: createStackScreen({
        screen: (_: StaticScreenProps<{ userId: number; postId: string }>) =>
          null,
        linking: {
          path: 'user/:userId/:postId',
          parse: {
            userId: (value: string) => Number(value),
          },
        },
        options: ({ route }) => {
          expectTypeOf(route.params).toEqualTypeOf<
            Readonly<{
              userId: number;
              postId: string;
            }>
          >();

          return {};
        },
      }),
      /**
       * Infer from screen props only
       */
      Settings: createStackScreen({
        screen: (_: StaticScreenProps<{ name: string; age: number }>) => null,
        options: ({ route }) => {
          expectTypeOf(route.params).toEqualTypeOf<
            Readonly<{
              name: string;
              age: number;
            }>
          >();

          return {};
        },
      }),
      /**
       * Infer from screen props and path without params
       */
      UserDashboard: createStackScreen({
        screen: (
          _: StaticScreenProps<{
            userId: string;
            section: 'posts' | 'comments';
          }>
        ) => null,
        linking: {
          path: 'user/dashboard',
        },
        options: ({ route }) => {
          expectTypeOf(route.params).toEqualTypeOf<
            Readonly<{
              userId: string;
              section: 'posts' | 'comments';
            }>
          >();

          return {};
        },
      }),
      /**
       * Infer from path with empty params
       */
      UserSettings: createStackScreen({
        screen: (_: StaticScreenProps<{}>) => null,
        linking: {
          path: 'settings/:userId',
        },
        options: ({ route }) => {
          expectTypeOf(route.params).toEqualTypeOf<
            Readonly<{
              userId: string;
            }>
          >();

          return {};
        },
      }),
      /**
       * Infer from path with no props
       */
      Help: createStackScreen({
        screen: () => null,
        linking: {
          path: 'help/:topic',
        },
        options: ({ route }) => {
          expectTypeOf(route.params).toEqualTypeOf<
            Readonly<{
              topic: string;
            }>
          >();

          return {};
        },
      }),
      /**
       * Handle optional param in path
       */
      UserList: createStackScreen({
        screen: (_: StaticScreenProps<{ userId?: number; filter: string }>) =>
          null,
        linking: {
          path: 'users/:userId?/:filter',
          parse: {
            userId: (value: string) => Number(value),
          },
        },
        options: ({ route }) => {
          expectTypeOf(route.params).toEqualTypeOf<
            Readonly<{
              userId?: number;
              filter: string;
            }>
          >();

          return {};
        },
      }),
      /**
       * Handle regex in path
       */
      Item: createStackScreen({
        screen: (_: StaticScreenProps<{ category: string }>) => null,
        linking: {
          path: 'item/:id([0-9]+)/:slug([a-z-]+)/:category',
        },
        options: ({ route }) => {
          expectTypeOf(route.params).toEqualTypeOf<
            Readonly<{
              id: string;
              slug: string;
              category: string;
            }>
          >();

          return {};
        },
      }),
      /**
       * Merge params from path and screen props
       */
      ItemDetails: createStackScreen({
        screen: (_: StaticScreenProps<{ itemId: string }>) => null,
        linking: {
          path: 'item/:itemId/:infoType',
          parse: {
            infoType: (value: string) =>
              value === 'full' ? 'full' : 'summary',
          },
        },
        options: ({ route }) => {
          expectTypeOf(route.params).toEqualTypeOf<
            Readonly<{
              itemId: string;
              infoType: 'summary' | 'full';
            }>
          >();

          return {};
        },
      }),
      /**
       * Merge params from path and screen props with optionality
       */
      ItemPrice: createStackScreen({
        screen: (
          _: StaticScreenProps<{ itemId: string; currency?: 'USD' | 'EUR' }>
        ) => null,
        linking: {
          path: 'item/:itemId/:currency?',
          parse: {
            currency: (value: string) => (value === 'USD' ? 'USD' : 'EUR'),
          },
        },
        options: ({ route }) => {
          expectTypeOf(route.params).toEqualTypeOf<
            Readonly<{
              itemId: string;
              currency?: 'USD' | 'EUR';
            }>
          >();

          return {};
        },
      }),
      /**
       * Handle string in pattern
       */
      Details: createStackScreen({
        screen: (_: StaticScreenProps<{ detailId: string }>) => null,
        linking: 'details/:detailId',
        options: ({ route }) => {
          expectTypeOf(route.params).toEqualTypeOf<
            Readonly<{
              detailId: string;
            }>
          >();

          return {};
        },
      }),
      /**
       * Handle component and path without params
       */
      About: createStackScreen({
        screen: () => null,
        linking: {
          path: 'about',
        },
        options: ({ route }) => {
          expectTypeOf(route.params).toEqualTypeOf<undefined>();

          return {};
        },
      }),
      /**
       * Nested navigator with params inferred from children
       */
      Dashboard: createStackScreen({
        screen: createBottomTabNavigator({
          screens: {
            Overview: (_: StaticScreenProps<{ period: string }>) => null,
            Stats: createBottomTabScreen({
              screen: (_: StaticScreenProps<{ chartType: 'bar' | 'line' }>) =>
                null,
            }),
          },
        }),
        options: ({ route }) => {
          expectTypeOf(route.params).toEqualTypeOf<
            Readonly<
              NavigatorScreenParams<{
                Overview: {
                  period: string;
                };
                Stats: {
                  chartType: 'bar' | 'line';
                };
              }>
            >
          >();

          return {};
        },
      }),
      /**
       * Merge params from nested navigator and path
       */
      Feed: createStackScreen({
        screen: createBottomTabNavigator({
          screens: {
            Overview: (_: StaticScreenProps<{ period: string }>) => null,
            Stats: createBottomTabScreen({
              screen: (_: StaticScreenProps<{ chartType: 'bar' | 'line' }>) =>
                null,
            }),
          },
        }),
        linking: {
          path: 'feed/:section?',
        },
        options: ({ route }) => {
          expectTypeOf(route.params).toEqualTypeOf<
            Readonly<
              { section?: string | undefined } & NavigatorScreenParams<{
                Overview: {
                  period: string;
                };
                Stats: {
                  chartType: 'bar' | 'line';
                };
              }>
            >
          >();

          return {};
        },
      }),
      /**
       * Merge required and optional path params from nested navigator and path
       */
      ProductReviews: createStackScreen({
        screen: createBottomTabNavigator({
          screens: {
            Summary: (_: StaticScreenProps<{ period: string }>) => null,
            Stats: createBottomTabScreen({
              screen: (_: StaticScreenProps<{ chartType: 'bar' | 'line' }>) =>
                null,
            }),
          },
        }),
        linking: {
          path: 'products/:id/reviews/:section?',
        },
        options: ({ route }) => {
          expectTypeOf(route.params).toEqualTypeOf<
            Readonly<
              { id: string; section?: string } & NavigatorScreenParams<{
                Summary: {
                  period: string;
                };
                Stats: {
                  chartType: 'bar' | 'line';
                };
              }>
            >
          >();

          return {};
        },
      }),
      /**
       * Preserve route optionality from optional nested navigator and path
       */
      SupportCenter: createStackScreen({
        screen: SupportTabs,
        linking: {
          path: 'support/:section?',
        },
        options: ({ route }) => {
          expectTypeOf(route.params).toEqualTypeOf<
            | Readonly<
                {
                  section?: string;
                } & NavigatorScreenParams<SupportTabsParamList>
              >
            | undefined
          >();

          return {};
        },
      }),
    },
  });

  type TestParamList = StaticParamList<typeof TestNavigator>;

  expectTypeOf<TestParamList>().toEqualTypeOf<{
    Feed: {
      section?: string | undefined;
    } & NavigatorScreenParams<{
      Overview: {
        period: string;
      };
      Stats: {
        chartType: 'bar' | 'line';
      };
    }>;
    Settings: {
      name: string;
      age: number;
    };
    UserProfile: {
      userId: number;
      postId: string;
    };
    UserDashboard: {
      userId: string;
      section: 'posts' | 'comments';
    };
    UserSettings: {
      userId: string;
    };
    Help: {
      topic: string;
    };
    UserList: {
      userId?: number;
      filter: string;
    };
    Item: {
      id: string;
      slug: string;
      category: string;
    };
    ItemDetails: {
      itemId: string;
      infoType: 'full' | 'summary';
    };
    ItemPrice: {
      itemId: string;
      currency?: 'USD' | 'EUR';
    };
    Details: {
      detailId: string;
    };
    About: undefined;
    Dashboard: NavigatorScreenParams<{
      Overview: {
        period: string;
      };
      Stats: {
        chartType: 'bar' | 'line';
      };
    }>;
    ProductReviews: {
      id: string;
      section?: string;
    } & NavigatorScreenParams<{
      Summary: {
        period: string;
      };
      Stats: {
        chartType: 'bar' | 'line';
      };
    }>;
    SupportCenter:
      | ({ section?: string } & NavigatorScreenParams<SupportTabsParamList>)
      | undefined;
  }>();
}

/**
 * Only infers params for valid path patterns
 */
createStackScreen({
  screen: () => null,
  linking: 'static/path',
  options: ({ route }) => {
    expectTypeOf(route.params).toEqualTypeOf<undefined>();

    return {};
  },
});

createStackScreen({
  screen: () => null,
  linking: 'end:',
  options: ({ route }) => {
    expectTypeOf(route.params).toEqualTypeOf<undefined>();

    return {};
  },
});

createStackScreen({
  screen: () => null,
  linking: 'middle:end',
  options: ({ route }) => {
    expectTypeOf(route.params).toEqualTypeOf<undefined>();

    return {};
  },
});

createStackScreen({
  screen: () => null,
  linking: ':start',
  options: ({ route }) => {
    expectTypeOf(route.params).toEqualTypeOf<
      Readonly<{
        start: string;
      }>
    >();

    return {};
  },
});

createStackScreen({
  screen: () => null,
  linking: '/:start',
  options: ({ route }) => {
    expectTypeOf(route.params).toEqualTypeOf<
      Readonly<{
        start: string;
      }>
    >();

    return {};
  },
});

createStackScreen({
  screen: () => null,
  linking: '/:start?',
  options: ({ route }) => {
    expectTypeOf(route.params).toEqualTypeOf<
      | Readonly<{
          start?: string;
        }>
      | undefined
    >();

    return {};
  },
});

createStackScreen({
  screen: () => null,
  linking: 'middle/:part/end',
  options: ({ route }) => {
    expectTypeOf(route.params).toEqualTypeOf<
      Readonly<{
        part: string;
      }>
    >();

    return {};
  },
});

createStackScreen({
  screen: () => null,
  linking: 'end/:finish',
  options: ({ route }) => {
    expectTypeOf(route.params).toEqualTypeOf<
      Readonly<{
        finish: string;
      }>
    >();

    return {};
  },
});

createStackScreen({
  screen: () => null,
  linking: 'static/:optional?/path',
  options: ({ route }) => {
    expectTypeOf(route.params).toEqualTypeOf<
      | Readonly<{
          optional?: string;
        }>
      | undefined
    >();

    return {};
  },
});

createStackScreen({
  screen: () => null,
  linking: ':first/:second?/static/:third?/path',
  options: ({ route }) => {
    expectTypeOf(route.params).toEqualTypeOf<
      Readonly<{
        first: string;
        second?: string;
        third?: string;
      }>
    >();

    return {};
  },
});

createStackScreen({
  screen: () => null,
  linking: 'static/path/:withRegex([0-9]+)',
  options: ({ route }) => {
    expectTypeOf(route.params).toEqualTypeOf<
      Readonly<{
        withRegex: string;
      }>
    >();

    return {};
  },
});

createStackScreen({
  screen: () => null,
  linking: 'static/:optionalRegex([a-z]+)?/path',
  options: ({ route }) => {
    expectTypeOf(route.params).toEqualTypeOf<
      | Readonly<{
          optionalRegex?: string;
        }>
      | undefined
    >();

    return {};
  },
});

/**
 * Preserves types with getComponent
 */
{
  const Stack = createStackNavigator({
    screens: {
      Profile: createStackScreen({
        screen: (
          _: StaticScreenProps<{
            userId: string;
            filter?: 'recent' | 'popular';
          }>
        ) => null,
        options: ({ route }) => {
          return {
            headerTitle: route.params.userId,
          };
        },
      }),
      Settings: createStackScreen({
        screen: () => null,
      }),
    },
  });

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const StackComponent = Stack.getComponent();

  expectTypeOf<React.ComponentProps<typeof StackComponent>>().toExtend<{
    initialRouteName?: 'Profile' | 'Settings' | undefined;
  }>();
}

/**
 * Infers type for nested navigator with getComponent
 */
{
  const Stack = createStackNavigator({
    screens: {
      Home: createStackScreen({
        screen: () => null,
      }),
      Profile: createStackScreen({
        screen: (
          _: StaticScreenProps<{
            userId: string;
          }>
        ) => null,
      }),
    },
  });

  type FooParamList = {
    Home: undefined;
    Profile: {
      userId: string;
    };
  };

  type FooNavigation =
    | StackNavigationProp<FooParamList, 'Home'>
    | StackNavigationProp<FooParamList, 'Profile'>;

  const StackComponent = Stack.getComponent();

  expectTypeOf<React.ComponentProps<typeof StackComponent>>().toExtend<{
    initialRouteName?: 'Home' | 'Profile' | undefined;
    screenLayout?:
      | ((
          props: ScreenLayoutArgs<
            FooParamList,
            keyof FooParamList,
            StackNavigationOptions,
            FooNavigation
          >
        ) => React.ReactElement)
      | undefined;
    screenOptions?:
      | StackNavigationOptions
      | ((props: {
          route:
            | RouteProp<FooParamList, 'Home'>
            | RouteProp<FooParamList, 'Profile'>;
          navigation: FooNavigation;
          theme: Theme;
        }) => StackNavigationOptions)
      | undefined;
  }>();

  const Dashboard = () => {
    return <StackComponent />;
  };

  Dashboard.config = Stack.config;

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const Tabs = createBottomTabNavigator({
    screens: {
      Dashboard: Dashboard,
      Settings: createBottomTabScreen({
        screen: (_: StaticScreenProps<{ category: string }>) => null,
      }),
    },
  });

  type TabsParamList = StaticParamList<typeof Tabs>;

  expectTypeOf<TabsParamList>().toEqualTypeOf<{
    Dashboard: NavigatorScreenParams<{
      Home: undefined;
      Profile: {
        userId: string;
      };
    }>;
    Settings: {
      category: string;
    };
  }>();
}

/**
 * Supports with for decorating the static navigator component
 */
{
  type FooParamList = {
    Profile: {
      userId: string;
    };
    Feed: {
      sort: 'hot' | 'recent';
    };
  };

  type FooNavigation =
    | StackNavigationProp<FooParamList, 'Profile'>
    | StackNavigationProp<FooParamList, 'Feed'>;

  const config = {
    screens: {
      Profile: createStackScreen({
        screen: (
          _: StaticScreenProps<{
            userId: string;
          }>
        ) => null,
      }),
      Feed: createStackScreen({
        screen: (
          _: StaticScreenProps<{
            sort: 'hot' | 'recent';
          }>
        ) => null,
      }),
    },
  } as const;

  const Stack = createStackNavigator(config).with(({ Navigator }) => {
    expectTypeOf<React.ComponentProps<typeof Navigator>>().toExtend<{
      initialRouteName?: keyof FooParamList | undefined;
      screenLayout?:
        | ((
            props: ScreenLayoutArgs<
              FooParamList,
              keyof FooParamList,
              StackNavigationOptions,
              FooNavigation
            >
          ) => React.ReactElement)
        | undefined;
      screenOptions?:
        | StackNavigationOptions
        | ((props: {
            route:
              | RouteProp<FooParamList, 'Profile'>
              | RouteProp<FooParamList, 'Feed'>;
            navigation: FooNavigation;
            theme: Theme;
          }) => StackNavigationOptions)
        | undefined;
    }>();

    return (
      <Navigator
        layout={({ descriptors, children }) => {
          const descriptor = descriptors.test;

          if (descriptor) {
            switch (descriptor.route.name) {
              case 'Profile':
                expectTypeOf(descriptor.route.params).toEqualTypeOf<
                  Readonly<{ userId: string }>
                >();
                break;
              case 'Feed':
                expectTypeOf(descriptor.route.params).toEqualTypeOf<
                  Readonly<{ sort: 'hot' | 'recent' }>
                >();
                break;
            }
          }

          return <>{children}</>;
        }}
        screenListeners={({ route, navigation }) => {
          switch (route.name) {
            case 'Profile':
              expectTypeOf(route.params).toEqualTypeOf<
                Readonly<{ userId: string }>
              >();
              break;
            case 'Feed':
              expectTypeOf(route.params).toEqualTypeOf<
                Readonly<{ sort: 'hot' | 'recent' }>
              >();
              break;
          }

          expectTypeOf(navigation.getState().type).toEqualTypeOf<'stack'>();

          return {};
        }}
        screenLayout={({ route, navigation, theme, children }) => {
          switch (route.name) {
            case 'Profile':
              expectTypeOf(route.params).toEqualTypeOf<
                Readonly<{ userId: string }>
              >();
              break;
            case 'Feed':
              expectTypeOf(route.params).toEqualTypeOf<
                Readonly<{ sort: 'hot' | 'recent' }>
              >();
              break;
          }

          expectTypeOf(navigation.getState().type).toEqualTypeOf<'stack'>();
          expectTypeOf(theme).toEqualTypeOf<Theme>();

          return <>{children}</>;
        }}
        screenOptions={({ route }) => {
          switch (route.name) {
            case 'Profile':
              expectTypeOf(route.params).toEqualTypeOf<
                Readonly<{ userId: string }>
              >();
              break;
            case 'Feed':
              expectTypeOf(route.params).toEqualTypeOf<
                Readonly<{ sort: 'hot' | 'recent' }>
              >();
              break;
          }

          return {};
        }}
      />
    );
  });

  expectTypeOf(Stack).not.toHaveProperty('with');

  expectTypeOf(Stack.config).toEqualTypeOf<typeof config>();
}

/**
 * Check for required props on the navigator
 */
{
  const MyNavigator = (
    _props: {
      variant: 'compact' | 'regular';
    } & DefaultNavigatorOptions<
      ParamListBase,
      StackNavigationState<ParamListBase>,
      {},
      {},
      unknown
    >
  ) => null;

  interface MyTypeBag extends NavigatorTypeBagBase {
    State: StackNavigationState<this['ParamList']>;
    ActionHelpers: StackActionHelpers<this['ParamList']>;
    Navigator: typeof MyNavigator;
  }

  const createMyNavigator = createNavigatorFactory<MyTypeBag>(MyNavigator);

  expectTypeOf<
    Pick<Parameters<typeof createMyNavigator>[0], 'variant'>
  >().toEqualTypeOf<{
    variant: 'compact' | 'regular';
  }>();

  const Stack = createMyNavigator({
    variant: 'compact',
    screens: {
      Home: () => null,
    },
  });

  const StackComponent = Stack.getComponent();

  expectTypeOf<
    Pick<React.ComponentProps<typeof StackComponent>, 'variant'>
  >().toEqualTypeOf<{
    variant?: 'compact' | 'regular';
  }>();

  void StackComponent;

  const DecoratedStack = createMyNavigator({
    variant: 'compact',
    screens: {
      Home: () => null,
    },
  }).with(({ Navigator }) => {
    expectTypeOf<
      Pick<React.ComponentProps<typeof Navigator>, 'variant'>
    >().toEqualTypeOf<{
      variant?: 'compact' | 'regular';
    }>();

    return <Navigator />;
  });

  expectTypeOf(DecoratedStack).not.toHaveProperty('with');
}

/**
 * Check inline nested navigators
 */
{
  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  );

  const Nested = createBottomTabNavigator({
    screens: {
      AlbumsStack: createBottomTabScreen({
        screen: createNativeStackNavigator({
          initialRouteName: 'Albums',
          screens: {
            Albums: createNativeStackScreen({
              screen: () => null,
            }),
            Album: createNativeStackScreen({
              screen: (_: StaticScreenProps<{ id: string }>) => null,
            }),
          },
          screenOptions: ({ navigation }) => {
            expectTypeOf(navigation.getState().type).toEqualTypeOf<'stack'>();

            return {};
          },
          screenListeners: ({ navigation }) => {
            expectTypeOf(navigation.getState().type).toEqualTypeOf<'stack'>();

            return {};
          },
          screenLayout: ({ navigation, children }) => {
            expectTypeOf(navigation.getState().type).toEqualTypeOf<'stack'>();

            return <Wrapper>{children}</Wrapper>;
          },
          layout: ({ state, children }) => {
            expectTypeOf(state.type).toEqualTypeOf<'stack'>();

            return <Wrapper>{children}</Wrapper>;
          },
        }),
      }),
    },
  });

  createStaticNavigation(Nested);

  expectTypeOf<StaticParamList<typeof Nested>>().toEqualTypeOf<{
    AlbumsStack:
      | NavigatorScreenParams<{
          Albums: undefined;
          Album: { id: string };
        }>
      | undefined;
  }>();
}

/**
 * Infer params for all supported path pattern formats and parser outputs.
 */
{
  const NumberSchema = {
    '~standard': {
      version: 1 as const,
      vendor: 'test',
      validate: (value: unknown) => ({
        value: typeof value === 'string' ? value.length : 0,
      }),
    },
  };

  const RepeatedPartsSchema = {
    '~standard': {
      version: 1 as const,
      vendor: 'test',
      validate: (value: unknown) => ({
        value:
          typeof value === 'string'
            ? value.split('/').filter(Boolean).map(Number)
            : [],
      }),
    },
  };

  const _Stack = createStackNavigator({
    screens: {
      Static: createStackScreen({
        screen: () => null,
        linking: 'files',
      }),
      Wildcard: createStackScreen({
        screen: () => null,
        linking: '*',
      }),
      Required: createStackScreen({
        screen: () => null,
        linking: 'files/:part',
      }),
      RequiredWithRegex: createStackScreen({
        screen: () => null,
        linking: 'files/:part(\\d+)',
      }),
      Optional: createStackScreen({
        screen: () => null,
        linking: 'files/:part?',
      }),
      OptionalWithRegex: createStackScreen({
        screen: () => null,
        linking: 'files/:part(\\d+)?',
      }),
      OneOrMore: createStackScreen({
        screen: () => null,
        linking: 'files/:parts+',
      }),
      OneOrMoreWithRegex: createStackScreen({
        screen: () => null,
        linking: 'files/:parts(\\d+)+',
      }),
      ZeroOrMore: createStackScreen({
        screen: () => null,
        linking: 'optional-files/:parts*',
      }),
      ZeroOrMoreWithRegex: createStackScreen({
        screen: () => null,
        linking: 'optional-files/:parts(\\d+)*',
      }),
      RequiredWithFunction: createStackScreen({
        screen: () => null,
        linking: {
          path: 'function-required/:part',
          parse: {
            part: (value) => {
              expectTypeOf(value).toEqualTypeOf<string>();

              return value.length;
            },
          },
        },
      }),
      RequiredWithRegexAndFunction: createStackScreen({
        screen: () => null,
        linking: {
          path: 'function-required-regex/:part(\\d+)',
          parse: {
            part: (value) => {
              expectTypeOf(value).toEqualTypeOf<string>();

              return value.length;
            },
          },
        },
      }),
      OptionalWithFunction: createStackScreen({
        screen: () => null,
        linking: {
          path: 'function-optional/:part?',
          parse: {
            part: (value) => {
              expectTypeOf(value).toEqualTypeOf<string>();

              return value.length;
            },
          },
        },
      }),
      OptionalWithRegexAndFunction: createStackScreen({
        screen: () => null,
        linking: {
          path: 'function-optional-regex/:part(\\d+)?',
          parse: {
            part: (value) => {
              expectTypeOf(value).toEqualTypeOf<string>();

              return value.length;
            },
          },
        },
      }),
      OneOrMoreWithFunction: createStackScreen({
        screen: () => null,
        linking: {
          path: 'function-one-or-more/:parts+',
          parse: {
            parts: (value) => {
              expectTypeOf(value).toEqualTypeOf<string>();

              return value.split('/').filter(Boolean).map(Number);
            },
          },
          stringify: {
            parts: (value) => {
              expectTypeOf(value).toEqualTypeOf<unknown>();

              return '10/20';
            },
          },
        },
      }),
      OneOrMoreWithRegexAndFunction: createStackScreen({
        screen: () => null,
        linking: {
          path: 'function-one-or-more-regex/:parts(\\d+)+',
          parse: {
            parts: (value) => {
              expectTypeOf(value).toEqualTypeOf<string>();

              return value.split('/').filter(Boolean).map(Number);
            },
          },
        },
      }),
      ZeroOrMoreWithFunction: createStackScreen({
        screen: () => null,
        linking: {
          path: 'function-zero-or-more/:parts*',
          parse: {
            parts: (value) => {
              expectTypeOf(value).toEqualTypeOf<string>();

              return value.split('/').filter(Boolean).map(Number);
            },
          },
        },
      }),
      ZeroOrMoreWithRegexAndFunction: createStackScreen({
        screen: () => null,
        linking: {
          path: 'function-zero-or-more-regex/:parts(\\d+)*',
          parse: {
            parts: (value) => {
              expectTypeOf(value).toEqualTypeOf<string>();

              return value.split('/').filter(Boolean).map(Number);
            },
          },
        },
      }),
      RequiredWithSchema: createStackScreen({
        screen: () => null,
        linking: {
          path: 'schema-required/:part',
          parse: {
            part: NumberSchema,
          },
        },
      }),
      RequiredWithRegexAndSchema: createStackScreen({
        screen: () => null,
        linking: {
          path: 'schema-required-regex/:part(\\d+)',
          parse: {
            part: NumberSchema,
          },
        },
      }),
      OptionalWithSchema: createStackScreen({
        screen: () => null,
        linking: {
          path: 'schema-optional/:part?',
          parse: {
            part: NumberSchema,
          },
        },
      }),
      OptionalWithRegexAndSchema: createStackScreen({
        screen: () => null,
        linking: {
          path: 'schema-optional-regex/:part(\\d+)?',
          parse: {
            part: NumberSchema,
          },
        },
      }),
      OneOrMoreWithSchema: createStackScreen({
        screen: () => null,
        linking: {
          path: 'schema-one-or-more/:parts+',
          parse: {
            parts: RepeatedPartsSchema,
          },
        },
      }),
      OneOrMoreWithRegexAndSchema: createStackScreen({
        screen: () => null,
        linking: {
          path: 'schema-one-or-more-regex/:parts(\\d+)+',
          parse: {
            parts: RepeatedPartsSchema,
          },
        },
      }),
      ZeroOrMoreWithSchema: createStackScreen({
        screen: () => null,
        linking: {
          path: 'schema-zero-or-more/:parts*',
          parse: {
            parts: RepeatedPartsSchema,
          },
        },
      }),
      ZeroOrMoreWithRegexAndSchema: createStackScreen({
        screen: () => null,
        linking: {
          path: 'schema-zero-or-more-regex/:parts(\\d+)*',
          parse: {
            parts: RepeatedPartsSchema,
          },
        },
      }),
      MixedParsers: createStackScreen({
        screen: () => null,
        linking: {
          path: 'mixed/:id/:parts+',
          parse: {
            id: (value) => Number(value),
            parts: (value) => value.split('/').map(Number),
          },
        },
      }),
    },
  });

  expectTypeOf<StaticParamList<typeof _Stack>>().toEqualTypeOf<{
    Static: undefined;
    Wildcard: undefined;
    Required: { part: string };
    RequiredWithRegex: { part: string };
    Optional: { part?: string } | undefined;
    OptionalWithRegex: { part?: string } | undefined;
    OneOrMore: { parts: string };
    OneOrMoreWithRegex: { parts: string };
    ZeroOrMore: { parts: string };
    ZeroOrMoreWithRegex: { parts: string };
    RequiredWithFunction: { part: number };
    RequiredWithRegexAndFunction: { part: number };
    OptionalWithFunction: { part?: number } | undefined;
    OptionalWithRegexAndFunction: { part?: number } | undefined;
    OneOrMoreWithFunction: { parts: number[] };
    OneOrMoreWithRegexAndFunction: { parts: number[] };
    ZeroOrMoreWithFunction: { parts: number[] };
    ZeroOrMoreWithRegexAndFunction: { parts: number[] };
    RequiredWithSchema: { part: number };
    RequiredWithRegexAndSchema: { part: number };
    OptionalWithSchema: { part?: number } | undefined;
    OptionalWithRegexAndSchema: { part?: number } | undefined;
    OneOrMoreWithSchema: { parts: number[] };
    OneOrMoreWithRegexAndSchema: { parts: number[] };
    ZeroOrMoreWithSchema: { parts: number[] };
    ZeroOrMoreWithRegexAndSchema: { parts: number[] };
    MixedParsers: { id: number; parts: number[] };
  }>();
}

{
  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  );

  const Nested = createBottomTabNavigator({
    screens: {
      AlbumsStack: createBottomTabScreen({
        screen: createNativeStackNavigator({
          groups: {
            Main: {
              screenLayout: ({ navigation, children }) => {
                expectTypeOf(
                  navigation.getState().type
                ).toEqualTypeOf<'stack'>();

                return <Wrapper>{children}</Wrapper>;
              },
              screens: {
                Albums: createNativeStackScreen({
                  screen: () => null,
                }),
                Album: createNativeStackScreen({
                  screen: (_: StaticScreenProps<{ id: string }>) => null,
                }),
              },
            },
          },
          screenLayout: ({ navigation, children }) => {
            expectTypeOf(navigation.getState().type).toEqualTypeOf<'stack'>();

            return <Wrapper>{children}</Wrapper>;
          },
        }),
      }),
    },
  });

  createStaticNavigation(Nested);

  expectTypeOf<StaticParamList<typeof Nested>>().toEqualTypeOf<{
    AlbumsStack: NavigatorScreenParams<{
      Albums: undefined;
      Album: { id: string };
    }>;
  }>();
}
