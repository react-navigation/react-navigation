#if __has_include("ReactNavigation/ReactNavigation-Swift.h")
#import "ReactNavigation/ReactNavigation-Swift.h"
#else
#import "ReactNavigation-Swift.h"
#endif

#import <React/RCTMountingTransactionObserving.h>
#import <React/RCTViewComponentView.h>
#import <React/UIView+React.h>
#import <UIKit/UIKit.h>

#import <react/renderer/components/ReactNavigationSpec/ComponentDescriptors.h>
#import <react/renderer/components/ReactNavigationSpec/Props.h>

using namespace facebook::react;

@interface ReactNavigationOverlayInsetsViewController : UIViewController

@property (nonatomic, readonly) BOOL isAppearingOrAppeared;

@end

@interface ReactNavigationOverlayInsetsProvider : RCTViewComponentView <RCTMountingTransactionObserving>

- (void)updateAdditionalSafeAreaInsets;

@end

@implementation ReactNavigationOverlayInsetsViewController

- (void)viewWillAppear:(BOOL)animated
{
    [super viewWillAppear:animated];

    _isAppearingOrAppeared = YES;

    [(ReactNavigationOverlayInsetsProvider *)self.view updateAdditionalSafeAreaInsets];
}

- (void)viewDidAppear:(BOOL)animated
{
    [super viewDidAppear:animated];

    _isAppearingOrAppeared = YES;

    [(ReactNavigationOverlayInsetsProvider *)self.view updateAdditionalSafeAreaInsets];
}

- (void)viewWillDisappear:(BOOL)animated
{
    [super viewWillDisappear:animated];

    _isAppearingOrAppeared = NO;
}

- (void)viewDidDisappear:(BOOL)animated
{
    [super viewDidDisappear:animated];

    _isAppearingOrAppeared = NO;
}

@end

@implementation ReactNavigationOverlayInsetsProvider {
    ReactNavigationOverlayInsetsViewController *_viewController;
}

+ (ComponentDescriptorProvider)componentDescriptorProvider
{
    return concreteComponentDescriptorProvider<ReactNavigationOverlayInsetsProviderComponentDescriptor>();
}

- (instancetype)initWithFrame:(CGRect)frame
{
    if (self = [super initWithFrame:frame]) {
        static const auto defaultProps = std::make_shared<const ReactNavigationOverlayInsetsProviderProps>();

        _props = defaultProps;
    }

    return self;
}

- (void)mountingTransactionDidMount:(const MountingTransaction &)transaction
               withSurfaceTelemetry:(const SurfaceTelemetry &)surfaceTelemetry
{
    [self updateViewController];
}

- (void)didMoveToWindow
{
    [super didMoveToWindow];

    [self updateViewController];
}

- (void)willMoveToSuperview:(UIView *)newSuperview
{
    [super willMoveToSuperview:newSuperview];

    if (newSuperview != nil && _viewController == nil) {
        // Give nested controllers a parent before they enter the window.
        _viewController = [ReactNavigationOverlayInsetsViewController new];
        _viewController.view = self;
    }
}

- (void)didMoveToSuperview
{
    [super didMoveToSuperview];

    if (self.superview == nil) {
        // FIXME: Detach the nested providers' controllers before we discard this one,
        // or they keep it as their parent and UIKit throws
        // `UIViewControllerHierarchyInconsistency` when we reinsert the subtree
        // They attach to the new controller on their next update
        for (UIViewController *childViewController in [_viewController.childViewControllers copy]) {
            [childViewController willMoveToParentViewController:nil];
            [childViewController removeFromParentViewController];
        }

        [_viewController willMoveToParentViewController:nil];
        [_viewController removeFromParentViewController];
        // Clear the view association before Fabric can recycle this view.
        _viewController.view = nil;
        _viewController = nil;
    }
}

