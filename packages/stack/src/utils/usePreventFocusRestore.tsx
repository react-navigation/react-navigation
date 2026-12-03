import * as React from 'react';

import { PreventFocusRestoreContext } from './PreventFocusRestoreContext';

const noop = () => {};

export function usePreventFocusRestore() {
  const preventFocusRestore = React.use(PreventFocusRestoreContext);

  return preventFocusRestore ?? noop;
}
