import { expect, jest, test } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import * as React from 'react';
import { Text, View } from 'react-native';

import { FrameSizeProvider, useFrameSize } from '../useFrameSize';

jest.useFakeTimers();

const Provider = ({ children }: { children: React.ReactNode }) => {
  return (
    <FrameSizeProvider
      initialFrame={{ width: 100, height: 200 }}
      render={({ ref, onLayout }) => (
        <View ref={ref} onLayout={onLayout} testID="container">
          {children}
        </View>
      )}
    />
  );
};

const layout = async (width: number, height: number) => {
  await fireEvent(screen.getByTestId('container'), 'layout', {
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

test('shows the initial frame size before any layout', async () => {
  await render(
    <Provider>
      <Size />
    </Provider>
  );

  expect(screen.getByText('100x200')).toBeOnTheScreen();
});

test('updates when the container layout changes', async () => {
  await render(
    <Provider>
      <Size />
    </Provider>
  );

  await layout(300, 400);

  expect(screen.getByText('300x400')).toBeOnTheScreen();

  await layout(500, 600);

  expect(screen.getByText('500x600')).toBeOnTheScreen();
});

test("doesn't re-render when the selected value stays the same", async () => {
  const onRender = jest.fn();

  const Orientation = () => {
    const isLandscape = useFrameSize((frame) => frame.width > frame.height);

    onRender();

    return <Text>{isLandscape ? 'landscape' : 'portrait'}</Text>;
  };

  await render(
    <Provider>
      <Orientation />
    </Provider>
  );

  expect(screen.getByText('portrait')).toBeOnTheScreen();

  const renders = onRender.mock.calls.length;

  await layout(150, 300);

  expect(screen.getByText('portrait')).toBeOnTheScreen();
  expect(onRender).toHaveBeenCalledTimes(renders);

  await layout(400, 300);

  expect(screen.getByText('landscape')).toBeOnTheScreen();
});

test('shows the latest size with a selector that returns a new object', async () => {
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

  await render(
    <Provider>
      <Dimensions />
    </Provider>
  );

  expect(screen.getByText('100x200')).toBeOnTheScreen();

  await layout(300, 400);

  expect(screen.getByText('300x400')).toBeOnTheScreen();
});

test('uses the latest selector when it changes between renders', async () => {
  const Columns = ({ columnWidth }: { columnWidth: number }) => {
    const columns = useFrameSize((frame) =>
      Math.floor(frame.width / columnWidth)
    );

    return <Text>{columns} columns</Text>;
  };

  const { rerender } = await render(
    <Provider>
      <Columns columnWidth={50} />
    </Provider>
  );

  expect(screen.getByText('2 columns')).toBeOnTheScreen();

  await rerender(
    <Provider>
      <Columns columnWidth={25} />
    </Provider>
  );

  expect(screen.getByText('4 columns')).toBeOnTheScreen();
});

test('shows the last size after the throttle delay when throttled', async () => {
  await render(
    <Provider>
      <Size throttle />
    </Provider>
  );

  await layout(300, 400);

  expect(screen.getByText('300x400')).toBeOnTheScreen();

  await layout(500, 600);
  await layout(700, 800);

  expect(screen.getByText('300x400')).toBeOnTheScreen();

  await act(() => jest.advanceTimersByTime(100));

  expect(screen.getByText('700x800')).toBeOnTheScreen();
});

test('throws when used outside a FrameSizeProvider', async () => {
  expect.assertions(1);

  await expect(render(<Size />)).rejects.toThrow(
    'useFrameSize must be used within a FrameSizeProvider'
  );
});

test('shows an error instead of a stale size when the selector throws', async () => {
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

  await render(
    <Provider>
      <ErrorBoundary>
        <Grid />
      </ErrorBoundary>
    </Provider>
  );

  expect(screen.getByText('1 columns')).toBeOnTheScreen();

  await layout(0, 200);

  expect(screen.getByText('Width must be greater than 0')).toBeOnTheScreen();
});