- (void)updateViewController
{
    // UIKit can temporarily remove the presenting view from the window.
    // Keep the controller attached while the view still belongs to its parent.
    UIViewController *parentViewController = self.superview.reactViewController;

    // UIKit and react-native-screens use the last child view controller for status bar, orientation etc.
    // Unfocused screens can be attached after the focused one, e.g. when the screen above them is removed.
    // So we need to keep the focused screen's controller at the end.
    if (parentViewController != nil && _viewController.parentViewController != parentViewController) {
        [parentViewController addChildViewController:_viewController];
        [_viewController didMoveToParentViewController:parentViewController];

        if (self.window != nil && !_viewController.isAppearingOrAppeared) {
            // FIXME: `additionalSafeAreaInsets` is ignored until the view controller starts appearing
            // UIKit makes a view controller appear when its view is added to the window
            // Here the view is already in the window when we attach the view controller,
            // so we need to run the appearance transition ourselves
            // UIKit skips the transition when the view is added directly to a superview
            // in the window, but starts it when the view enters as part of a larger subtree
            // Running it again unbalances the appearance transitions, so we only run it
            // if the view controller has yet to start appearing
            [_viewController beginAppearanceTransition:YES animated:NO];
            [_viewController endAppearanceTransition];
        }

        if (!self.isScreenFocused) {
            // Adding this screen's controller puts it after the focused screen's controller.
            // The focused screen moves its controller to the end in its own mount callback, which may have already run in this transaction.
            // So we ask the focused screen to update again to move its controller back to the end.
            for (UIViewController *childViewController in parentViewController.childViewControllers) {
                UIView *view = childViewController.viewIfLoaded;

                if ([view isKindOfClass:[ReactNavigationOverlayInsetsProvider class]] &&
                    [(ReactNavigationOverlayInsetsProvider *)view isScreenFocused]) {
                    [(ReactNavigationOverlayInsetsProvider *)view updateViewController];
                    break;
                }
            }
        }
    } else if (self.isScreenFocused) {
        UIViewController *lastViewController = parentViewController.childViewControllers.lastObject;

        // Move the focused screen to the end, but only past unfocused screens to avoid moving back and forth.
        if ([lastViewController.viewIfLoaded isKindOfClass:[ReactNavigationOverlayInsetsProvider class]] &&
            ![(ReactNavigationOverlayInsetsProvider *)lastViewController.viewIfLoaded isScreenFocused]) {
            [_viewController willMoveToParentViewController:nil];
            [_viewController removeFromParentViewController];
            [parentViewController addChildViewController:_viewController];
            [_viewController didMoveToParentViewController:parentViewController];

            [_viewController setNeedsStatusBarAppearanceUpdate];
            [_viewController setNeedsUpdateOfHomeIndicatorAutoHidden];

            if (@available(iOS 16.0, *)) {
                [_viewController setNeedsUpdateOfSupportedInterfaceOrientations];
            } else {
                [UIViewController attemptRotationToDeviceOrientation];
            }
        }
    }

    [self updateAdditionalSafeAreaInsets];
}

- (BOOL)isScreenFocused
{
    return static_cast<const ReactNavigationOverlayInsetsProviderProps &>(*_props).focused;
}

- (void)safeAreaInsetsDidChange
{
    [super safeAreaInsetsDidChange];

    [self updateAdditionalSafeAreaInsets];
}

static CGFloat RoundToPixel(CGFloat value, CGFloat scale)
{
    return round(value * scale) / scale;
}

- (void)updateAdditionalSafeAreaInsets
{
    if (_viewController.parentViewController == nil) {
        return;
    }

    // FIXME: UIKit ignores `additionalSafeAreaInsets` unless the view controller is appearing or has appeared
    // Outside a window, `safeAreaInsets` keeps its last value or stays at zero
    // if the view has never been in a window
    // In either case, `safeAreaInsets` has yet to reflect the current additional insets,
    // so the calculation below would add them again on each call
    // Skip the update until the view enters a window or the controller starts appearing
    if (self.window == nil || !_viewController.isAppearingOrAppeared) {
        return;
    }

    const auto &insets = static_cast<const ReactNavigationOverlayInsetsProviderProps &>(*_props).insets;

    // Using the view's `safeAreaInsets` directly would include transforms.
    // So we use the same logic as LayoutRegionView instead.
    UIEdgeInsets inherited = [ReactNavigationLayoutRegionViewImpl inheritedSafeAreaInsetsOf:self
                                                                                        in:_viewController.parentViewController.view];

    BOOL isRTL = self.effectiveUserInterfaceLayoutDirection == UIUserInterfaceLayoutDirectionRightToLeft;

    UIEdgeInsets wanted = UIEdgeInsetsMake(
        MAX(insets.top, inherited.top),
        MAX(isRTL ? insets.end : insets.start, inherited.left),
        MAX(insets.bottom, inherited.bottom),
        MAX(isRTL ? insets.start : insets.end, inherited.right)
    );

    UIEdgeInsets current = _viewController.additionalSafeAreaInsets;
    UIEdgeInsets safeArea = self.safeAreaInsets;
    CGFloat scale = self.window.screen.scale;

    // FIXME: The props come from JavaScript layout measurements, and Yoga stores
    // them as 32-bit floats that can lie slightly off the pixel grid
    // UIKit rounds the safe area to pixels, so `safeArea - current` can carry
    // a small floating-point error whose sign changes with `current`
    // Round both `safeArea - current` and the final result to the pixel grid,
    // or the inset can fail to settle or flip between two adjacent pixels
    UIEdgeInsets additional = UIEdgeInsetsMake(
        RoundToPixel(MAX(0, wanted.top - RoundToPixel(safeArea.top - current.top, scale)), scale),
        RoundToPixel(MAX(0, wanted.left - RoundToPixel(safeArea.left - current.left, scale)), scale),
        RoundToPixel(MAX(0, wanted.bottom - RoundToPixel(safeArea.bottom - current.bottom, scale)), scale),
        RoundToPixel(MAX(0, wanted.right - RoundToPixel(safeArea.right - current.right, scale)), scale)
    );

    if (!UIEdgeInsetsEqualToEdgeInsets(additional, current)) {
        _viewController.additionalSafeAreaInsets = additional;
    }
}

@end
