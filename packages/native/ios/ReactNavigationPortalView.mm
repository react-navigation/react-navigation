#import <React/RCTConversions.h>
#import <React/RCTMountingTransactionObserving.h>
#import <React/RCTViewComponentView.h>
#import <react/renderer/components/ReactNavigationSpec/ComponentDescriptors.h>
#import <react/renderer/components/ReactNavigationSpec/EventEmitters.h>
#import <react/renderer/components/view/ConcreteViewShadowNode.h>
#import <react/renderer/core/ConcreteComponentDescriptor.h>

#include <optional>

namespace facebook::react {

namespace {

constexpr char PortalViewComponentName[] = "ReactNavigationPortalView";
constexpr char PortalRootViewComponentName[] = "ReactNavigationPortalRootView";

class PortalRootShadowNode final : public ConcreteViewShadowNode<PortalRootViewComponentName> {
public:
    using ConcreteViewShadowNode::ConcreteViewShadowNode;

    static ShadowNodeTraits BaseTraits()
    {
        auto traits = ConcreteViewShadowNode::BaseTraits();
        traits.set(ShadowNodeTraits::Trait::RootNodeKind);
        return traits;
    }
};

class PortalShadowNode final : public ConcreteViewShadowNode<
    PortalViewComponentName,
    ReactNavigationPortalViewProps,
    ReactNavigationPortalViewEventEmitter,
    Rect> {
public:
    using ConcreteViewShadowNode::ConcreteViewShadowNode;

    static ShadowNodeTraits BaseTraits()
    {
        auto traits = ConcreteViewShadowNode::BaseTraits();
        traits.set(ShadowNodeTraits::Trait::Unstable_uncullableView);
        return traits;
    }

    Point getContentOriginOffset(bool) const override
    {
        // Fabric measures up to the viewless root above the portal.
        return getStateData().origin - getLayoutMetrics().frame.origin;
    }
};

class PortalComponentDescriptor final : public ConcreteComponentDescriptor<PortalShadowNode> {
public:
    using ConcreteComponentDescriptor::ConcreteComponentDescriptor;

    void adopt(ShadowNode &shadowNode) const override
    {
        auto &portalShadowNode = static_cast<PortalShadowNode &>(shadowNode);
        portalShadowNode.setSize(portalShadowNode.getStateData().size);
        portalShadowNode.setPositionType(YGPositionTypeAbsolute);

        ConcreteComponentDescriptor::adopt(shadowNode);
    }
};

} // namespace

} // namespace facebook::react

using namespace facebook::react;

@interface ReactNavigationPortalRootView : RCTViewComponentView
@end

@implementation ReactNavigationPortalRootView

+ (ComponentDescriptorProvider)componentDescriptorProvider
{
    return concreteComponentDescriptorProvider<ConcreteComponentDescriptor<PortalRootShadowNode>>();
}

@end

@interface ReactNavigationPortalHostView : RCTViewComponentView <RCTMountingTransactionObserving>
@end

@interface ReactNavigationPortalContentView : UIView
@end

@implementation ReactNavigationPortalContentView

- (UIView *)hitTest:(CGPoint)point withEvent:(UIEvent *)event
{
    UIView *view = [super hitTest:point withEvent:event];
    return view == self ? nil : view;
}

@end

@interface ReactNavigationPortalView : RCTViewComponentView
@property (nonatomic, readonly) UIView *portalContentView;
- (void)updateHostFrame;
@end

static NSMutableArray<ReactNavigationPortalView *> *visiblePortals()
{
    static NSMutableArray<ReactNavigationPortalView *> *portals = [NSMutableArray new];
    return portals;
}

static ReactNavigationPortalView *lastVisiblePortal(NSString *name);

@implementation ReactNavigationPortalHostView {
    NSString *_name;
    __weak ReactNavigationPortalView *_portal;
    std::optional<bool> _active;
}

+ (ComponentDescriptorProvider)componentDescriptorProvider
{
    return concreteComponentDescriptorProvider<ReactNavigationPortalHostViewComponentDescriptor>();
}

- (instancetype)initWithFrame:(CGRect)frame
{
    if (self = [super initWithFrame:frame]) {
        // FIXME:
        // In debug builds, RCTViewComponentView crashes if _props is still ViewProps on the first update.
        // Start with the default props of our own props type.
        static const auto defaultProps = std::make_shared<const ReactNavigationPortalHostViewProps>();

        _props = defaultProps;
    }

    return self;
}

- (void)updateProps:(const Props::Shared &)props oldProps:(const Props::Shared &)oldProps
{
    [super updateProps:props oldProps:oldProps];

    NSString *name = RCTNSStringFromStringNilIfEmpty(static_cast<const ReactNavigationPortalHostViewProps &>(*props).name);

    if (_name != name && ![_name isEqualToString:name]) {
        [self setPortal:nil];
        _name = name;
    }
}

