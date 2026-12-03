import {
  getHeaderTitle,
  HeaderBackContext,
  HeaderHeightContext,
  HeaderShownContext,
} from '@react-navigation/elements';
import {
  type Route,
  useLinkBuilder,
  useLocale,
  useTheme,
} from '@react-navigation/native';
import * as React from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import type { Layout, Scene } from '../../types';
import { ModalPresentationContext } from '../../utils/ModalPresentationContext';
import { PreventFocusRestoreContext } from '../../utils/PreventFocusRestoreContext';
import { useKeyboardManager } from '../../utils/useKeyboardManager';
import type {
  HeaderHeight,
  Props as HeaderContainerProps,
} from '../Header/HeaderContainer';
import { Card } from './Card';

type Props = {
  interpolationIndex: number;
  index: number;
  active: boolean;
  focused: boolean;
  opening: boolean;
  closing: boolean;
  closingAnimated: Animated.Value;
  nextClosingAnimated: Animated.Value | undefined;
  modal: boolean;
  layout: Layout;
  gesture: Animated.Value;
  preloaded: boolean;
  scene: Scene;
  safeAreaInsetTop: number;
  safeAreaInsetRight: number;
  safeAreaInsetBottom: number;
  safeAreaInsetLeft: number;
  getPreviousScene: (props: { route: Route<string> }) => Scene | undefined;
  getFocusedRoute: () => Route<string>;
  renderHeader: (props: HeaderContainerProps) => React.ReactNode;
  onOpenRoute: (props: { route: Route<string> }) => void;
  onCloseRoute: (props: { route: Route<string> }) => void;
  onTransitionStart: (
    props: { route: Route<string> },
    closing: boolean
  ) => void;
  onTransitionEnd: (props: { route: Route<string> }, closing: boolean) => void;
  onGestureStart: (props: { route: Route<string> }) => void;
  onGestureEnd: (props: { route: Route<string> }) => void;
  onGestureCancel: (props: { route: Route<string> }) => void;
  headerHeight: HeaderHeight | undefined;
  onHeaderHeightChange: (props: {
    route: Route<string>;
    height: number;
  }) => void;
  isParentHeaderShown: boolean;
  children: React.ReactNode;
};

