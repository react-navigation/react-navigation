import ReservedRegionsViewNativeComponent from './ReservedRegionsViewNativeComponent';
import type { ReservedRegionsViewProps } from './types';

export function ReservedRegionsView({
  ref,
  onRegionsChange,
  children,
  style,
}: ReservedRegionsViewProps) {
  return (
    <ReservedRegionsViewNativeComponent
      hasRegionsChangeListener={onRegionsChange != null}
      onRegionsChange={onRegionsChange}
      style={[{ pointerEvents: 'box-none' }, style]}
      // @ts-expect-error: the ref type covers the div on Web too, but union produces type error
      ref={ref}
    >
      {children}
    </ReservedRegionsViewNativeComponent>
  );
}
