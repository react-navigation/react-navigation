#import "ReactNavigationLiquidGlassModule.h"

#import <ReactNavigationSpec/ReactNavigationSpec.h>

using namespace facebook::react;

@interface ReactNavigationLiquidGlassModule () <NativeReactNavigationLiquidGlassModuleSpec>
@end

@implementation ReactNavigationLiquidGlassModule

+ (NSString *)moduleName
{
    return @"ReactNavigationLiquidGlassModule";
}

+ (BOOL)isSupported
{
    static BOOL isSupported = NO;
    static dispatch_once_t onceToken;

    dispatch_once(&onceToken, ^{
        if (@available(iOS 26.0, tvOS 26.0, *)) {
            NSDictionary *infoDictionary = NSBundle.mainBundle.infoDictionary;

            if (@available(iOS 27.0, tvOS 27.0, *)) {
                if ([infoDictionary[@"DTPlatformVersion"] integerValue] >= 27) {
                    isSupported = YES;

                    return;
                }
            }

            isSupported = ![infoDictionary[@"UIDesignRequiresCompatibility"] boolValue];
        }
    });

    return isSupported;
}

- (NSNumber *)isSupported
{
    return @([ReactNavigationLiquidGlassModule isSupported]);
}

- (std::shared_ptr<TurboModule>)getTurboModule:(const ObjCTurboModule::InitParams &)params
{
    return std::make_shared<NativeReactNavigationLiquidGlassModuleSpecJSI>(params);
}

@end
