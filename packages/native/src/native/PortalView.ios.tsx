import ReactNavigationPortalRootViewNativeComponent from './ReactNavigationPortalRootViewNativeComponent';
import ReactNavigationPortalViewNativeComponent from './ReactNavigationPortalViewNativeComponent';
import type { PortalViewProps } from './types';

export function PortalView(props: PortalViewProps) {
  // FIXME: LayoutAnimation treats mounted nodes with the root trait as surface roots.
  // Flatten the wrapper so it only participates in shadow-tree measurement.
  return (
    <ReactNavigationPortalRootViewNativeComponent
      style={{ display: 'contents' }}
    >
      <ReactNavigationPortalViewNativeComponent
        {...props}
        style={{ pointerEvents: 'none' }}
      />
    </ReactNavigationPortalRootViewNativeComponent>
  );
}
