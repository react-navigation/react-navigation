import * as React from 'react';
import {
  Dimensions,
  I18nManager,
  Keyboard,
  type LayoutChangeEvent,
  Platform,
  StatusBar,
  StyleSheet,
  View,
  type ViewProps,
} from 'react-native';
import Animated, {
  cancelAnimation,
  interpolate,
  ReduceMotion,
  useAnimatedProps,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withDelay,
  withSpring,
} from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';
import useLatestCallback from 'use-latest-callback';

import type { DrawerProps } from '../types';
import { DrawerGestureContext } from '../utils/DrawerGestureContext';
import { DrawerProgressContext } from '../utils/DrawerProgressContext';
import { getDrawerWidthNative } from '../utils/getDrawerWidth';
import {
  GestureDetector,
  GestureHandlerRootView,
  type PanGestureConfig,
  usePanGesture,
} from './GestureHandler';
import { Overlay } from './Overlay';

const SWIPE_EDGE_WIDTH = 32;
const SWIPE_MIN_OFFSET = 5;
const SWIPE_MIN_DISTANCE = 60;
const SWIPE_MIN_VELOCITY = 500;
const PEEK_DELAY = 160;
const PEEK_EDGE_WIDTH = 20;
const PEEK_DISTANCE = 20;
const PROGRESS_EPSILON = 0.05;

const SPRING_CONFIG = {
  stiffness: 500,
  damping: 40,
  mass: 1,
  overshootClamping: true,
  reduceMotion: ReduceMotion.Never,
};

const minmax = (value: number, start: number, end: number) => {
  'worklet';

  return Math.min(Math.max(value, start), end);
};

