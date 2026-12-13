import { Platform } from 'react-native';

import { PagerViewAdapter } from './PagerViewAdapter';
import { PanResponderAdapter } from './PanResponderAdapter';

export const DefaultAdapter = Platform.isTV
  ? PanResponderAdapter
  : PagerViewAdapter;
