import * as React from 'react';

import type { Layout } from '../types';

export const TabBarLayoutCallbackContext = React.createContext<
  ((layout: Layout) => void) | undefined
>(undefined);
