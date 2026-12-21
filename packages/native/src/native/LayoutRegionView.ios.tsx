import LayoutRegionViewNativeComponent from './LayoutRegionViewNativeComponent';
import type { LayoutRegionViewProps } from './types';

export function LayoutRegionView(props: LayoutRegionViewProps) {
  const { region, edges, onInsetsChange, style, children, ref } = props;

  return (
    <LayoutRegionViewNativeComponent
      region={region}
      cornerAdaptation={region === 'bar' ? undefined : props.cornerAdaptation}
      onEdge={region === 'bar' ? props.onEdge : undefined}
      extent={region === 'bar' ? props.extent : undefined}
      edges={edges}
      onInsetsChange={onInsetsChange}
      hasInsetsChangeListener={onInsetsChange != null}
      style={[{ pointerEvents: 'box-none' }, style]}
      // @ts-expect-error: the ref type covers the div on Web too, but union produces type error
      ref={ref}
    >
      {children}
    </LayoutRegionViewNativeComponent>
  );
}
