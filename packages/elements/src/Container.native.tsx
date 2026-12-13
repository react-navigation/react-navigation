import * as React from 'react';
import { codegenNativeCommands, Platform, View } from 'react-native';

// eslint-disable-next-line import-x/extensions
import type { Props } from './Container.tsx';

const TVCommands = codegenNativeCommands<{
  setDestinations: (
    viewRef: React.ComponentRef<typeof View>,
    destinations: number[]
  ) => void;
}>({
  supportedCommands: ['setDestinations'],
});

export function Container({ ref, inert, children, style }: Props) {
  const viewRef = React.useRef<React.ComponentRef<typeof View>>(null);

  const onRef = React.useCallback(
    (node: React.ComponentRef<typeof View> | null) => {
      viewRef.current = node;

      if (typeof ref === 'function') {
        return ref(node);
      } else if (ref != null) {
        ref.current = node;
      }
    },
    [ref]
  );

  // FIXME: The tvOS focus engine ignores `aria-hidden` and `pointerEvents`.
  // `autoFocus` adds a focus guide, a trick to make the subtree unfocusable.
  // `TVFocusGuideView` uses the same trick for `focusable={false}`:
  // https://github.com/react-native-tvos/react-native-tvos/blob/v0.88.1-0/packages/react-native/Libraries/Components/TV/TVFocusGuideView.js#L158
  // But changing `autoFocus` only takes effect on layout or a native command,
  // So we send `setDestinations([])` to make `react-native-tvos` apply it.
  React.useEffect(() => {
    if (Platform.OS === 'ios' && Platform.isTV && viewRef.current != null) {
      TVCommands.setDestinations(viewRef.current, []);
    }
  }, [inert]);

  return (
    <View
      ref={onRef}
      aria-hidden={inert}
      style={[{ pointerEvents: inert ? 'none' : 'box-none' }, style]}
      collapsable={false}
      // @ts-expect-error: `autoFocus` only exists for `react-native-tvos`
      autoFocus={
        Platform.OS === 'ios' && Platform.isTV && inert ? true : undefined
      }
    >
      {children}
    </View>
  );
}
