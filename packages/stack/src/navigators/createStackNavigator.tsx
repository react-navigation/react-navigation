import {
  type CommonNavigationAction,
  createNavigatorFactory,
  createScreenFactory,
  type EventArg,
  type NavigatorTypeBagBase,
  type ParamListBase,
  type StackActionHelpers,
  StackActions,
  type StackActionType,
  type StackNavigationState,
  StackRouter,
  type StackRouterOptions,
  useLocale,
  useNavigationBuilder,
} from '@react-navigation/native';
import * as React from 'react';

import type {
  StackNavigationEventMap,
  StackNavigationOptions,
  StackNavigatorProps,
} from '../types';
import { StackView } from '../views/Stack/StackView';

type TabPressEventArg = EventArg<
  'tabPress',
  true,
  { behavior?: { popToTop?: boolean } } | undefined
>;

function StackNavigator({
  initialRouteName,
  routeNamesChangeBehavior,
  children,
  layout,
  screenListeners,
  screenOptions,
  screenLayout,
  router,
  ...rest
}: StackNavigatorProps) {
  const { direction } = useLocale();

  const { state, descriptors, navigation, render } = useNavigationBuilder<
    StackNavigationState<ParamListBase>,
    StackRouterOptions,
    StackActionHelpers<ParamListBase>,
    StackNavigationOptions,
    StackNavigationEventMap
  >(StackRouter, {
    initialRouteName,
    routeNamesChangeBehavior,
    children,
    layout,
    screenListeners,
    screenOptions,
    screenLayout,
    router,
  });

  React.useEffect(() => {
    let handle: ReturnType<typeof requestAnimationFrame> | undefined;

    // @ts-expect-error: there may not be a tab navigator in parent
    const unsubscribe = navigation.addListener?.('tabPress', (e) => {
      const isFocused = navigation.isFocused();

      cancelAnimationFrame(handle);

      // Run the operation in the next frame so we're sure all listeners have been run
      // This is necessary to know if preventDefault() has been called
      handle = requestAnimationFrame(() => {
        const currentState = navigation.getState();
        const event = e as TabPressEventArg;

        if (
          isFocused &&
          event.data?.behavior?.popToTop !== false &&
          (currentState.index > 0 || currentState.routes[0]?.history?.length) &&
          !event.defaultPrevented
        ) {
          // When user taps on already focused tab and we're inside the tab,
          // reset the stack to replicate native behaviour
          navigation.dispatch({
            ...StackActions.popToTop(),
            target: currentState.key,
          });
        }
      });
    });

    return () => {
      cancelAnimationFrame(handle);
      unsubscribe?.();
    };
  }, [navigation]);

  return render(
    <StackView
      {...rest}
      direction={direction}
      state={state}
      descriptors={descriptors}
      navigation={navigation}
    />
  );
}

export interface StackTypeBag extends NavigatorTypeBagBase {
  State: StackNavigationState<this['ParamList']>;
  ScreenOptions: StackNavigationOptions;
  EventMap: StackNavigationEventMap;
  ActionHelpers: StackActionHelpers<this['ParamList']>;
  Action:
    | CommonNavigationAction<this['ParamList']>
    | StackActionType<this['ParamList']>;
  Navigator: typeof StackNavigator;
}

export const createStackNavigator =
  createNavigatorFactory<StackTypeBag>(StackNavigator);

export const createStackScreen = createScreenFactory<StackTypeBag>();
