import {
  codegenNativeComponent,
  type CodegenTypes,
  type ViewProps,
} from 'react-native';

type ActiveChangeEvent = Readonly<{ active: boolean }>;

export interface NativeProps extends ViewProps {
  name: string;
  onActiveChange?:
    | CodegenTypes.DirectEventHandler<ActiveChangeEvent>
    | undefined;
}

export default codegenNativeComponent<NativeProps>(
  'ReactNavigationPortalHostView',
  { excludedPlatforms: ['android'] }
);
