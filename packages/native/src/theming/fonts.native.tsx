import type { Theme } from '@react-navigation/core';
import { Platform } from 'react-native';

const fontFamily = Platform.select({
  ios: 'System',
  macos: 'System',
  windows: 'Segoe UI',
});

export const fonts: Theme['fonts'] =
  fontFamily != null
    ? {
        regular: {
          fontFamily,
          fontWeight: '400',
        },
        medium: {
          fontFamily,
          fontWeight: '500',
        },
        bold: {
          fontFamily,
          fontWeight: '600',
        },
        heavy: {
          fontFamily,
          fontWeight: '700',
        },
      }
    : {
        regular: {
          fontFamily: 'sans-serif',
          fontWeight: 'normal',
        },
        medium: {
          fontFamily: 'sans-serif-medium',
          fontWeight: 'normal',
        },
        bold: {
          fontFamily: 'sans-serif',
          fontWeight: '600',
        },
        heavy: {
          fontFamily: 'sans-serif',
          fontWeight: '700',
        },
      };
