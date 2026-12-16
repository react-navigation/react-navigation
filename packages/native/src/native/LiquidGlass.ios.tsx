import LiquidGlassContainerViewNativeComponent from './LiquidGlassContainerViewNativeComponent';
import LiquidGlassViewNativeComponent from './LiquidGlassViewNativeComponent';
import NativeReactNavigationLiquidGlassModule from './NativeReactNavigationLiquidGlassModule';
import type {
  LiquidGlassContainerViewProps,
  LiquidGlassViewProps,
} from './types';

export function LiquidGlassView({
  interactive,
  colorScheme,
  ref,
  style,
  children,
}: LiquidGlassViewProps) {
  return (
    <LiquidGlassViewNativeComponent
      interactive={interactive}
      colorScheme={colorScheme}
      style={style}
      ref={ref}
    >
      {children}
    </LiquidGlassViewNativeComponent>
  );
}

export function LiquidGlassContainerView({
  spacing,
  'aria-hidden': ariaHidden,
  ref,
  style,
  children,
}: LiquidGlassContainerViewProps) {
  return (
    <LiquidGlassContainerViewNativeComponent
      spacing={spacing}
      accessibilityElementsHidden={ariaHidden}
      style={[{ pointerEvents: 'box-none' }, style]}
      ref={ref}
    >
      {children}
    </LiquidGlassContainerViewNativeComponent>
  );
}

export const isLiquidGlassSupported: boolean =
  NativeReactNavigationLiquidGlassModule?.isSupported() ?? false;
