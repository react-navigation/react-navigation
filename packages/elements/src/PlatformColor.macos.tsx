// @ts-expect-error: this is react-native-macos specific
import { DynamicColorMacOS } from 'react-native';

export { PlatformColor } from 'react-native';

export const DynamicColor: typeof import('react-native').DynamicColorIOS =
  DynamicColorMacOS;