function CardContainerInner({
  interpolationIndex,
  index,
  active,
  opening,
  closing,
  closingAnimated,
  nextClosingAnimated,
  gesture,
  focused,
  modal,
  getPreviousScene,
  getFocusedRoute,
  headerHeight,
  onHeaderHeightChange,
  isParentHeaderShown,
  layout,
  onCloseRoute,
  onOpenRoute,
  onGestureCancel,
  onGestureEnd,
  onGestureStart,
  onTransitionEnd,
  onTransitionStart,
  preloaded,
  renderHeader,
  safeAreaInsetBottom,
  safeAreaInsetLeft,
  safeAreaInsetRight,
  safeAreaInsetTop,
  scene,
  children,
}: Props) {
  const { direction } = useLocale();

  const parentHeaderHeight = React.use(HeaderHeightContext);

  const { options } = scene.descriptor;
  const enabled = options.keyboardHandlingEnabled !== false;
  const contentRef = React.useRef<React.ComponentRef<typeof View>>(null);

  const {
    onPageChangeStart,
    onPageChangeCancel,
    onPageChangeConfirm,
    preventFocusRestore,
  } = useKeyboardManager({
    active,
    enabled,
    focused,
    contentRef,
  });

  const preventParentFocusRestore = React.use(PreventFocusRestoreContext);

  const preventFocusRestoreWithParent = React.useCallback(() => {
    preventFocusRestore();
    preventParentFocusRestore?.();
  }, [preventFocusRestore, preventParentFocusRestore]);

  const handleOpen = () => {
    const { route } = scene.descriptor;

    onTransitionEnd({ route }, false);
    onOpenRoute({ route });
  };

  const handleClose = () => {
    const { route } = scene.descriptor;

    onTransitionEnd({ route }, true);
    onCloseRoute({ route });
  };

  const handleGestureBegin = () => {
    const { route } = scene.descriptor;

    onPageChangeStart();
    onGestureStart({ route });
  };

  const handleGestureCanceled = () => {
    const { route } = scene.descriptor;

    onPageChangeCancel();
    onGestureCancel({ route });
  };

  const handleGestureEnd = () => {
    const { route } = scene.descriptor;

    onGestureEnd({ route });
  };

  const handleTransition = ({
    closing,
    gesture,
  }: {
    closing: boolean;
    gesture: boolean;
  }) => {
    const { route } = scene.descriptor;

    onPageChangeConfirm?.({ gesture, active, closing });

    onTransitionStart?.({ route }, closing);
  };

  const insets = {
    top: safeAreaInsetTop,
    right: safeAreaInsetRight,
    bottom: safeAreaInsetBottom,
    left: safeAreaInsetLeft,
  };

  const { colors } = useTheme();

  const {
    presentation,
    animation,
    cardOverlay,
    cardOverlayEnabled,
    cardShadowEnabled,
    cardStyle,
    cardStyleInterpolator,
    gestureDirection,
    gestureEnabled,
    gestureResponseDistance,
    gestureVelocityImpact,
    headerMode,
    headerShown,
    transitionSpec,
  } = scene.descriptor.options;

  const { buildHref } = useLinkBuilder();
  const previousScene = getPreviousScene({ route: scene.descriptor.route });

  let backTitle: string | undefined;
  let href: string | undefined;

  if (previousScene) {
    const { options, route } = previousScene.descriptor;

    backTitle = getHeaderTitle(options, route.name);
    href = buildHref(route.name, route.params);
  }

  const canGoBack = previousScene != null;
  const headerBack = React.useMemo(() => {
    if (canGoBack) {
      return {
        href,
        title: backTitle,
      };
    }

    return undefined;
  }, [canGoBack, backTitle, href]);

  const animated = animation !== 'none';

  const { current, next } = React.useMemo(
    () => ({
      current: { progress: scene.progress.current, closing: closingAnimated },
      next:
        scene.progress.next && nextClosingAnimated
          ? { progress: scene.progress.next, closing: nextClosingAnimated }
          : undefined,
    }),
    [closingAnimated, nextClosingAnimated, scene.progress]
  );

  return (
    <Card
      animated={animated}
      interpolationIndex={interpolationIndex}
      gestureDirection={gestureDirection}
      layout={layout}
      insets={insets}
      direction={direction}
      gesture={gesture}
      current={current}
      next={next}
      opening={opening}
      closing={closing}
      onOpen={handleOpen}
      onClose={handleClose}
      overlay={cardOverlay}
      overlayEnabled={cardOverlayEnabled}
      shadowEnabled={cardShadowEnabled}
      onTransition={handleTransition}
      onGestureBegin={handleGestureBegin}
      onGestureCanceled={handleGestureCanceled}
      onGestureEnd={handleGestureEnd}
      gestureEnabled={index === 0 ? false : gestureEnabled}
      gestureResponseDistance={gestureResponseDistance}
      gestureVelocityImpact={gestureVelocityImpact}
      transitionSpec={transitionSpec}
      styleInterpolator={cardStyleInterpolator}
      pageOverflowEnabled={
        // Avoid unfocused larger pages increasing scroll area
        // e.g. when a smaller screen is pushed over a larger one on web
        active &&
        // Float header disables full-page scrolling in browsers
        // So we don't need to keep overflow enabled
        headerMode !== 'float' &&
        // Avoid modals scrolling the whole page
        // Modal content should be scrollable within the modal
        presentation !== 'modal'
      }
      preloaded={preloaded}
      contentStyle={[
        {
          backgroundColor:
            presentation === 'transparentModal'
              ? 'transparent'
              : colors.background,
        },
        cardStyle,
      ]}
    >
      <View ref={contentRef} style={styles.container}>
        <PreventFocusRestoreContext.Provider
          value={preventFocusRestoreWithParent}
        >
          <ModalPresentationContext.Provider value={modal}>
            {headerMode !== 'float'
              ? renderHeader({
                  mode: 'screen',
                  scenes: [previousScene, scene],
                  getPreviousScene,
                  getFocusedRoute,
                  contentHeight: headerHeight,
                  onContentHeightChange: onHeaderHeightChange,
                  style: styles.header,
                })
              : null}
            <View style={styles.scene}>
              <HeaderBackContext.Provider value={headerBack}>
                <HeaderShownContext.Provider
                  value={isParentHeaderShown || headerShown !== false}
                >
                  <HeaderHeightContext.Provider
                    value={
                      headerShown !== false
                        ? (headerHeight?.value ?? 0)
                        : (parentHeaderHeight ?? 0)
                    }
                  >
                    {children}
                  </HeaderHeightContext.Provider>
                </HeaderShownContext.Provider>
              </HeaderBackContext.Provider>
            </View>
          </ModalPresentationContext.Provider>
        </PreventFocusRestoreContext.Provider>
      </View>
    </Card>
  );
}

export const CardContainer = React.memo(CardContainerInner);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    zIndex: 1,
  },
  scene: {
    flex: 1,
  },
});
