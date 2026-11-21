#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

@interface ReactNavigationSFSymbolViewImplProps : NSObject
@property (nonatomic, nullable) NSString *name;
@property (nonatomic) CGFloat size;
@property (nonatomic, nullable) UIColor *color;
@property (nonatomic) NSInteger weight;
@property (nonatomic) NSString *scale;
@property (nonatomic) NSString *renderingMode;
@property (nonatomic, nullable) UIColor *colorPrimary;
@property (nonatomic, nullable) UIColor *colorSecondary;
@property (nonatomic, nullable) UIColor *colorTertiary;
@property (nonatomic) NSString *effect;
@property (nonatomic) CGFloat variableValue;
@property (nonatomic) NSString *variableValueMode;
@property (nonatomic) NSString *colorRenderingMode;
@property (nonatomic) NSString *effectRepeat;
@property (nonatomic) NSInteger effectRepeatCount;
@property (nonatomic) CGFloat effectRepeatDelay;
@property (nonatomic) CGFloat effectSpeed;
@property (nonatomic) NSString *effectScope;
@property (nonatomic) NSString *effectDirection;
@property (nonatomic) NSString *effectVariant;
@property (nonatomic) CGFloat effectAngle;
@property (nonatomic) BOOL effectAngleSet;
@property (nonatomic) BOOL effectReversing;
@property (nonatomic) BOOL effectCumulative;
@property (nonatomic) NSString *effectInactiveLayers;
@property (nonatomic) NSString *effectDrawDirection;
@property (nonatomic) NSString *contentTransition;
@property (nonatomic) CGFloat contentTransitionSpeed;
@property (nonatomic) NSString *contentTransitionVariant;
@property (nonatomic) NSString *contentTransitionScope;
@property (nonatomic) BOOL contentTransitionMagic;
@end

NS_SWIFT_UI_ACTOR
@protocol ReactNavigationSFSymbolViewProviding <NSObject>
- (void)updateProps:(ReactNavigationSFSymbolViewImplProps *)props
           oldProps:(ReactNavigationSFSymbolViewImplProps *)oldProps NS_SWIFT_NAME(updateProps(_:oldProps:));
@end

@protocol ReactNavigationLayoutRegionViewImplDelegate <NSObject>
- (nullable UIViewLayoutRegion *)barLayoutRegionOnEdge:(NSDirectionalRectEdge)edge
                                                extent:(CGFloat)extent
    API_AVAILABLE(ios(26.0), tvos(26.0)) NS_SWIFT_NAME(barLayoutRegion(onEdge:extent:));
- (void)updateInsetsWithTop:(CGFloat)top
                     bottom:(CGFloat)bottom
                      start:(CGFloat)start
                        end:(CGFloat)end
                      isRTL:(BOOL)isRTL NS_SWIFT_NAME(updateInsets(top:bottom:start:end:isRTL:));
@end

NS_SWIFT_UI_ACTOR
@protocol ReactNavigationLayoutRegionViewProviding <NSObject>
- (instancetype)initWithView:(UIView<ReactNavigationLayoutRegionViewImplDelegate> *)view;
- (void)setPropsWithRegion:(NSString *)region
          cornerAdaptation:(NSString *)cornerAdaptation
                    onEdge:(NSString *)onEdge
                    extent:(CGFloat)extent NS_SWIFT_NAME(setProps(region:cornerAdaptation:onEdge:extent:));
+ (UIEdgeInsets)inheritedSafeAreaInsetsOf:(UIView *)view in:(UIView *)host NS_SWIFT_NAME(inheritedSafeAreaInsets(of:in:));
- (void)invalidateMeasurement;
- (void)updateMeasurementOf:(UIView *)target NS_SWIFT_NAME(updateMeasurement(of:));
@end

NS_ASSUME_NONNULL_END
