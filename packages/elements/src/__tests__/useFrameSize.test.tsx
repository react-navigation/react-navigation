import { expect, jest, test } from '@jest/globals';
import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import * as React from 'react';
import { View } from 'react-native';

import { Text } from '../Text';
import { FrameSizeProvider, useFrameSize } from '../useFrameSize';

jest.useFakeTimers();

const Provider = ({ children }: { children: React.ReactNode }) => {
  return (
    <FrameSizeProvider
      initialFrame={{ width: 100, height: 200 }}
      render={({ ref, onLayout }) => (
        <View ref={ref} onLayout={onLayout} testID="container">
          <ThemeProvider value={DefaultTheme}>{children}</ThemeProvider>
        </View>
      )}
    />
  );
};

const layout = (width: number, height: number) => {
  fireEvent(screen.getByTestId('container'), 'layout', {
    nativeEvent: { layout: { x: 0, y: 0, width, height } },
  });
};

const Size = ({ throttle }: { throttle?: boolean }) => {
  const width = useFrameSize((frame) => frame.width, throttle);
  const height = useFrameSize((frame) => frame.height, throttle);

  return (
    <Text>
      {width}x{height}
    </Text>
  );
};

test('shows the initial frame size before any layout', () => {
  render(
    <Provider>
      <Size />
    </Provider>
  );

  expect(screen.getByText('100x200')).toBeOnTheScreen();
});

test('updates when the container layout changes', () => {
  render(
    <Provider>
      <Size />
    </Provider>
  );

  layout(300, 400);

  expect(screen.getByText('300x400')).toBeOnTheScreen();

  layout(500, 600);

  expect(screen.getByText('500x600')).toBeOnTheScreen();
});

test("doesn't re-render when the selected value stays the same", () => {
  const onRender = jest.fn();

  const Orientation = () => {
    const isLandscape = useFrameSize((frame) => frame.width > frame.height);

    onRender();

    return <Text>{isLandscape ? 'landscape' : 'portrait'}</Text>;
  };

  render(
    <Provider>
      <Orientation />
    </Provider>
  );

  expect(screen.getByText('portrait')).toBeOnTheScreen();

  const renders = onRender.mock.calls.length;

  layout(150, 300);

  expect(screen.getByText('portrait')).toBeOnTheScreen();
  expect(onRender).toHaveBeenCalledTimes(renders);

  layout(400, 300);

  expect(screen.getByText('landscape')).toBeOnTheScreen();
});

test('shows the latest size with a selector that returns a new object', () => {
  const Dimensions = () => {
    const { width, height } = useFrameSize((frame) => ({
      width: frame.width,
      height: frame.height,
    }));

    return (
      <Text>
        {width}x{height}
      </Text>
    );
  };

  render(
    <Provider>
      <Dimensions />
    </Provider>
  );

  expect(screen.getByText('100x200')).toBeOnTheScreen();

  layout(300, 400);

  expect(screen.getByText('300x400')).toBeOnTheScreen();
});

test('uses the latest selector when it changes between renders', () => {
  const Columns = ({ columnWidth }: { columnWidth: number }) => {
    const columns = useFrameSize((frame) =>
      Math.floor(frame.width / columnWidth)
    );

    return <Text>{columns} columns</Text>;
  };

  const { rerender } = render(
    <Provider>
      <Columns columnWidth={50} />
    </Provider>
  );

  expect(screen.getByText('2 columns')).toBeOnTheScreen();

  rerender(
    <Provider>
      <Columns columnWidth={25} />
    </Provider>
  );

  expect(screen.getByText('4 columns')).toBeOnTheScreen();
});

test('shows the last size after the throttle delay when throttled', () => {
  render(
    <Provider>
      <Size throttle />
    </Provider>
  );

  layout(300, 400);

  expect(screen.getByText('300x400')).toBeOnTheScreen();

  layout(500, 600);
  layout(700, 800);

  expect(screen.getByText('300x400')).toBeOnTheScreen();

  act(() => {
    jest.advanceTimersByTime(100);
  });

  expect(screen.getByText('700x800')).toBeOnTheScreen();
});

test('throws when used outside a FrameSizeProvider', () => {
  expect.assertions(1);

  expect(() => render(<Size />)).toThrow(
    'useFrameSize must be used within a FrameSizeProvider'
  );
});

test('shows an error instead of a stale size when the selector throws', () => {
  class ErrorBoundary extends React.Component<
    { children: React.ReactNode },
    { message: string | null }
  > {
    override state = { message: null };

    static getDerivedStateFromError(error: Error) {
      return { message: error.message };
    }

    override render() {
      if (this.state.message != null) {
        return <Text>{this.state.message}</Text>;
      }

      return this.props.children;
    }
  }

  const selectColumns = (frame: { width: number }) => {
    if (frame.width === 0) {
      throw new Error('Width must be greater than 0');
    }

    return Math.ceil(frame.width / 100);
  };

  const Grid = () => {
    const columns = useFrameSize(selectColumns);

    return <Text>{columns} columns</Text>;
  };

  render(
    <Provider>
      <ErrorBoundary>
        <Grid />
      </ErrorBoundary>
    </Provider>
  );

  expect(screen.getByText('1 columns')).toBeOnTheScreen();

  layout(0, 200);

  expect(screen.getByText('Width must be greater than 0')).toBeOnTheScreen();
});
