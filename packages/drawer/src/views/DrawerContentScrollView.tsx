import { UNSTABLE_LayoutRegionView, useLocale } from '@react-navigation/native';
import * as React from 'react';
import {
  Platform,
  ScrollView,
  type ScrollViewProps,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DrawerPositionContext } from '../utils/DrawerPositionContext';

type Props = ScrollViewProps & {
  children: React.ReactNode;
  ref?: React.Ref<React.ComponentRef<typeof ScrollView>> | undefined;
};

const SPACING = 12;

export function DrawerContentScrollView({
  contentInsetAdjustmentBehavior = 'automatic',
  contentInset,
  contentContainerStyle,
  style,
  children,
  ref,
  ...rest
}: Props) {
  const drawerPosition = React.use(DrawerPositionContext);
  const insets = useSafeAreaInsets();
  const { direction } = useLocale();

  const isRight =
    direction === 'rtl'
      ? drawerPosition === 'left'
      : drawerPosition === 'right';

  const isInsetAutomatic =
    Platform.OS === 'ios' && contentInsetAdjustmentBehavior !== 'never';

  const { paddingTop = SPACING, paddingBottom = SPACING } =
    StyleSheet.flatten(contentContainerStyle) ?? {};

  const isBottomInset = isInsetAutomatic && typeof paddingBottom === 'number';

  return (
    <ScrollView
      {...rest}
      ref={ref}
      contentInsetAdjustmentBehavior={contentInsetAdjustmentBehavior}
      contentInset={
        isBottomInset
          ? {
              ...contentInset,
              bottom: (contentInset?.bottom ?? 0) + paddingBottom,
            }
          : contentInset
      }
      contentContainerStyle={[
        {
          paddingTop:
            SPACING + Platform.select({ ios: 0, default: insets.top }),
          paddingBottom:
            SPACING + Platform.select({ ios: 0, default: insets.bottom }),
          paddingStart:
            SPACING +
            (!isRight ? Platform.select({ ios: 0, default: insets.left }) : 0),
          paddingEnd:
            SPACING +
            (isRight ? Platform.select({ ios: 0, default: insets.right }) : 0),
        },
        contentContainerStyle,
        // FIXME: Since React Native 0.89, on iOS, the vertical padding of the content
        // counts toward the inset when the window's safe area alone makes it up,
        // but still adds to it under a navigation bar or a tab bar.
        // So the top spacing is a margin on a view in the content, and the bottom
        // spacing is a content inset, which UIKit adds on top of the automatic inset,
        // and React Native leaves out when it adjusts the padding for the inset.
        isInsetAutomatic && { paddingTop: 0 },
        isBottomInset && { paddingBottom: 0 },
      ]}
      style={[styles.container, style]}
    >
      {isInsetAutomatic && (
        <UNSTABLE_LayoutRegionView
          region="safeArea"
          cornerAdaptation="vertical"
          edges={{ top: 'additive' }}
          style={{ marginTop: paddingTop ?? undefined }}
        />
      )}
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
