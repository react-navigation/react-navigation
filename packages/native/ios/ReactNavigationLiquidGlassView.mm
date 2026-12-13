#import "ReactNavigationLiquidGlassModule.h"

#import <React/RCTViewComponentView.h>
#import <react/renderer/components/ReactNavigationSpec/ComponentDescriptors.h>
#import <react/renderer/components/ReactNavigationSpec/Props.h>

using namespace facebook::react;

@interface ReactNavigationLiquidGlassView : RCTViewComponentView
@end

@implementation ReactNavigationLiquidGlassView {
    UIVisualEffectView *_view;
}

+ (ComponentDescriptorProvider)componentDescriptorProvider
{
    return concreteComponentDescriptorProvider<ReactNavigationLiquidGlassViewComponentDescriptor>();
}

- (instancetype)initWithFrame:(CGRect)frame
{
    if (self = [super initWithFrame:frame]) {
        static const auto defaultProps = std::make_shared<const ReactNavigationLiquidGlassViewProps>();
        _props = defaultProps;

        _view = [[UIVisualEffectView alloc] initWithFrame:self.bounds];
        _view.autoresizingMask = UIViewAutoresizingFlexibleWidth | UIViewAutoresizingFlexibleHeight;

        [self addSubview:_view];
    }

    return self;
}

- (void)updateProps:(Props::Shared const &)props oldProps:(Props::Shared const &)oldProps
{
    const auto &oldViewProps = *std::static_pointer_cast<ReactNavigationLiquidGlassViewProps const>(_props);
    const auto &newViewProps = *std::static_pointer_cast<ReactNavigationLiquidGlassViewProps const>(props);

    switch (newViewProps.colorScheme) {
        case ReactNavigationLiquidGlassViewColorScheme::Light:
            _view.overrideUserInterfaceStyle = UIUserInterfaceStyleLight;
            break;
        case ReactNavigationLiquidGlassViewColorScheme::Dark:
            _view.overrideUserInterfaceStyle = UIUserInterfaceStyleDark;
            break;
        case ReactNavigationLiquidGlassViewColorScheme::System:
            _view.overrideUserInterfaceStyle = UIUserInterfaceStyleUnspecified;
            break;
    }

    const BOOL interactiveChanged = oldViewProps.interactive != newViewProps.interactive;

    [super updateProps:props oldProps:oldProps];

    // Changing `isInteractive` on an existing effect doesn't change anything
    // So we remove the effect and apply a new one with the updated value
    if (interactiveChanged && self.window != nil) {
        [self setEffectWithoutAnimation:nil];
        [self setupEffect];
    }
}

- (void)finalizeUpdates:(RNComponentViewUpdateMask)updateMask
{
    [super finalizeUpdates:updateMask];

    if (@available(iOS 26.0, tvOS 26.0, *)) {
        const auto radii = _props->resolveBorderMetrics(_layoutMetrics).borderRadii;

        auto cornerRadius = [](const CornerRadii &radius) {
            return [UICornerRadius fixedRadius:MAX(radius.horizontal, radius.vertical)];
        };

        _view.cornerConfiguration = [UICornerConfiguration configurationWithTopLeftRadius:cornerRadius(radii.topLeft)
                                                                           topRightRadius:cornerRadius(radii.topRight)
                                                                         bottomLeftRadius:cornerRadius(radii.bottomLeft)
                                                                        bottomRightRadius:cornerRadius(radii.bottomRight)];
    }
}

- (UIView *)hitTest:(CGPoint)point withEvent:(UIEvent *)event
{
    UIView *view = [super hitTest:point withEvent:event];

    if (_props->pointerEvents == PointerEventsMode::BoxNone && (view == _view || view == _view.contentView)) {
        return nil;
    }

    return view;
}

- (void)mountChildComponentView:(UIView<RCTComponentViewProtocol> *)childComponentView index:(NSInteger)index
{
    [_view.contentView insertSubview:childComponentView atIndex:index];
}

- (void)unmountChildComponentView:(UIView<RCTComponentViewProtocol> *)childComponentView index:(NSInteger)index
{
    [childComponentView removeFromSuperview];
}

- (void)willMoveToWindow:(UIWindow *)newWindow
{
    [super willMoveToWindow:newWindow];

    if (self.window != nil && self.window != newWindow) {
        [self setEffectWithoutAnimation:nil];
    }
}

- (void)didMoveToWindow
{
    [super didMoveToWindow];

    if (self.window != nil) {
        [self setupEffect];
    }
}

- (void)setupEffect
{
    if (@available(iOS 26.0, tvOS 26.0, *)) {
        if (![ReactNavigationLiquidGlassModule isSupported]) {
            return;
        }

        const auto &viewProps = *std::static_pointer_cast<ReactNavigationLiquidGlassViewProps const>(_props);

        UIGlassEffect *effect = [UIGlassEffect effectWithStyle:UIGlassEffectStyleRegular];

        effect.interactive = viewProps.interactive;

        [self setEffectWithoutAnimation:effect];
    }
}

- (void)setEffectWithoutAnimation:(UIVisualEffect *)effect
{
    [UIView performWithoutAnimation:^{
        self->_view.effect = effect;
    }];
}

@end
