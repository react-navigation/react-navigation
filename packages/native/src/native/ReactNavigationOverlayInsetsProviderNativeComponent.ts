import {
  codegenNativeComponent,
  type CodegenTypes,
  type ViewProps,
} from 'react-native';

export interface NativeProps extends ViewProps {
  insets?:
    | Readonly<{
        top?: CodegenTypes.WithDefault<CodegenTypes.Double, 0>;
        bottom?: CodegenTypes.WithDefault<CodegenTypes.Double, 0>;
        start?: CodegenTypes.WithDefault<CodegenTypes.Double, 0>;
        end?: CodegenTypes.WithDefault<CodegenTypes.Double, 0>;
      }>
    | undefined;
  focused?: CodegenTypes.WithDefault<boolean, false>;
}

export default codegenNativeComponent<NativeProps>(
  'ReactNavigationOverlayInsetsProvider'
);
