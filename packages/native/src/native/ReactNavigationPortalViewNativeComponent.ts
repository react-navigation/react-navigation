import {
  codegenNativeComponent,
  type CodegenTypes,
  type ViewProps,
} from 'react-native';

export interface NativeProps extends ViewProps {
  hostName: string;
  visible?: CodegenTypes.WithDefault<boolean, true>;
}

export default codegenNativeComponent<NativeProps>(
  'ReactNavigationPortalView',
  {
    interfaceOnly: true,
    excludedPlatforms: ['android'],
  }
);
