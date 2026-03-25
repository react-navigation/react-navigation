import type { StaticConfig } from '@react-navigation/native';

import { ActivityModes } from './Screens/ActivityModes';
import { AuthFlow } from './Screens/AuthFlow';
import { BottomTabs } from './Screens/BottomTabs';
import { BottomTabsDynamic } from './Screens/BottomTabsDynamic';
import { BottomTabsFullHistory } from './Screens/BottomTabsFullHistory';
import { BottomTabsPreloadFlow } from './Screens/BottomTabsPreloadFlow';
import { ComponentsButton } from './Screens/ComponentsButton';
import { ComponentsHeaders } from './Screens/ComponentsHeaders';
import { ComponentsLayoutRegionView } from './Screens/ComponentsLayoutRegionView';
import { ComponentsLink } from './Screens/ComponentsLink';
import { ComponentsMaterialSymbols } from './Screens/ComponentsMaterialSymbols';
import { ComponentsReservedRegionsView } from './Screens/ComponentsReservedRegionsView';
import { ComponentsSFSymbols } from './Screens/ComponentsSFSymbols';
import { ComponentsWindowInsetsView } from './Screens/ComponentsWindowInsetsView';
import { DrawerMasterDetail } from './Screens/DrawerMasterDetail';
import { LibrariesDrawerLayout } from './Screens/LibrariesDrawerLayout';
import { LibrariesTabView } from './Screens/LibrariesTabView';
import { Loaders } from './Screens/Loaders';
import { MaterialTopTabsBasic } from './Screens/MaterialTopTabs';
import { NativeBottomTabs } from './Screens/NativeBottomTabs';
import { NativeBottomTabsCustomTabBar } from './Screens/NativeBottomTabsCustomTabBar';
import { NativeStack } from './Screens/NativeStack';
import { NativeStackCardModal } from './Screens/NativeStackCardModal';
import { NativeStackFormSheet } from './Screens/NativeStackFormSheet';
import { NativeStackHeaderCustomization } from './Screens/NativeStackHeaderCustomization';
import { NativeStackPreloadFlow } from './Screens/NativeStackPreloadFlow';
import { NativeStackPreventRemove } from './Screens/NativeStackPreventRemove';
import { NativeStackSplitView } from './Screens/NativeStackSplitView';
import { NavigatorLayout } from './Screens/NavigatorLayout';
import { ScreenLayout } from './Screens/ScreenLayout';
import { StackAnimations } from './Screens/StackAnimations';
import { StackBasic } from './Screens/StackBasic';
import { StackCardModal } from './Screens/StackCardModal';
import { StackFloatScreenHeader } from './Screens/StackFloatScreenHeader';
import { StackHeaderCustomization } from './Screens/StackHeaderCustomization';
import { StackModal } from './Screens/StackModal';
import { StackPreloadFlow } from './Screens/StackPreloadFlow';
import { StackPreventRemove } from './Screens/StackPreventRemove';
import { StackRetain } from './Screens/StackRetain';
import { StackTransparentModal } from './Screens/StackTransparentModal';
import { MyStackDynamic } from './Screens/StandardNavigator/MyStackDynamic';
import { MyStackStatic } from './Screens/StandardNavigator/MyStackStatic';
import { StaticConfig as StaticConfigScreen } from './Screens/StaticConfig';
import { BottomTabsShowcase } from './Showcase/BottomTabsShowcase';
import { DrawerShowcase } from './Showcase/DrawerShowcase';
import { MaterialTopTabsShowcase } from './Showcase/MaterialTopTabsShowcase';
import { NativeStackShowcase } from './Showcase/NativeStackShowcase';
import { SplitViewFilesShowcase } from './Showcase/SplitViewFilesShowcase';
import { SplitViewSettingsShowcase } from './Showcase/SplitViewSettingsShowcase';
import { StackShowcase } from './Showcase/StackShowcase';

export const SCREENS = {
  NativeStack,
  NativeStackCardModal,
  NativeStackFormSheet,
  NativeStackHeaderCustomization,
  NativeStackPreloadFlow,
  NativeStackPreventRemove,
  NativeStackSplitView,
  StackAnimations,
  StackBasic,
  StackCardModal,
  StackFloatScreenHeader,
  StackHeaderCustomization,
  StackModal,
  StackPreloadFlow,
  StackPreventRemove,
  StackTransparentModal,
  NativeBottomTabs,
  NativeBottomTabsCustomTabBar,
  BottomTabs,
  BottomTabsDynamic,
  BottomTabsFullHistory,
  BottomTabsPreloadFlow,
  DrawerMasterDetail,
  MaterialTopTabsBasic,
  LibrariesDrawerLayout,
  LibrariesTabView,
  ComponentsButton,
  ComponentsHeaders,
  ComponentsLink,
  ComponentsMaterialSymbols,
  ComponentsSFSymbols,
  ComponentsReservedRegionsView,
  ComponentsLayoutRegionView,
  ComponentsWindowInsetsView,
  AuthFlow,
  NavigatorLayout,
  ScreenLayout,
  StaticConfigScreen,
  StackRetain,
  ActivityModes,
  BottomTabsShowcase,
  DrawerShowcase,
  MaterialTopTabsShowcase,
  NativeStackShowcase,
  SplitViewFilesShowcase,
  SplitViewSettingsShowcase,
  StackShowcase,
  MyStackStatic,
  MyStackDynamic,
  Loaders,
} as const satisfies {
  [key: string]:
    | (React.ComponentType<{ route: any }> & {
        title: string;
        linking: object | undefined;
        options?: object;
      })
    | {
        title: string;
        screen: { config: StaticConfig<any> };
        options?: object;
      };
};
