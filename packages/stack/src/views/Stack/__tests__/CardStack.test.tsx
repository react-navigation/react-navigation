import 'react-native-gesture-handler/jestSetup';

import { describe, expect, test } from '@jest/globals';
import type {
  LocaleDirection,
  ParamListBase,
  Route,
  StackNavigationState,
} from '@react-navigation/native';
import * as React from 'react';
import type { Animated } from 'react-native';

import type { StackDescriptorMap } from '../../../types';
import { CardStack } from '../CardStack';

type Props = Parameters<typeof CardStack.getDerivedStateFromProps>[0];
type State = Parameters<typeof CardStack.getDerivedStateFromProps>[1];

const layout = { width: 750, height: 1334 };

const createRoute = (name: string, key?: string): Route<string> => ({
  name,
  key: key ?? name,
});

const createNavigationState = (
  routes: Route<string>[]
): StackNavigationState<ParamListBase> => ({
  stale: false,
  type: 'stack',
  key: 'stack-1',
  index: routes.length - 1,
  routeNames: routes.map((route) => route.name),
  routes,
  retainedRouteKeys: [],
});

const createDescriptor = (route: Route<string>) => ({
  route,
  options: {
    animation: 'default' as const,
  },
  navigation: {} as any,
  render: () => <React.Fragment />,
});

const createDescriptors = (
  routes: Route<string>[],
  descriptors: StackDescriptorMap = {}
): StackDescriptorMap => {
  for (const route of routes) {
    descriptors[route.key] ??= createDescriptor(route);
  }
  return { ...descriptors };
};

const createProps = (
  routes: Route<string>[],
  options: {
    direction?: LocaleDirection;
    descriptors?: StackDescriptorMap;
    openingRouteKeys?: string[];
  } = {}
): Props => ({
  state: createNavigationState(routes),
  descriptors: createDescriptors(routes, options.descriptors),
  routes,
  direction: options.direction ?? 'ltr',
  openingRouteKeys: options.openingRouteKeys ?? [],
  closingRouteKeys: [],
  replacingRouteKeys: [],
  insets: { top: 0, right: 0, bottom: 0, left: 0 },
  isParentHeaderShown: false,
  isParentModal: false,
  onOpenRoute: () => {},
  onCloseRoute: () => {},
  getPreviousRoute: () => undefined,
  renderHeader: () => null,
  onTransitionStart: () => {},
  onTransitionEnd: () => {},
  onGestureStart: () => {},
  onGestureEnd: () => {},
  onGestureCancel: () => {},
});

const createState = (overrides: Partial<State> = {}): State => ({
  routes: [],
  scenes: [],
  gestures: {},
  layout,
  descriptors: {},
  headerHeights: {},
  nestedStateRouteKeys: [],
  ...overrides,
});

const derive = (props: Props, state: State): State => {
  const result = CardStack.getDerivedStateFromProps(props, state);

  if (result == null) {
    return state;
  }

  return { ...state, ...result };
};

const getAnimatedValue = (
  node: Animated.AnimatedInterpolation<number> | Animated.Value
): number =>
  (
    node as unknown as {
      __getValue: () => number;
    }
  ).__getValue();

describe('CardStack.getDerivedStateFromProps', () => {
  test('updates scene progress when direction changes while a screen is open', () => {
    const routeA = createRoute('A');
    const routeB = createRoute('B');
    const routeC = createRoute('C');

    const ltrState = derive(
      createProps([routeA, routeB, routeC]),
      createState()
    );

    const rtlState = derive(
      createProps([routeA, routeB, routeC], {
        direction: 'rtl',
        descriptors: ltrState.descriptors,
      }),
      ltrState
    );

    const gestureC = rtlState.gestures[routeC.key];
    if (gestureC == null) {
      throw new Error('Expected a gesture value for route C.');
    }

    // In RTL, closing the top screen moves it to the left.
    gestureC.setValue(-layout.width);

    expect(getAnimatedValue(rtlState.scenes[2]!.progress.current)).toBe(0);
    expect(getAnimatedValue(rtlState.scenes[1]!.progress.next!)).toBe(0);
  });

  test('updates scene progress when switching back to LTR while a screen is open', () => {
    const routeA = createRoute('A');
    const routeB = createRoute('B');

    const rtlState = derive(
      createProps([routeA, routeB], { direction: 'rtl' }),
      createState()
    );

    const ltrState = derive(
      createProps([routeA, routeB], {
        direction: 'ltr',
        descriptors: rtlState.descriptors,
      }),
      rtlState
    );

    const gestureB = ltrState.gestures[routeB.key];
    if (gestureB == null) {
      throw new Error('Expected a gesture value for route B.');
    }

    // In LTR, closing the top screen moves it to the right.
    gestureB.setValue(layout.width);

    expect(getAnimatedValue(ltrState.scenes[1]!.progress.current)).toBe(0);
    expect(getAnimatedValue(ltrState.scenes[0]!.progress.next!)).toBe(0);
  });

  test('preserves initial LTR and RTL push transitions', () => {
    const routeA = createRoute('A');
    const routeB = createRoute('B');

    const ltrInitialState = derive(createProps([routeA]), createState());
    const ltrPushState = derive(
      createProps([routeA, routeB], {
        openingRouteKeys: [routeB.key],
        descriptors: ltrInitialState.descriptors,
      }),
      ltrInitialState
    );

    const ltrGesture = ltrPushState.gestures[routeB.key];
    if (ltrGesture == null) {
      throw new Error('Expected a gesture value for route B.');
    }

    expect(getAnimatedValue(ltrGesture)).toBe(layout.width);
    expect(getAnimatedValue(ltrPushState.scenes[1]!.progress.current)).toBe(0);

    ltrGesture.setValue(0);

    expect(getAnimatedValue(ltrPushState.scenes[1]!.progress.current)).toBe(1);
    expect(getAnimatedValue(ltrPushState.scenes[0]!.progress.next!)).toBe(1);

    const rtlInitialState = derive(
      createProps([routeA], { direction: 'rtl' }),
      createState()
    );
    const rtlPushState = derive(
      createProps([routeA, routeB], {
        direction: 'rtl',
        openingRouteKeys: [routeB.key],
        descriptors: rtlInitialState.descriptors,
      }),
      rtlInitialState
    );

    const rtlGesture = rtlPushState.gestures[routeB.key];
    if (rtlGesture == null) {
      throw new Error('Expected a gesture value for route B.');
    }

    expect(getAnimatedValue(rtlGesture)).toBe(-layout.width);
    expect(getAnimatedValue(rtlPushState.scenes[1]!.progress.current)).toBe(0);

    rtlGesture.setValue(0);

    expect(getAnimatedValue(rtlPushState.scenes[1]!.progress.current)).toBe(1);
    expect(getAnimatedValue(rtlPushState.scenes[0]!.progress.next!)).toBe(1);
  });
});
