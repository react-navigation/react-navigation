import * as React from 'react';

export const PreventFocusRestoreContext = React.createContext<
  (() => void) | undefined
>(undefined);
