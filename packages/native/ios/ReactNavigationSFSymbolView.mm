#import "ReactNavigation.h"

#import <React/RCTConversions.h>
#import <React/RCTViewComponentView.h>
#import <react/renderer/components/ReactNavigationSpec/ComponentDescriptors.h>
#import <react/renderer/components/ReactNavigationSpec/Props.h>

using namespace facebook::react;

@interface ReactNavigationSFSymbolViewImpl : UIView <ReactNavigationSFSymbolViewProviding>
@end

@interface ReactNavigationSFSymbolView : RCTViewComponentView
@end

@implementation ReactNavigationSFSymbolViewImplEffect

- (BOOL)isEqual:(id)object
{
    if (![object isKindOfClass:[ReactNavigationSFSymbolViewImplEffect class]]) {
        return NO;
    }

    ReactNavigationSFSymbolViewImplEffect *other = object;

    return [self.type isEqualToString:other.type] &&
        self.speed == other.speed &&
        [self.repeat isEqualToString:other.repeat] &&
        self.repeatCount == other.repeatCount &&
        self.repeatDelay == other.repeatDelay &&
        [self.scope isEqualToString:other.scope] &&
        [self.direction isEqualToString:other.direction] &&
        [self.variant isEqualToString:other.variant] &&
        self.angle == other.angle &&
        self.angleSet == other.angleSet &&
        self.reversing == other.reversing &&
        self.cumulative == other.cumulative &&
        [self.inactiveLayers isEqualToString:other.inactiveLayers] &&
        [self.drawDirection isEqualToString:other.drawDirection];
}

- (NSUInteger)hash
{
    return self.type.hash;
}

@end

@implementation ReactNavigationSFSymbolViewImplContentTransition
@end

@implementation ReactNavigationSFSymbolViewImplProps
@end

@implementation ReactNavigationSFSymbolView {
    ReactNavigationSFSymbolViewImpl *_view;
}

+ (ComponentDescriptorProvider)componentDescriptorProvider
{
    return concreteComponentDescriptorProvider<ReactNavigationSFSymbolViewComponentDescriptor>();
}

- (instancetype)initWithFrame:(CGRect)frame
{
    if (self = [super initWithFrame:frame]) {
        static const auto defaultProps = std::make_shared<const ReactNavigationSFSymbolViewProps>();
        _props = defaultProps;

        _view = [[ReactNavigationSFSymbolViewImpl alloc] init];

        self.contentView = _view;
    }

    return self;
}

- (void)setSemanticContentAttribute:(UISemanticContentAttribute)semanticContentAttribute
{
    [super setSemanticContentAttribute:semanticContentAttribute];

    _view.semanticContentAttribute = semanticContentAttribute;
}

static ReactNavigationSFSymbolViewImplProps *convertProps(const Props::Shared &props) {
    const auto &viewProps = *std::static_pointer_cast<ReactNavigationSFSymbolViewProps const>(props);

    ReactNavigationSFSymbolViewImplProps *swiftProps = [[ReactNavigationSFSymbolViewImplProps alloc] init];

    swiftProps.name = RCTNSStringFromString(viewProps.name);
    swiftProps.size = viewProps.size;

    swiftProps.weight = static_cast<NSInteger>(viewProps.weight);
    swiftProps.scale = RCTNSStringFromString(toString(viewProps.scale));
    swiftProps.variableValue = viewProps.variableValue;
    swiftProps.variableValueMode = RCTNSStringFromString(toString(viewProps.variableValueMode));
    swiftProps.colorRenderingMode = RCTNSStringFromString(toString(viewProps.colorRenderingMode));
    swiftProps.renderingMode = RCTNSStringFromString(toString(viewProps.renderingMode));

    swiftProps.colorPrimary = RCTUIColorFromSharedColor(viewProps.colorPrimary);
    swiftProps.colorSecondary = RCTUIColorFromSharedColor(viewProps.colorSecondary);
    swiftProps.colorTertiary = RCTUIColorFromSharedColor(viewProps.colorTertiary);

    const auto &effect = viewProps.effect;

    swiftProps.effect = [[ReactNavigationSFSymbolViewImplEffect alloc] init];
    swiftProps.effect.type = RCTNSStringFromString(toString(effect.type));
    swiftProps.effect.speed = effect.speed;
    swiftProps.effect.repeat = RCTNSStringFromString(toString(effect.repeat));
    swiftProps.effect.repeatCount = effect.repeatCount;
    swiftProps.effect.repeatDelay = effect.repeatDelay;
    swiftProps.effect.scope = RCTNSStringFromString(toString(effect.scope));
    swiftProps.effect.direction = RCTNSStringFromString(toString(effect.direction));
    swiftProps.effect.variant = RCTNSStringFromString(toString(effect.variant));
    swiftProps.effect.angle = effect.angle;
    swiftProps.effect.angleSet = effect.angleSet;
    swiftProps.effect.reversing = effect.reversing;
    swiftProps.effect.cumulative = effect.cumulative;
    swiftProps.effect.inactiveLayers = RCTNSStringFromString(toString(effect.inactiveLayers));
    swiftProps.effect.drawDirection = RCTNSStringFromString(toString(effect.drawDirection));

    const auto &contentTransition = viewProps.contentTransition;

    swiftProps.contentTransition = [[ReactNavigationSFSymbolViewImplContentTransition alloc] init];
    swiftProps.contentTransition.type = RCTNSStringFromString(contentTransition.type);
    swiftProps.contentTransition.speed = contentTransition.speed;
    swiftProps.contentTransition.variant = RCTNSStringFromString(contentTransition.variant);
    swiftProps.contentTransition.scope = RCTNSStringFromString(contentTransition.scope);
    swiftProps.contentTransition.magic = contentTransition.magic;

    return swiftProps;
}

- (void)updateProps:(Props::Shared const &)props oldProps:(Props::Shared const &)oldProps
{
    [_view updateProps:convertProps(props) oldProps:convertProps(_props)];
    [super updateProps:props oldProps:oldProps];
}

@end