export function Drawer({
  direction = I18nManager.getConstants().isRTL ? 'rtl' : 'ltr',
  drawerPosition = direction === 'rtl' ? 'right' : 'left',
  drawerStyle,
  drawerType = 'front',
  configureGestureHandler,
  hideStatusBarOnOpen = false,
  keyboardDismissMode = 'on-drag',
  onClose,
  onOpen,
  onGestureStart,
  onGestureCancel,
  onGestureEnd,
  onTransitionStart,
  onTransitionEnd,
  open,
  overlayStyle,
  overlayAccessibilityLabel,
  statusBarAnimation = 'slide',
  swipeEnabled = Platform.OS !== 'windows',
  swipeEdgeWidth = SWIPE_EDGE_WIDTH,
  swipeMinDistance = SWIPE_MIN_DISTANCE,
  swipeMinVelocity = SWIPE_MIN_VELOCITY,
  renderDrawerContent,
  children,
  style,
}: DrawerProps) {
  const { width: customWidth, maxWidth: customMaxWidth } =
    StyleSheet.flatten(drawerStyle) || {};

  const isOpen = drawerType === 'permanent' ? true : open;
  const isRight = drawerPosition === 'right';

  const getDrawerTranslationX = React.useCallback(
    (open: boolean, containerWidth: number) => {
      'worklet';

      const drawerWidth = getDrawerWidthNative({
        containerWidth,
        customWidth,
        customMaxWidth,
      });

      if (drawerPosition === 'left') {
        return open ? 0 : -drawerWidth;
      }

      return open ? 0 : drawerWidth;
    },
    [customMaxWidth, customWidth, drawerPosition]
  );

  const hideStatusBar = React.useCallback(
    (hide: boolean) => {
      if (hideStatusBarOnOpen) {
        StatusBar.setHidden(hide, statusBarAnimation);
      }
    },
    [hideStatusBarOnOpen, statusBarAnimation]
  );

  React.useLayoutEffect(() => {
    hideStatusBar(isOpen);

    return () => hideStatusBar(false);
  }, [isOpen, hideStatusBarOnOpen, statusBarAnimation, hideStatusBar]);

  const hideKeyboard = useLatestCallback(() => {
    if (keyboardDismissMode === 'on-drag') {
      Keyboard.dismiss();
    }
  });

  const onGestureBegin = useLatestCallback(() => {
    onGestureStart?.();
    hideKeyboard();
    hideStatusBar(true);
  });

  const onGestureFinish = useLatestCallback(() => {
    onGestureEnd?.();
  });

  const onGestureAbort = useLatestCallback(() => {
    onGestureCancel?.();
  });

  const hitSlop = React.useMemo(
    () =>
      isRight
        ? // Extend hitSlop to the side of the screen when drawer is closed
          // This lets the user drag the drawer from the side of the screen
          { right: 0, width: isOpen ? undefined : swipeEdgeWidth }
        : { left: 0, width: isOpen ? undefined : swipeEdgeWidth },
    [isRight, isOpen, swipeEdgeWidth]
  );

  const [initialWidth] = React.useState(() => Dimensions.get('window').width);

  const layoutWidth = useSharedValue(initialWidth);
  const translationX = useSharedValue(
    getDrawerTranslationX(open, initialWidth)
  );

  const contentRef = React.useRef<React.ComponentRef<typeof View>>(null);

  const updateLayout = useLatestCallback((width: number) => {
    layoutWidth.set(width);
    translationX.set(getDrawerTranslationX(open, width));
  });

  React.useLayoutEffect(() => {
    const measureLayout = () => {
      contentRef.current?.measure((_x, _y, width) => {
        updateLayout(width);
      });
    };

    measureLayout();

    // FIXME: the layout is off after screen rotation
    // Measure the layout again on screen rotation
    let handle: number | undefined;

    const subscription = Dimensions.addEventListener('change', () => {
      // The measurement is not accurate without the delay
      handle = requestAnimationFrame(() => {
        measureLayout();
      });
    });

    return () => {
      if (handle != null) {
        cancelAnimationFrame(handle);
      }

      subscription.remove();
    };

    // only measure on initial render
    // subsequent updates will be handled by onLayout
    // eslint-disable-next-line @eslint-react/exhaustive-deps
  }, []);

  const onLayout = React.useCallback(
    (event: LayoutChangeEvent) => {
      updateLayout(event.nativeEvent.layout.width);
    },
    [updateLayout]
  );

  const touchStartX = useSharedValue(0);
  const touchX = useSharedValue(0);
  const isGestureActive = useSharedValue(false);
  const isPeeking = useSharedValue(false);

  const onOpenLatest = useLatestCallback(onOpen);
  const onCloseLatest = useLatestCallback(onClose);

  const onAnimationStart = useLatestCallback((open: boolean) => {
    if (drawerType !== 'permanent') {
      hideKeyboard();
    }

    onTransitionStart?.(!open);
  });

  const onAnimationEnd = useLatestCallback(
    (open: boolean, finished?: boolean) => {
      if (!finished) {
        return;
      }

      onTransitionEnd?.(!open);
    }
  );

  const animatingTo = useSharedValue<'open' | 'close' | null>(null);

  const toggleDrawer = React.useCallback(
    (open: boolean, velocity?: number) => {
      'worklet';

      touchStartX.set(0);
      touchX.set(0);
      isPeeking.set(false);

      const containerWidth = layoutWidth.get();
      const toValue = getDrawerTranslationX(open, containerWidth);

      if (translationX.get() === toValue) {
        return;
      }

      if (animatingTo.get() === (open ? 'open' : 'close')) {
        return;
      }

      if (velocity === undefined) {
        scheduleOnRN(onAnimationStart, open);
      }

      // Ignore velocity that opposes the spring direction.
      // Otherwise overshootClamping makes the spring snap instantly.
      const isSameDirection =
        velocity !== undefined &&
        ((toValue > translationX.get() && velocity > 0) ||
          (toValue < translationX.get() && velocity < 0));

      const effectiveVelocity = isSameDirection ? velocity : 0;

      animatingTo.set(open ? 'open' : 'close');
      translationX.set(
        withSpring(
          toValue,
          {
            velocity: effectiveVelocity,
            stiffness: 500,
            damping: 40,
            mass: 1,
            overshootClamping: true,
            reduceMotion: ReduceMotion.Never,
          },
          (finished) => {
            animatingTo.set(null);
            scheduleOnRN(onAnimationEnd, open, finished);
          }
        )
      );

      if (open) {
        scheduleOnRN(onOpenLatest);
      } else {
        scheduleOnRN(onCloseLatest);
      }
    },
    [
      touchStartX,
      touchX,
      isPeeking,
      layoutWidth,
      getDrawerTranslationX,
      translationX,
      animatingTo,
      onAnimationStart,
      onAnimationEnd,
      onOpenLatest,
      onCloseLatest,
    ]
  );

  React.useLayoutEffect(() => {
    scheduleOnUI(() => {
      'worklet';

      // Don't snap while the drawer is opening or being swiped
      if (animatingTo.get() === 'open' || isGestureActive.get()) {
        return;
      }

      // If the drawer width or position changes while it wasn't fully open,
      // Snap it to the new closed position
      if (translationX.get() !== 0) {
        translationX.set(getDrawerTranslationX(false, layoutWidth.get()));
      }
    });
  }, [
    animatingTo,
    getDrawerTranslationX,
    isGestureActive,
    layoutWidth,
    onAnimationEnd,
    translationX,
  ]);

  React.useLayoutEffect(() => {
    // Queue on UI thread so it runs after layout updates
    scheduleOnUI(toggleDrawer, open);
  }, [open, toggleDrawer]);

  const panGestureConfig = React.useMemo(() => {
    const config: PanGestureConfig = {
      onBegin: (event) => {
        'worklet';

        touchStartX.set(event.x);

        if (open) {
          return;
        }

        const distanceFromEdge =
          drawerPosition === 'left' ? event.x : layoutWidth.get() - event.x;

        if (distanceFromEdge > PEEK_EDGE_WIDTH) {
          return;
        }

        const closedTranslation = getDrawerTranslationX(
          false,
          layoutWidth.get()
        );

        // Don't start the peek if the drawer isn't fully closed
        if (translationX.get() !== closedTranslation) {
          return;
        }

        const peekDistance = Math.min(
          PEEK_DISTANCE,
          Math.abs(closedTranslation)
        );

        if (peekDistance <= 0) {
          return;
        }

        const peekTranslation =
          closedTranslation +
          peekDistance * (drawerPosition === 'left' ? 1 : -1);

        isPeeking.set(true);
        translationX.set(
          withDelay(PEEK_DELAY, withSpring(peekTranslation, SPRING_CONFIG))
        );
      },
      onActivate: (event) => {
        'worklet';

        const wasPeeking = isPeeking.get();

        if (wasPeeking) {
          // If a peek is pending or the drawer is peeking,
          // cancel the peek animation
          cancelAnimation(translationX);
        }

        const currentTranslation = translationX.get();
        const closedTranslation = getDrawerTranslationX(
          false,
          layoutWidth.get()
        );

        // Start the gesture from the pan's initial translation
        // We avoid this if the drawer has already moved for the peek,
        // otherwise there can be a jump to the pan's initial translation
        if (!wasPeeking || currentTranslation === closedTranslation) {
          translationX.set(currentTranslation + event.translationX);
        }

        isPeeking.set(false);
        isGestureActive.set(true);

        scheduleOnRN(onGestureBegin);
      },
      onUpdate: (event) => {
        'worklet';

        isGestureActive.set(true);
        touchX.set(event.x);
        translationX.set(translationX.get() + event.changeX);
      },
      onDeactivate: (event) => {
        'worklet';

        isGestureActive.set(false);

        const velocityX = event.velocityX;

        /**
         * Reanimated flushes queued animation frame callbacks synchronously at
         * the end of a gesture event. On Android, the gesture event timestamp can
         * be newer than the timestamp of the next native animation frame.
         *
         * Starting the spring directly in `onDeactivate`, or in the first
         * `requestAnimationFrame` callback, initializes it with the gesture event
         * timestamp. The next native frame can then produce a negative time delta.
         * With `overshootClamping` enabled, that invalid spring step can cross the
         * target and finish immediately, which makes the drawer snap after release.
         *
         * The first callback below is consumed by Reanimated's synchronous gesture
         * event flush. The second callback stays queued until a native animation
         * frame, so the spring starts with a timestamp from the native frame clock.
         *
         * Reanimated 4.4 clamps negative spring time deltas to zero. Keep this
         * workaround while older Reanimated versions remain supported.
         * https://github.com/software-mansion/react-native-reanimated/pull/9463
         */
        if (event.canceled) {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              toggleDrawer(open, velocityX);
            });
          });

          scheduleOnRN(onGestureAbort);

          return;
        }

        const nextOpen =
          (Math.abs(event.translationX) > SWIPE_MIN_OFFSET &&
            Math.abs(event.velocityX) > swipeMinVelocity) ||
          Math.abs(event.translationX) > swipeMinDistance
            ? drawerPosition === 'left'
              ? // If swiped to right, open the drawer, otherwise close it
                (event.velocityX === 0 ? event.translationX : event.velocityX) >
                0
              : // If swiped to left, open the drawer, otherwise close it
                (event.velocityX === 0 ? event.translationX : event.velocityX) <
                0
            : open;

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            toggleDrawer(nextOpen, velocityX);
          });
        });

        scheduleOnRN(onGestureFinish);
      },
      onFinalize: () => {
        'worklet';

        if (isPeeking.get()) {
          isPeeking.set(false);

          translationX.set(
            withSpring(
              getDrawerTranslationX(false, layoutWidth.get()),
              SPRING_CONFIG
            )
          );
        }
      },
      activeOffsetX: [-SWIPE_MIN_OFFSET, SWIPE_MIN_OFFSET],
      failOffsetY: [-SWIPE_MIN_OFFSET, SWIPE_MIN_OFFSET],
      hitSlop,
      enableTrackpadTwoFingerGesture: true,
      enabled: drawerType !== 'permanent' && swipeEnabled,
    };

    return configureGestureHandler?.(config) ?? config;
  }, [
    configureGestureHandler,
    drawerPosition,
    drawerType,
    getDrawerTranslationX,
    hitSlop,
    isGestureActive,
    isPeeking,
    layoutWidth,
    onGestureBegin,
    onGestureAbort,
    onGestureFinish,
    open,
    swipeEnabled,
    swipeMinDistance,
    swipeMinVelocity,
    toggleDrawer,
    touchStartX,
    touchX,
    translationX,
  ]);

  const pan = usePanGesture(panGestureConfig);

  const translateX = useDerivedValue(() => {
    const drawerWidth = getDrawerWidthNative({
      containerWidth: layoutWidth.get(),
      customWidth,
      customMaxWidth,
    });

    // Comment stolen from react-native-gesture-handler/DrawerLayout
    //
    // While closing the drawer when user starts gesture outside of its area (in greyed
    // out part of the window), we want the drawer to follow only once finger reaches the
    // edge of the drawer.
    // E.g. on the diagram below drawer is illustrate by X signs and the greyed out area by
    // dots. The touch gesture starts at '*' and moves left, touch path is indicated by
    // an arrow pointing left
    // 1) +---------------+ 2) +---------------+ 3) +---------------+ 4) +---------------+
    //    |XXXXXXXX|......|    |XXXXXXXX|......|    |XXXXXXXX|......|    |XXXXX|.........|
    //    |XXXXXXXX|......|    |XXXXXXXX|......|    |XXXXXXXX|......|    |XXXXX|.........|
    //    |XXXXXXXX|......|    |XXXXXXXX|......|    |XXXXXXXX|......|    |XXXXX|.........|
    //    |XXXXXXXX|......|    |XXXXXXXX|.<-*..|    |XXXXXXXX|<--*..|    |XXXXX|<-----*..|
    //    |XXXXXXXX|......|    |XXXXXXXX|......|    |XXXXXXXX|......|    |XXXXX|.........|
    //    |XXXXXXXX|......|    |XXXXXXXX|......|    |XXXXXXXX|......|    |XXXXX|.........|
    //    |XXXXXXXX|......|    |XXXXXXXX|......|    |XXXXXXXX|......|    |XXXXX|.........|
    //    +---------------+    +---------------+    +---------------+    +---------------+
    //
    // For the above to work properly we define animated value that will keep start position
    // of the gesture. Then we use that value to calculate how much we need to subtract from
    // the translationX. If the gesture started on the greyed out area we take the distance from the
    // edge of the drawer to the start position. Otherwise we don't subtract at all and the
    // drawer be pulled back as soon as you start the pan.
    //
    // This is used only when drawerType is "front"
    const touchDistance =
      drawerType === 'front' && isGestureActive.get()
        ? minmax(
            drawerPosition === 'left'
              ? touchStartX.get() - drawerWidth
              : layoutWidth.get() - drawerWidth - touchStartX.get(),
            0,
            layoutWidth.get()
          )
        : 0;

    const translateX =
      drawerPosition === 'left'
        ? minmax(translationX.get() + touchDistance, -drawerWidth, 0)
        : minmax(translationX.get() - touchDistance, 0, drawerWidth);

    return translateX;
  });

  const drawerAnimatedStyle = useAnimatedStyle(() => {
    const drawerWidth = getDrawerWidthNative({
      containerWidth: layoutWidth.get(),
      customWidth,
      customMaxWidth,
    });

    const distanceFromEdge = layoutWidth.get() - drawerWidth;

    return {
      width: drawerWidth,
      // FIXME: Reanimated skips committing to the shadow tree if no layout props are animated
      // This results in pressables not getting their correct position and can't be pressed
      // So we animate the zIndex to force the commit
      // For 'back' type: always keep drawer behind content (-1 when open, 0 when closed/animating)
      // For other types: 0 when open, 1 when closed/animating
      zIndex:
        drawerType === 'back'
          ? translateX.get() === 0
            ? -1
            : 0
          : translateX.get() === 0
            ? 0
            : 1,
      transform:
        drawerType === 'permanent'
          ? // Reanimated needs the property to be present, but it results in Browser bug
            // https://bugs.chromium.org/p/chromium/issues/detail?id=20574
            []
          : [
              {
                translateX:
                  // The drawer stays in place when `drawerType` is `back`
                  (drawerType === 'back' ? 0 : translateX.get()) +
                  (direction === 'rtl'
                    ? drawerPosition === 'left'
                      ? -distanceFromEdge
                      : 0
                    : drawerPosition === 'left'
                      ? 0
                      : distanceFromEdge),
              },
            ],
    };
  });

  const contentAnimatedStyle = useAnimatedStyle(() => {
    const drawerWidth = getDrawerWidthNative({
      containerWidth: layoutWidth.get(),
      customWidth,
      customMaxWidth,
    });

    return {
      // FIXME: Force Reanimated to commit to the shadow tree
      zIndex: translateX.get() === 0 ? 0 : drawerType === 'back' ? 2 : 1,
      transform:
        drawerType === 'permanent'
          ? // Reanimated needs the property to be present, but it results in Browser bug
            // https://bugs.chromium.org/p/chromium/issues/detail?id=20574
            []
          : [
              {
                translateX:
                  // The screen content stays in place when `drawerType` is `front`
                  drawerType === 'front'
                    ? 0
                    : translateX.get() +
                      drawerWidth * (drawerPosition === 'left' ? 1 : -1),
              },
            ],
    };
  });

  const progress = useDerivedValue(() => {
    const containerWidth = layoutWidth.get();

    return drawerType === 'permanent'
      ? 1
      : interpolate(
          translateX.get(),
          [
            getDrawerTranslationX(false, containerWidth),
            getDrawerTranslationX(true, containerWidth),
          ],
          [0, 1]
        );
  });

  const contentAnimatedProps = useAnimatedProps<ViewProps>(() => {
    const hidden =
      drawerType !== 'permanent' && progress.value >= 1 - PROGRESS_EPSILON;

    if (Platform.OS === 'android') {
      const importantForAccessibility: ViewProps['importantForAccessibility'] =
        hidden ? 'no-hide-descendants' : 'auto';

      return { importantForAccessibility };
    }

    return { accessibilityElementsHidden: hidden };
  });

  const drawerContentAnimatedProps = useAnimatedProps<ViewProps>(() => {
    const hidden =
      drawerType !== 'permanent' && progress.value < 1 - PROGRESS_EPSILON;

    if (Platform.OS === 'android') {
      const importantForAccessibility: ViewProps['importantForAccessibility'] =
        hidden ? 'no-hide-descendants' : 'auto';

      return { importantForAccessibility };
    }

    return { accessibilityElementsHidden: hidden };
  });

  return (
    <GestureHandlerRootView style={[styles.container, style]}>
      <DrawerProgressContext.Provider value={progress}>
        <DrawerGestureContext.Provider value={pan}>
          <GestureDetector gesture={pan}>
            {/* Immediate child of gesture handler needs to be an Animated.View */}
            <Animated.View
              style={[
                styles.main,
                {
                  flexDirection:
                    drawerType === 'permanent'
                      ? (isRight && direction === 'ltr') ||
                        (!isRight && direction === 'rtl')
                        ? 'row'
                        : 'row-reverse'
                      : 'row',
                },
              ]}
            >
              <Animated.View
                ref={contentRef}
                onLayout={onLayout}
                style={[styles.content, contentAnimatedStyle]}
              >
                <Animated.View
                  animatedProps={contentAnimatedProps}
                  style={styles.content}
                >
                  {children}
                </Animated.View>
                {drawerType !== 'permanent' ? (
                  <Overlay
                    open={open}
                    progress={progress}
                    onPress={() => toggleDrawer(false)}
                    style={overlayStyle}
                    accessibilityLabel={overlayAccessibilityLabel}
                  />
                ) : null}
              </Animated.View>
              <Animated.View
                animatedProps={drawerContentAnimatedProps}
                removeClippedSubviews={Platform.OS !== 'ios'}
                style={[
                  styles.drawer,
                  {
                    position:
                      drawerType === 'permanent' ? 'relative' : 'absolute',
                  },
                  drawerAnimatedStyle,
                  drawerStyle,
                ]}
              >
                {renderDrawerContent()}
              </Animated.View>
            </Animated.View>
          </GestureDetector>
        </DrawerGestureContext.Provider>
      </DrawerProgressContext.Provider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  drawer: {
    top: 0,
    bottom: 0,
    maxWidth: '100%',
    backgroundColor: 'white',
  },
  content: {
    flex: 1,
  },
  main: {
    flex: 1,
    ...Platform.select({
      // FIXME: We need to hide `overflowX` on Web so the translated content doesn't show offscreen.
      // But adding `overflowX: 'hidden'` prevents content from collapsing the URL bar.
      web: null,
      default: { overflow: 'hidden' },
    }),
  },
});
