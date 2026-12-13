#import "ReactNavigationLiquidGlassModule.h"

#import <React/RCTViewComponentView.h>
#import <react/renderer/components/ReactNavigationSpec/ComponentDescriptors.h>
#import <react/renderer/components/ReactNavigationSpec/Props.h>

using namespace facebook::react;

@interface ReactNavigationLiquidGlassContainerView : RCTViewComponentView
@end

@implementation ReactNavigationLiquidGlassContainerView {
    UIVisualEffectView *_view;
}

+ (ComponentDescriptorProvider)componentDescriptorProvider
{
    return concreteComponentDescriptorProvider<ReactNavigationLiquidGlassContainerViewComponentDescriptor>();
}

- (instancetype)initWithFrame:(CGRect)frame
{
    if (self = [super initWithFrame:frame]) {
        static const auto defaultProps = std::make_shared<const ReactNavigationLiquidGlassContainerViewProps>();
        _props = defaultProps;

        _view = [[UIVisualEffectView alloc] initWithFrame:self.bounds];
        _view.autoresizingMask = UIViewAutoresizingFlexibleWidth | UIViewAutoresizingFlexibleHeight;

        [self addSubview:_view];
    }

    return self;
}

- (void)updateProps:(Props::Shared const &)props oldProps:(Props::Shared const &)oldProps
{
    const auto &oldViewProps = *std::static_pointer_cast<ReactNavigationLiquidGlassContainerViewProps const>(_props);
    const auto &newViewProps = *std::static_pointer_cast<ReactNavigationLiquidGlassContainerViewProps const>(props);

    if (@available(iOS 26.0, tvOS 26.0, *)) {
        if ([ReactNavigationLiquidGlassModule isSupported] && (_view.effect == nil || oldViewProps.spacing != newViewProps.spacing)) {
            UIGlassContainerEffect *effect = [UIGlassContainerEffect new];

            effect.spacing = newViewProps.spacing;

            [UIView performWithoutAnimation:^{
                self->_view.effect = effect;
            }];
        }
    }

    [super updateProps:props oldProps:oldProps];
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

@end
