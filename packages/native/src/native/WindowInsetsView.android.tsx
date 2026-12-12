import ReactNavigationWindowInsetsViewNativeComponent from './ReactNavigationWindowInsetsViewNativeComponent';
import type { WindowInsetsViewProps } from './types';

export function WindowInsetsView({
  types,
  ignoreVisibility,
  edges,
  onInsetsChange,
  style,
  children,
  ref,
}: WindowInsetsViewProps) {
  return (
    <ReactNavigationWindowInsetsViewNativeComponent
      types={types}
      ignoreVisibility={ignoreVisibility}
      edges={edges}
      onInsetsChange={onInsetsChange}
      hasInsetsChangeListener={onInsetsChange != null}
      style={[style, { pointerEvents: 'box-none' }]}
      // @ts-expect-error: the ref type covers the div on Web too, but union produces type error
      ref={ref}
    >
      {children}
    </ReactNavigationWindowInsetsViewNativeComponent>
  );
}
