import LayoutRegionViewNativeComponent from './LayoutRegionViewNativeComponent';
import type { LayoutRegionViewProps } from './types';

export function LayoutRegionView({
  ref,
  style,
  ...rest
}: LayoutRegionViewProps) {
  return (
    <LayoutRegionViewNativeComponent
      {...rest}
      hasInsetsChangeListener={rest.onInsetsChange != null}
      style={[{ pointerEvents: 'box-none' }, style]}
      // @ts-expect-error: the ref type covers the div on Web too, but union produces type error
      ref={ref}
    />
  );
}
