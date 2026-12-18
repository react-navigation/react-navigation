import { describe, expect, jest, test } from '@jest/globals';
import { act, render, screen, userEvent } from '@testing-library/react-native';
import * as React from 'react';
import { View } from 'react-native';
import ViewPager from 'react-native-pager-view';

import { SceneMap, TabView } from '../index';

jest.useFakeTimers();

jest.mock('react-native-pager-view', () => {
  const React = require('react');
  const { View } = require('react-native');

  return class MockViewPager extends React.Component {
    // eslint-disable-next-line @eslint-react/no-unused-class-component-members
    setPage(index: number) {
      this.selectPage(index);
    }
    // eslint-disable-next-line @eslint-react/no-unused-class-component-members
    setPageWithoutAnimation(index: number) {
      this.selectPage(index);
    }
    selectPage(index: number) {
      // Native pager reports the selected page asynchronously
      setTimeout(() => {
        this.props.onPageSelected?.({ nativeEvent: { position: index } });
      });
    }
    render() {
      return <View>{this.props.children}</View>;
    }
  };
});

const FirstRoute = () => (
  <View style={{ flex: 1, backgroundColor: '#ff4081' }} testID={'route1'} />
);

const SecondRoute = () => (
  <View style={{ flex: 1, backgroundColor: '#673ab7' }} testID={'route2'} />
);

const renderScene = SceneMap({
  first: FirstRoute,
  second: SecondRoute,
});

const Test = ({
  onTabSelect,
}: {
  onTabSelect?: ((props: { index: number }) => void) | undefined;
}) => {
  const [index, setIndex] = React.useState(0);
  const [routes] = React.useState([
    { key: 'first', title: 'First' },
    { key: 'second', title: 'Second' },
  ]);

  return (
    <TabView
      navigationState={{ index, routes }}
      renderScene={renderScene}
      onIndexChange={setIndex}
      onTabSelect={onTabSelect}
    />
  );
};

describe('iOS implementation', () => {
  test('renders using the scene for the initial index', async () => {
    await render(<Test />);

    await act(() => jest.runAllTimers());

    expect(screen.getByTestId('route1')).toBeTruthy();
    expect(screen.queryByTestId('route2')).toBeNull();
  });

  test('switches tabs on tab press in the tab bar', async () => {
    const user = userEvent.setup();

    await render(<Test />);

    await act(() => jest.runAllTimers());

    expect(screen.getByTestId('route1')).toBeTruthy();

    await user.press(screen.getByLabelText('Second'));

    await act(() => jest.runAllTimers());

    expect(screen.getByTestId('route2')).toBeTruthy();
  });

  test('calls onTabSelect when tab is selected', async () => {
    const user = userEvent.setup();
    const onTabSelect = jest.fn();

    await render(<Test onTabSelect={onTabSelect} />);

    await act(() => jest.runAllTimers());

    expect(onTabSelect).not.toHaveBeenCalled();

    await user.press(screen.getByLabelText('Second'));

    await act(() => jest.runAllTimers());

    expect(onTabSelect).toHaveBeenCalledTimes(1);
    expect(onTabSelect).toHaveBeenCalledWith({ index: 1 });
  });

  test('calls setPage once on tab press in the tab bar', async () => {
    const user = userEvent.setup();
    const setPage = jest.spyOn(ViewPager.prototype, 'setPage');

    await render(<Test />);

    await act(() => jest.runAllTimers());

    await user.press(screen.getByLabelText('Second'));

    await act(() => jest.runAllTimers());

    expect(setPage).toHaveBeenCalledTimes(1);
    expect(setPage).toHaveBeenCalledWith(1);

    setPage.mockRestore();
  });
});
