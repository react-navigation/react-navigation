import type { ViewStyle } from 'react-native';

import { FONT_WEIGHTS } from './constants';
import SFSymbolViewNativeComponent from './SFSymbolViewNativeComponent';
import type { SFSymbolOptions } from './types';

export type SFSymbolProps = SFSymbolOptions & {
  /**
   * Style object for the symbol.
   */
  style?: ViewStyle | undefined;
};

export function SFSymbol({
  name,
  size = 24,
  color,
  weight,
  scale,
  variableValue,
  variableValueMode,
  colorRenderingMode,
  renderingMode,
  colors,
  effect,
  contentTransition,
  style,
}: SFSymbolProps): React.ReactElement {
  const repeat = typeof effect === 'object' ? effect.repeat : undefined;
  const periodic = typeof repeat === 'object';

  return (
    <SFSymbolViewNativeComponent
      name={name}
      size={size}
      weight={typeof weight === 'string' ? FONT_WEIGHTS[weight] : weight}
      scale={scale}
      variableValue={variableValue ?? -1}
      variableValueMode={variableValueMode}
      colorRenderingMode={colorRenderingMode}
      renderingMode={renderingMode}
      colorPrimary={colors?.primary ?? color}
      colorSecondary={colors?.secondary}
      colorTertiary={colors?.tertiary}
      effect={
        typeof effect === 'string'
          ? { type: effect }
          : effect
            ? {
                ...effect,
                repeat:
                  typeof repeat === 'string'
                    ? repeat
                    : repeat
                      ? 'periodic'
                      : undefined,
                repeatCount:
                  periodic && repeat.count != null
                    ? Math.max(repeat.count, 1)
                    : undefined,
                repeatDelay: periodic ? repeat.delay : undefined,
                angleSet: 'angle' in effect && effect.angle != null,
              }
            : undefined
      }
      contentTransition={
        typeof contentTransition === 'string'
          ? { type: contentTransition }
          : contentTransition
      }
      style={[
        {
          width: size,
          height: size,
        },
        style,
      ]}
    />
  );
}
