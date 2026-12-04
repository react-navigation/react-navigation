import { Pressable, StyleSheet, View } from 'react-native';

import type { OverlayProps } from '../types';

export function Overlay({
  open,
  onPress,
  style,
  accessibilityLabel = 'Close drawer',
  ...rest
}: OverlayProps) {
  return (
    <View
      {...rest}
      style={[
        StyleSheet.absoluteFill,
        styles.overlay,
        { opacity: open ? 1 : 0, pointerEvents: open ? 'auto' : 'none' },
        open ? null : styles.hidden,
        style,
      ]}
      aria-hidden={!open}
    >
      <Pressable
        onPress={onPress}
        style={[styles.pressable, { pointerEvents: open ? 'auto' : 'none' }]}
        role="button"
        aria-label={accessibilityLabel}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    // Disable touch highlight on mobile Safari.
    // WebkitTapHighlightColor must be used outside of StyleSheet.create because react-native-web will omit the property.
    // @ts-expect-error: WebkitTapHighlightColor is web only
    WebkitTapHighlightColor: 'transparent',
    // Transition visibility as well to keep the overlay visible while it fades out
    transition: 'opacity 0.3s, visibility 0.3s',
  },
  // Chrome may still use the transparent overlay to decide whether touches
  // on scrollable content below it can be canceled, so hide it when closed
  hidden: {
    // @ts-expect-error: visibility is web only
    visibility: 'hidden',
  },
  pressable: {
    flex: 1,
  },
});
