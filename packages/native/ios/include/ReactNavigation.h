#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

@interface ReactNavigationSFSymbolViewImplEffect : NSObject
@property (nonatomic) NSString *type;
@property (nonatomic) CGFloat speed;
@property (nonatomic) NSString *repeat;
@property (nonatomic) NSInteger repeatCount;
@property (nonatomic) CGFloat repeatDelay;
@property (nonatomic) NSString *scope;
@property (nonatomic) NSString *direction;
@property (nonatomic) NSString *variant;
@property (nonatomic) CGFloat angle;
@property (nonatomic) BOOL angleSet;
@property (nonatomic) BOOL reversing;
@property (nonatomic) BOOL cumulative;
@property (nonatomic) NSString *inactiveLayers;
@property (nonatomic) NSString *drawDirection;
@end

@interface ReactNavigationSFSymbolViewImplContentTransition : NSObject
@property (nonatomic) NSString *type;
@property (nonatomic) CGFloat speed;
@property (nonatomic) NSString *variant;
@property (nonatomic) NSString *scope;
@property (nonatomic) BOOL magic;
@end

@interface ReactNavigationSFSymbolViewImplProps : NSObject
@property (nonatomic, nullable) NSString *name;
@property (nonatomic) CGFloat size;
@property (nonatomic) NSInteger weight;
@property (nonatomic) NSString *scale;
@property (nonatomic) CGFloat variableValue;
@property (nonatomic) NSString *variableValueMode;
@property (nonatomic) NSString *colorRenderingMode;
@property (nonatomic) NSString *renderingMode;
@property (nonatomic, nullable) UIColor *colorPrimary;
@property (nonatomic, nullable) UIColor *colorSecondary;
@property (nonatomic, nullable) UIColor *colorTertiary;
@property (nonatomic) ReactNavigationSFSymbolViewImplEffect *effect;
@property (nonatomic) ReactNavigationSFSymbolViewImplContentTransition *contentTransition;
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
- (void)didMoveToWindow;
- (void)updateMeasurement;
@end

NS_ASSUME_NONNULL_END
