import {
  codegenNativeComponent,
  type CodegenTypes,
  type ColorValue,
  type ViewProps,
} from 'react-native';

export interface NativeProps extends ViewProps {
  name: string;
  size: CodegenTypes.Float;
  weight?: CodegenTypes.WithDefault<
    0 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900,
    0
  >;
  scale?: CodegenTypes.WithDefault<'small' | 'medium' | 'large', 'medium'>;
  variableValue: CodegenTypes.Float;
  variableValueMode?: CodegenTypes.WithDefault<
    'automatic' | 'color' | 'draw',
    'automatic'
  >;
  colorRenderingMode?: CodegenTypes.WithDefault<
    'automatic' | 'flat' | 'gradient',
    'automatic'
  >;
  renderingMode?: CodegenTypes.WithDefault<
    'monochrome' | 'hierarchical' | 'palette' | 'multicolor',
    'monochrome'
  >;
  colorPrimary?: ColorValue | undefined;
  colorSecondary?: ColorValue | undefined;
  colorTertiary?: ColorValue | undefined;
  effect?:
    | Readonly<{
        type?: CodegenTypes.WithDefault<
          | 'none'
          | 'bounce'
          | 'pulse'
          | 'appear'
          | 'disappear'
          | 'variableColor'
          | 'scale'
          | 'breathe'
          | 'wiggle'
          | 'rotate'
          | 'drawOn'
          | 'drawOff',
          'none'
        >;
        speed?: CodegenTypes.WithDefault<CodegenTypes.Float, 1>;
        repeat?: CodegenTypes.WithDefault<
          'none' | 'continuous' | 'nonRepeating' | 'periodic',
          'none'
        >;
        repeatCount?: CodegenTypes.WithDefault<CodegenTypes.Int32, 0>;
        repeatDelay?: CodegenTypes.WithDefault<CodegenTypes.Float, 0>;
        scope?: CodegenTypes.WithDefault<
          'none' | 'byLayer' | 'wholeSymbol' | 'individually',
          'none'
        >;
        direction?: CodegenTypes.WithDefault<
          | 'none'
          | 'up'
          | 'down'
          | 'left'
          | 'right'
          | 'forward'
          | 'backward'
          | 'clockwise'
          | 'counterClockwise',
          'none'
        >;
        variant?: CodegenTypes.WithDefault<'none' | 'plain' | 'pulse', 'none'>;
        angle?: CodegenTypes.WithDefault<CodegenTypes.Float, 0>;
        angleSet?: CodegenTypes.WithDefault<boolean, false>;
        reversing?: CodegenTypes.WithDefault<boolean, false>;
        cumulative?: CodegenTypes.WithDefault<boolean, false>;
        inactiveLayers?: CodegenTypes.WithDefault<
          'none' | 'hide' | 'dim',
          'none'
        >;
        drawDirection?: CodegenTypes.WithDefault<
          'none' | 'reversed' | 'nonReversed',
          'none'
        >;
      }>
    | undefined;
  contentTransition?:
    | Readonly<{
        type?: string | undefined;
        speed?: CodegenTypes.WithDefault<CodegenTypes.Float, 1>;
        variant?: string | undefined;
        scope?: string | undefined;
        magic?: CodegenTypes.WithDefault<boolean, false>;
      }>
    | undefined;
}

export default codegenNativeComponent<NativeProps>(
  'ReactNavigationSFSymbolView',
  {
    excludedPlatforms: ['android'],
  }
);
