import {
  type ImageSourcePropType,
  PixelRatio,
  processColor,
  type ViewStyle,
} from 'react-native';

import { DEFAULT_DIRECTION } from '../constants';
import { FONT_WEIGHTS } from './constants';
import MaterialSymbolViewNativeComponent from './MaterialSymbolViewNativeComponent';
import NativeReactNavigationMaterialSymbolModule from './NativeReactNavigationMaterialSymbolModule';
import type {
  MaterialSymbolImageSourceOptions,
  MaterialSymbolOptions,
} from './types';

export type MaterialSymbolProps = MaterialSymbolOptions & {
  /**
   * Style object for the symbol.
   */
  style?: (React.CSSProperties & ViewStyle) | undefined;
};

export function MaterialSymbol({
  name,
  variant,
  weight,
  fill,
  size = 24,
  color,
  style,
}: MaterialSymbolProps): React.ReactElement {
  return (
    <MaterialSymbolViewNativeComponent
      name={name}
      variant={variant}
      weight={typeof weight === 'string' ? FONT_WEIGHTS[weight] : (weight ?? 0)}
      fill={fill == null ? -1 : fill ? 1 : 0}
      size={size}
      color={color}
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

MaterialSymbol.isAvailable = (): boolean => {
  return NativeReactNavigationMaterialSymbolModule.isAvailable();
};

MaterialSymbol.getImageSource = ({
  name,
  variant,
  weight,
  fill,
  size = 24,
  color = 'black',
  direction = DEFAULT_DIRECTION,
}: MaterialSymbolImageSourceOptions): ImageSourcePropType => {
  const processedColor = processColor(color);

  if (processedColor == null) {
    throw new Error(
      `Invalid color value ${JSON.stringify(color)} for Material Symbol "${name}".`
    );
  }

  const uri = NativeReactNavigationMaterialSymbolModule.getImageSource(
    name,
    variant,
    typeof weight === 'string' ? FONT_WEIGHTS[weight] : weight,
    fill,
    size,
    { value: processedColor },
    direction
  );

  const source: ImageSourcePropType = {
    uri,
    scale: PixelRatio.get(),
    width: size,
    height: size,
  };

  return source;
};
