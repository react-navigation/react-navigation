import * as React from 'react';

import type { Layout } from '../types';

export const TabBarLayoutContext = React.createContext<Layout | undefined>(
  undefined
);
