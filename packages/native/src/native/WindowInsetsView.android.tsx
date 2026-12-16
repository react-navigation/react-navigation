import type { WindowInsetsViewProps } from './types';
import WindowInsetsViewNativeComponent from './WindowInsetsViewNativeComponent';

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
    <WindowInsetsViewNativeComponent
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
    </WindowInsetsViewNativeComponent>
  );
}
