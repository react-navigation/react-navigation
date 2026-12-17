import { afterEach, expect, jest, test } from '@jest/globals';
import { Text } from '@react-navigation/elements';
import {
  createNavigationContainerRef,
  NavigationContainer,
} from '@react-navigation/native';
import { act, render } from '@testing-library/react-native';
import { Platform, StyleSheet } from 'react-native';
import { enableScreens } from 'react-native-screens';

import {
  type BottomTabNavigationOptions,
  type BottomTabScreenProps,
  createBottomTabNavigator,
} from '../index';

type BottomTabParamList = {
  A: undefined;
  B: undefined;
};

enableScreens(false);

afterEach(() => {
  jest.restoreAllMocks();
});

const Test = ({ route }: BottomTabScreenProps<BottomTabParamList>) => (
  <Text>Screen {route.name}</Text>
);

const renderTabs = (screenOptions?: BottomTabNavigationOptions) => {
  const Tab = createBottomTabNavigator<BottomTabParamList>();

  const navigation = createNavigationContainerRef<BottomTabParamList>();

  const { getByText } = render(
    <NavigationContainer ref={navigation}>
      <Tab.Navigator screenOptions={screenOptions}>
        <Tab.Screen name="A" component={Test} />
        <Tab.Screen name="B" component={Test} />
      </Tab.Navigator>
    </NavigationContainer>
  );

  return {
    // The container of a screen is its closest absolutely positioned ancestor
    getContainerStyle: (name: keyof BottomTabParamList) => {
      let node = getByText(`Screen ${name}`, {
        includeHiddenElements: true,
      }).parent;

      while (node) {
        const style = StyleSheet.flatten(node.props.style);

        if (style?.position === 'absolute') {
          return style;
        }

        node = node.parent;
      }

      return undefined;
    },
    focusB: () => act(() => navigation.navigate('B')),
  };
};

test('hides unfocused screens with opacity when screens are disabled', () => {
  const { getContainerStyle, focusB } = renderTabs();

  expect(getContainerStyle('A')).toMatchObject({ opacity: 1 });
  expect(getContainerStyle('A')).not.toHaveProperty('zIndex');

  focusB();

  expect(getContainerStyle('A')).toMatchObject({ opacity: 0 });
  expect(getContainerStyle('A')).not.toHaveProperty('zIndex');

  expect(getContainerStyle('B')).toMatchObject({ opacity: 1 });
  expect(getContainerStyle('B')).not.toHaveProperty('zIndex');
});

test('orders screens with zIndex when tabs are animated', () => {
  const { getContainerStyle, focusB } = renderTabs({ animation: 'fade' });

  expect(getContainerStyle('A')).toMatchObject({ zIndex: 0 });
  expect(getContainerStyle('A')).not.toHaveProperty('opacity');

  focusB();

  expect(getContainerStyle('A')).toMatchObject({ zIndex: -1 });
  expect(getContainerStyle('A')).not.toHaveProperty('opacity');

  expect(getContainerStyle('B')).toMatchObject({ zIndex: 0 });
  expect(getContainerStyle('B')).not.toHaveProperty('opacity');
});

test('orders screens with zIndex on web', () => {
  jest.replaceProperty(Platform, 'OS', 'web');

  const { getContainerStyle, focusB } = renderTabs();

  focusB();

  expect(getContainerStyle('A')).toMatchObject({ zIndex: -1 });
  expect(getContainerStyle('A')).not.toHaveProperty('opacity');

  expect(getContainerStyle('B')).toMatchObject({ zIndex: 0 });
  expect(getContainerStyle('B')).not.toHaveProperty('opacity');
});
