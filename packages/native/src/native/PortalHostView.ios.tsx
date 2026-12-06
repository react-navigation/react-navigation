import ReactNavigationPortalHostViewNativeComponent from './ReactNavigationPortalHostViewNativeComponent';
import type { PortalHostViewProps } from './types';

export function PortalHostView({ style, ...rest }: PortalHostViewProps) {
  return (
    <ReactNavigationPortalHostViewNativeComponent
      {...rest}
      style={[style, { pointerEvents: 'box-none' }]}
    />
  );
}