- (void)didMoveToWindow
{
    [super didMoveToWindow];

    if (self.window == nil && !_active.value_or(false)) {
        [self setPortal:nil];
    }

    [_portal updateHostFrame];
}

- (void)setPortal:(ReactNavigationPortalView *)portal
{
    UIView *contentView = _portal.portalContentView;

    if (_portal != portal && contentView.superview == self) {
        [contentView removeFromSuperview];
    }

    _portal = portal;
    contentView = portal.portalContentView;

    if (contentView != nil && contentView.superview != self) {
        contentView.frame = self.bounds;
        [self addSubview:contentView];
    }
}

- (void)mountingTransactionDidMount:(const MountingTransaction &)transaction
               withSurfaceTelemetry:(const SurfaceTelemetry &)surfaceTelemetry
{
    ReactNavigationPortalView *portal = lastVisiblePortal(_name);

    // Keep the outgoing content attached while UIKit animates the accessory out.
    if (portal != nil || self.window == nil) {
        [self setPortal:portal];
    }

    [portal updateHostFrame];

    bool active = portal != nil;

    if (_active != active && _eventEmitter != nullptr) {
        _active = active;

        static_cast<const ReactNavigationPortalHostViewEventEmitter &>(*_eventEmitter)
            .onActiveChange({active});
    }
}

- (void)prepareForRecycle
{
    [self invalidate];
    [super prepareForRecycle];
}

- (void)invalidate
{
    [self setPortal:nil];
    _name = nil;
    _active.reset();
}

@end

@implementation ReactNavigationPortalView {
    NSString *_visibleHostName;
    PortalShadowNode::ConcreteState::Shared _state;
}

static ReactNavigationPortalView *lastVisiblePortal(NSString *name)
{
    for (ReactNavigationPortalView *portal in visiblePortals().reverseObjectEnumerator) {
        if ([portal->_visibleHostName isEqualToString:name]) {
            return portal;
        }
    }

    return nil;
}

+ (ComponentDescriptorProvider)componentDescriptorProvider
{
    return concreteComponentDescriptorProvider<PortalComponentDescriptor>();
}

- (instancetype)initWithFrame:(CGRect)frame
{
    if (self = [super initWithFrame:frame]) {
        static const auto defaultProps = std::make_shared<const ReactNavigationPortalViewProps>();

        _props = defaultProps;
        _portalContentView = [ReactNavigationPortalContentView new];
        _portalContentView.autoresizingMask = UIViewAutoresizingFlexibleWidth | UIViewAutoresizingFlexibleHeight;
    }

    return self;
}

- (void)updateProps:(const Props::Shared &)props oldProps:(const Props::Shared &)oldProps
{
    [super updateProps:props oldProps:oldProps];

    const auto &portalProps = static_cast<const ReactNavigationPortalViewProps &>(*props);
    [self setVisibleHostName:portalProps.visible ? RCTNSStringFromStringNilIfEmpty(portalProps.hostName) : nil];
}

- (void)setVisibleHostName:(NSString *)name
{
    if (_visibleHostName == name || [_visibleHostName isEqualToString:name]) {
        return;
    }

    auto *portals = visiblePortals();

    [portals removeObject:self];
    _visibleHostName = name;

    if (name != nil) {
        [portals addObject:self];
    }
}

- (void)updateHostFrame
{
    UIView *host = _portalContentView.superview;
    UIWindow *window = host.window;

    if (_state == nullptr || window == nil) {
        return;
    }

    auto state = std::static_pointer_cast<const PortalShadowNode::ConcreteState>(_state->getMostRecentState());
    auto frame = RCTRectFromCGRect({[host convertPoint:CGPointZero toView:window], host.bounds.size});

    if (state != nullptr && state->getData() != frame) {
        state->updateState(std::move(frame), EventQueue::UpdateMode::unstable_Immediate);
    }
}

- (void)mountChildComponentView:(UIView<RCTComponentViewProtocol> *)child index:(NSInteger)index
{
    [_portalContentView insertSubview:child atIndex:index];
}

- (void)unmountChildComponentView:(UIView<RCTComponentViewProtocol> *)child index:(NSInteger)index
{
    [child removeFromSuperview];
}

- (void)updateState:(const State::Shared &)state oldState:(const State::Shared &)oldState
{
    [super updateState:state oldState:oldState];
    _state = std::static_pointer_cast<const PortalShadowNode::ConcreteState>(state);
}

- (void)prepareForRecycle
{
    [self invalidate];
    [super prepareForRecycle];
}

- (void)invalidate
{
    _state.reset();
    [self setVisibleHostName:nil];
    [_portalContentView removeFromSuperview];
}

@end
