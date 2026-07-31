#import "ReactNavigationSwiftBridge/ReactNavigationSwiftBridge.h"

@import ReactNavigationSwift;

@implementation ReactNavigationLayoutRegionViewBridge {
  ReactNavigationLayoutRegionViewImpl * _impl;
}

- (instancetype)initWithView:(UIView<ReactNavigationLayoutRegionViewBridgeDelegate> *)view
{
  if (self = [super init]) {
    // The view implements the same selectors through the bridge delegate protocol
    // The Swift code only sends these messages to it, so the cast doesn't change behavior
    _impl = [[ReactNavigationLayoutRegionViewImpl alloc] initWithView:(UIView<ReactNavigationLayoutRegionViewImplDelegate> *)view];
  }

  return self;
}

- (void)setPropsWithRegion:(NSString *)region
          cornerAdaptation:(NSString *)cornerAdaptation
                    onEdge:(NSString *)onEdge
                    extent:(CGFloat)extent
{
  [_impl setPropsWithRegion:region cornerAdaptation:cornerAdaptation onEdge:onEdge extent:extent];
}

- (void)didMoveToWindow
{
  [_impl didMoveToWindow];
}

- (void)updateMeasurement
{
  [_impl updateMeasurement];
}

@end

@implementation ReactNavigationSFSymbolViewBridgeProps
@end

@implementation ReactNavigationSFSymbolViewBridge {
  ReactNavigationSFSymbolViewImpl * _view;
}

- (instancetype)initWithFrame:(CGRect)frame
{
  if (self = [super initWithFrame:frame]) {
    _view = [ReactNavigationSFSymbolViewImpl new];
    _view.frame = self.bounds;
    _view.autoresizingMask = UIViewAutoresizingFlexibleWidth | UIViewAutoresizingFlexibleHeight;

    [self addSubview:_view];
  }

  return self;
}

- (void)setSemanticContentAttribute:(UISemanticContentAttribute)semanticContentAttribute
{
  [super setSemanticContentAttribute:semanticContentAttribute];

  _view.semanticContentAttribute = semanticContentAttribute;
}

- (void)updateProps:(ReactNavigationSFSymbolViewBridgeProps *)props
           oldProps:(ReactNavigationSFSymbolViewBridgeProps *)oldProps
{
  ReactNavigationSFSymbolViewImplProps *newSwiftProps = [self convertProps:props];
  ReactNavigationSFSymbolViewImplProps *oldSwiftProps = [self convertProps:oldProps];

  [_view updateProps:newSwiftProps oldProps:oldSwiftProps];
}

- (ReactNavigationSFSymbolViewImplProps *)convertProps:(ReactNavigationSFSymbolViewBridgeProps *)props
{
  ReactNavigationSFSymbolViewImplProps *swiftProps = [[ReactNavigationSFSymbolViewImplProps alloc] init];

  swiftProps.name = props.name;
  swiftProps.size = props.size;
  if (props.color) {
    swiftProps.color = props.color;
  }
  swiftProps.weight = props.weight;
  swiftProps.scale = props.scale;
  swiftProps.renderingMode = props.renderingMode;
  swiftProps.colorPrimary = props.colorPrimary;
  swiftProps.colorSecondary = props.colorSecondary;
  swiftProps.colorTertiary = props.colorTertiary;
  swiftProps.effect = props.effect;
  swiftProps.variableValue = props.variableValue;
  swiftProps.variableValueMode = props.variableValueMode;
  swiftProps.colorRenderingMode = props.colorRenderingMode;
  swiftProps.effectRepeat = props.effectRepeat;
  swiftProps.effectRepeatCount = props.effectRepeatCount;
  swiftProps.effectRepeatDelay = props.effectRepeatDelay;
  swiftProps.effectSpeed = props.effectSpeed;
  swiftProps.effectScope = props.effectScope;
  swiftProps.effectDirection = props.effectDirection;
  swiftProps.effectVariant = props.effectVariant;
  swiftProps.effectAngle = props.effectAngle;
  swiftProps.effectAngleSet = props.effectAngleSet;
  swiftProps.effectReversing = props.effectReversing;
  swiftProps.effectCumulative = props.effectCumulative;
  swiftProps.effectInactiveLayers = props.effectInactiveLayers;
  swiftProps.effectDrawDirection = props.effectDrawDirection;
  swiftProps.contentTransition = props.contentTransition;
  swiftProps.contentTransitionSpeed = props.contentTransitionSpeed;
  swiftProps.contentTransitionVariant = props.contentTransitionVariant;
  swiftProps.contentTransitionScope = props.contentTransitionScope;
  swiftProps.contentTransitionMagic = props.contentTransitionMagic;

  return swiftProps;
}

@end
