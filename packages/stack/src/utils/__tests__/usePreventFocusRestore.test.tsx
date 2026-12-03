import 'react-native-gesture-handler/jestSetup';

import { expect, jest, test } from '@jest/globals';
import { NavigationContainer } from '@react-navigation/native';
import { act, render, renderHook } from '@testing-library/react-native';

import { createStackNavigator } from '../../index';
import { usePreventFocusRestore } from '../usePreventFocusRestore';

const mockPreventFocusRestores: jest.Mock[] = [];

jest.mock('../useKeyboardManager', () => {
  const { useState } = jest.requireActual<typeof import('react')>('react');

  return {
    useKeyboardManager: () => {
      const [preventFocusRestore] = useState(() => {
        const mock = jest.fn();

        mockPreventFocusRestores.push(mock);

        return mock;
      });

      return {
        onPageChangeStart: () => {},
        onPageChangeConfirm: () => {},
        onPageChangeCancel: () => {},
        preventFocusRestore,
      };
    },
  };
});

jest.useFakeTimers();

test('prevents focus restore in the current and parent stack screens', async () => {
  let preventFocusRestore: (() => void) | undefined;

  const FormScreen = () => {
    preventFocusRestore = usePreventFocusRestore();

    return null;
  };

  const NestedStack = createStackNavigator();

  const Nested = () => (
    <NestedStack.Navigator>
      <NestedStack.Screen name="Form" component={FormScreen} />
    </NestedStack.Navigator>
  );

  const Stack = createStackNavigator();

  await render(
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Nested" component={Nested} />
      </Stack.Navigator>
    </NavigationContainer>
  );

  expect(mockPreventFocusRestores).toHaveLength(2);

  await act(() => preventFocusRestore?.());

  mockPreventFocusRestores.forEach((mock) => {
    expect(mock).toHaveBeenCalledTimes(1);
  });
});

test('returns a no-op outside of a stack screen', async () => {
  const { result } = await renderHook(() => usePreventFocusRestore());

  expect(() => result.current()).not.toThrow();
});
