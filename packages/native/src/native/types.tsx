import type * as React from 'react';
import type {
  ColorValue,
  HostInstance,
  NativeSyntheticEvent,
  StyleProp,
  ViewStyle,
} from 'react-native';

import type { LocaleDirection, SFSymbolNames } from '../types';
import type { FONT_WEIGHTS } from './constants';
import type { MaterialSymbolName } from './MaterialSymbolData';

export type MaterialSymbolOptions = {
  /**
   * The name of the Material Symbol to display.
   */
  name: MaterialSymbolName;
  /**
   * The variant of the symbol.
   *
   * Can be customized using `react-navigation` key in `package.json`:
   *
   * ```json
   * "react-navigation": {
   *   "material-symbols": {
   *     "fonts": [
   *       {
   *         "variant": "rounded",
   *         "weights": [300],
   *         "fills": [0, 1]
   *       }
   *     ]
   *   }
   * }
   * ```
   *
   * Automatically set if a single variant is available.
   *
   * @default 'outlined'
   */
  variant?: 'outlined' | 'rounded' | 'sharp' | undefined;
  /**
   * The weight of the symbol.
   *
   * Can be customized using `react-navigation` key in `package.json`:
   *
   * ```json
   * "react-navigation": {
   *   "material-symbols": {
   *     "fonts": [
   *       {
   *         "variant": "rounded",
   *         "weights": [300],
   *         "fills": [0, 1]
   *       }
   *     ]
   *   }
   * }
   * ```
   *
   * Only numeric weights are supported in the configuration.
   *
   * Automatically set if a single weight is available.
   *
   * @default 400
   */
  weight?:
    | 'thin'
    | 'ultralight'
    | 'light'
    | 'regular'
    | 'medium'
    | 'semibold'
    | 'bold'
    | 100
    | 200
    | 300
    | 400
    | 500
    | 600
    | 700
    | undefined;
  /**
   * Whether to use the filled version of the symbol.
   *
   * Can be customized using `react-navigation` key in `package.json`:
   *
   * ```json
   * "react-navigation": {
   *   "material-symbols": {
   *     "fonts": [
   *       {
   *         "variant": "rounded",
   *         "weights": [300],
   *         "fills": [0, 1]
   *       }
   *     ]
   *   }
   * }
   * ```
   *
   * Here:
   * - `0`: Unfilled version
   * - `1`: Filled version
   *
   * Automatically set if a single fill is available.
   *
   * @default false
   */
  fill?: boolean | undefined;
  /**
   * The size of the symbol.
   *
   * @default 24
   */
  size?: number | undefined;
  /**
   * The color of the symbol.
   *
   * @default 'black'
   */
  color?: ColorValue | undefined;
};

export type MaterialSymbolImageSourceOptions = MaterialSymbolOptions & {
  /**
   * The layout direction to render the symbol for.
   *
   * Symbols that support auto-mirroring are flipped horizontally in RTL.
   *
   * @default I18nManager.getConstants().isRTL ? 'rtl' : 'ltr'
   */
  direction?: LocaleDirection | undefined;
};

type SFSymbolScale = 'small' | 'medium' | 'large';

type SFSymbolRenderingMode =
  | 'monochrome'
  | 'hierarchical'
  | 'palette'
  | 'multicolor';

export type SFSymbolEffectName =
  | 'bounce'
  | 'pulse'
  | 'appear'
  | 'disappear'
  | 'variableColor'
  | 'scale'
  | 'breathe'
  | 'wiggle'
  | 'rotate'
  | 'drawOn'
  | 'drawOff';

export type SFSymbolContentTransitionEffect = 'automatic' | 'replace';

export type SFSymbolEffectRepeat =
  | 'continuous'
  | 'nonRepeating'
  | {
      /**
       * Number of times to repeat the effect.
       */
      count?: number | undefined;
      /**
       * Delay in seconds between repeated effect cycles.
       */
      delay?: number | undefined;
    };

export type SFSymbolEffectScope = 'byLayer' | 'wholeSymbol' | 'individually';

export type SFSymbolEffectDirection =
  | 'up'
  | 'down'
  | 'left'
  | 'right'
  | 'forward'
  | 'backward'
  | 'clockwise'
  | 'counterClockwise';

export type SFSymbolBreatheVariant = 'plain' | 'pulse';

export type SFSymbolDrawDirection = 'reversed' | 'nonReversed';

export type SFSymbolInactiveLayers = 'hide' | 'dim';

type SFSymbolEffectBaseConfig = {
  /**
   * Speed multiplier for the effect.
   *
   * @default 1
   */
  speed?: number | undefined;
  /**
   * Repeat behavior for the effect. Use an object for periodic repeats.
   */
  repeat?: SFSymbolEffectRepeat | undefined;
};

type SFSymbolScopedEffectConfig = SFSymbolEffectBaseConfig & {
  /**
   * Whether to animate the whole symbol at once or by layer.
   *
   * @default 'byLayer'
   */
  scope?: Extract<SFSymbolEffectScope, 'byLayer' | 'wholeSymbol'> | undefined;
};

type SFSymbolDirectionalEffectName = 'bounce' | 'appear' | 'disappear';

type SFSymbolDirectionalEffectConfig = SFSymbolScopedEffectConfig & {
  /**
   * The symbol effect to apply.
   */
  type: SFSymbolDirectionalEffectName;
  /**
   * The direction the symbol moves during the effect.
   */
  direction?: 'up' | 'down' | undefined;
};

type SFSymbolScaleEffectConfig = SFSymbolScopedEffectConfig & {
  /**
   * The symbol effect to apply.
   */
  type: 'scale';
  /**
   * Whether the symbol scales up or down.
   */
  direction?: 'up' | 'down' | undefined;
};

type SFSymbolBasicScopedEffectConfig = SFSymbolScopedEffectConfig & {
  /**
   * The symbol effect to apply.
   */
  type: 'pulse';
};

type SFSymbolBreatheEffectConfig = SFSymbolScopedEffectConfig & {
  /**
   * The symbol effect to apply.
   */
  type: 'breathe';
  /**
   * The breathe effect variant.
   */
  variant?: SFSymbolBreatheVariant | undefined;
};

type SFSymbolWiggleEffectConfig = SFSymbolScopedEffectConfig & {
  /**
   * The symbol effect to apply.
   */
  type: 'wiggle';
  /**
   * The direction the symbol wiggles toward.
   */
  direction?: SFSymbolEffectDirection | undefined;
  /**
   * A custom wiggle angle in degrees. Overrides `direction` when set.
   */
  angle?: number | undefined;
};

type SFSymbolRotateEffectConfig = SFSymbolScopedEffectConfig & {
  /**
   * The symbol effect to apply.
   */
  type: 'rotate';
  /**
   * Which way the symbol rotates.
   */
  direction?: 'clockwise' | 'counterClockwise' | undefined;
};

type SFSymbolDrawEffectConfig = SFSymbolEffectBaseConfig & {
  /**
   * The symbol effect to apply.
   */
  type: 'drawOn';
  /**
   * Whether to animate the whole symbol at once, by layer, or individually.
   *
   * @default 'byLayer'
   */
  scope?: SFSymbolEffectScope | undefined;
};

type SFSymbolDrawOffEffectConfig = SFSymbolEffectBaseConfig & {
  /**
   * The symbol effect to apply.
   */
  type: 'drawOff';
  /**
   * Whether to animate the whole symbol at once, by layer, or individually.
   *
   * @default 'byLayer'
   */
  scope?: SFSymbolEffectScope | undefined;
  /**
   * Whether the draw-off animation follows the symbol's authored draw
   * order or plays it in reverse.
   * - `nonReversed`: follows the symbol's draw order.
   * - `reversed`: plays it in reverse.
   */
  drawDirection?: SFSymbolDrawDirection | undefined;
};

type SFSymbolVariableColorEffectConfig = SFSymbolEffectBaseConfig & {
  /**
   * The symbol effect to apply.
   */
  type: 'variableColor';
  /**
   * Whether the variable color effect reverses with each cycle.
   *
   * @default false
   */
  reversing?: boolean | undefined;
  /**
   * Whether layers light up cumulatively and stay active through the
   * cycle, rather than one at a time.
   *
   * @default false
   */
  cumulative?: boolean | undefined;
  /**
   * How layers that aren't currently active are displayed.
   * - `hide`: inactive layers are invisible.
   * - `dim`: inactive layers stay visible but faded.
   *
   * Defaults to the symbol's standard appearance when unset.
   */
  inactiveLayers?: SFSymbolInactiveLayers | undefined;
};

type SFSymbolEffectConfig =
  | SFSymbolDirectionalEffectConfig
  | SFSymbolScaleEffectConfig
  | SFSymbolBasicScopedEffectConfig
  | SFSymbolBreatheEffectConfig
  | SFSymbolWiggleEffectConfig
  | SFSymbolRotateEffectConfig
  | SFSymbolDrawEffectConfig
  | SFSymbolDrawOffEffectConfig
  | SFSymbolVariableColorEffectConfig;

export type SFSymbolContentTransitionScope = 'byLayer' | 'wholeSymbol';

export type SFSymbolReplaceTransitionVariant = 'downUp' | 'upUp' | 'offUp';

type SFSymbolContentTransitionBaseConfig = {
  /**
   * Speed multiplier for the transition.
   *
   * @default 1
   */
  speed?: number | undefined;
};

type SFSymbolContentTransitionConfig =
  | (SFSymbolContentTransitionBaseConfig & {
      /**
       * The transition effect to apply when the symbol `name` or `variableValue` changes.
       */
      type: 'automatic';
    })
  | (SFSymbolContentTransitionBaseConfig & {
      /**
       * The transition effect to apply when the symbol `name` or `variableValue` changes.
       */
      type: 'replace';
      /**
       * The direction the outgoing and incoming symbols move.
       * - `downUp`: the old symbol slides down, the new one comes up.
       * - `upUp`: both the old and new symbols move up.
       * - `offUp`: the old symbol fades in place, the new one comes up.
       */
      variant?: SFSymbolReplaceTransitionVariant | undefined;
      /**
       * Whether to transition the whole symbol at once or by layer.
       *
       * @default 'byLayer'
       */
      scope?: SFSymbolContentTransitionScope | undefined;
      /**
       * Whether to prefer Magic Replace when possible.
       *
       * Falls back to regular Replace on iOS 17.
       *
       * @default false
       */
      magic?: boolean | undefined;
    });

type SFSymbolEffect = SFSymbolEffectName | SFSymbolEffectConfig;

type SFSymbolContentTransition =
  | SFSymbolContentTransitionEffect
  | SFSymbolContentTransitionConfig;

type SFSymbolVariableValueMode = 'automatic' | 'color' | 'draw';

type SFSymbolColorRenderingMode = 'automatic' | 'flat' | 'gradient';

export type SFSymbolOptions = {
  /**
   * The name of the SF Symbol to display.
   */
  name:
    | import('sf-symbols-typescript').SFSymbol
    | Extract<keyof SFSymbolNames, string>;
  /**
   * The size of the symbol.
   *
   * @default 24
   */
  size?: number | undefined;
  /**
   * The color of the symbol.
   * Used as the tint color in monochrome mode, and as the fallback for
   * `colors.primary` in hierarchical and palette modes.
   *
   * @default 'black'
   */
  color?: ColorValue | undefined;
  /**
   * The weight of the symbol.
   *
   * @default 'regular'
   */
  weight?:
    | keyof typeof FONT_WEIGHTS
    | (typeof FONT_WEIGHTS)[keyof typeof FONT_WEIGHTS]
    | undefined;
  /**
   * The symbol's scale variant (`small`, `medium`, or `large`).
   *
   * @default 'medium'
   */
  scale?: SFSymbolScale | undefined;
  /**
   * The value used to customize variable symbols.
   * Must be between `0` and `1`.
   *
   * Variable symbols (e.g. `wifi`, `speaker.wave.3`) have layers that
   * activate progressively to represent a magnitude. This controls how
   * many are shown: `0` renders the fewest, `1` the full symbol.
   *
   * Has no effect on symbols that aren't variable.
   */
  variableValue?: number | undefined;
  /**
   * How the partial state from `variableValue` is rendered.
   * - `automatic`: the system chooses based on the symbol.
   * - `color`: fades inactive layers using opacity.
   * - `draw`: partially draws layers instead of fading them.
   *
   * Requires iOS 26+. Ignored on earlier versions.
   *
   * @default 'automatic'
   */
  variableValueMode?: SFSymbolVariableValueMode | undefined;
  /**
   * The rendering mode of the symbol.
   * - `monochrome`: Single color tint (default).
   * - `hierarchical`: Derived hierarchy from a single color.
   * - `palette`: Explicit colors for each layer.
   * - `multicolor`: Uses the symbol's built-in multicolor scheme.
   *
   * @default 'monochrome'
   */
  renderingMode?: SFSymbolRenderingMode | undefined;
  /**
   * The colors for non-monochrome rendering modes.
   * - `hierarchical`: uses `primary` as the base color.
   * - `palette`: uses `primary`, `secondary`, and `tertiary` for each layer.
   * - `multicolor`: ignored.
   *
   * Falls back to `color` for `primary` if not specified.
   */
  colors?:
    | {
        primary?: ColorValue | undefined;
        secondary?: ColorValue | undefined;
        tertiary?: ColorValue | undefined;
      }
    | undefined;
  /**
   * How color is applied across the symbol's layers.
   * - `automatic`: the system chooses based on the symbol.
   * - `flat`: a solid color per layer.
   * - `gradient`: a gradient derived from each layer's color.
   *
   * Requires iOS 26+. Ignored on earlier versions.
   *
   * @default 'automatic'
   */
  colorRenderingMode?: SFSymbolColorRenderingMode | undefined;
  /**
   * The effect to apply to the symbol.
   *
   * Requires iOS 17+. Effects introduced in later iOS versions are ignored
   * on earlier versions.
   */
  effect?: SFSymbolEffect | undefined;
  /**
   * The content transition to apply when the symbol `name` or `variableValue` changes.
   *
   * Requires iOS 17+. Ignored on earlier versions.
   */
  contentTransition?: SFSymbolContentTransition | undefined;
};

export type ReservedRegion = {
  /**
   * The identifier of the region.
   */
  id: number;
  /**
   * The kind of the region.
   * - `occlusion` - where content is covered by an element, such as Dynamic Island, camera, or window controls
   * - `division` - where content splits into separate regions, such as at the fold of a hinge
   *
   * This can be used to decide how to place and layout your content:
   * - Content should be placed outside of `occlusion` regions.
   * - Content can be arranged into separate sections on each side of `division` regions.
   */
  kind: 'occlusion' | 'division';
  /**
   * The rect of the region relative to the view's coordinates, including the margins.
   */
  frame: { x: number; y: number; width: number; height: number };
  /**
   * The margins included in the frame around the reserved rect for interactive content.
   */
  margins: { top: number; right: number; bottom: number; left: number };
  /**
   * Whether the region is currently active.
   *
   * A region can become active or inactive as conditions change.
   * An active region currently affects your view. An inactive region doesn’t.
   *
   * For example, the fold of iPhone Duo is active when the device is partially open,
   * and inactive when it’s fully open.
   */
  active: boolean;
};

export type ReservedRegionsChangeEvent = {
  /**
   * The reserved regions that overlap the view.
   */
  regions: ReservedRegion[];
  /**
   * The size of the view when the regions were read.
   */
  size: { width: number; height: number };
};

export type ReservedRegionsViewProps = {
  /**
   * Callback called with an event containing the reserved regions.
   */
  onRegionsChange?:
    | ((event: NativeSyntheticEvent<ReservedRegionsChangeEvent>) => void)
    | undefined;
  /**
   * Content to render inside the view.
   */
  children?: React.ReactNode;
  /**
   * Style object for the view.
   */
  style?: (React.CSSProperties & ViewStyle) | undefined;
  /**
   * Ref to the underlying native view or DOM element.
   */
  ref?: React.Ref<HostInstance | HTMLDivElement> | undefined;
};

type Edge = 'top' | 'bottom' | 'start' | 'end';

export type LayoutRegionInsetsChangeEvent = {
  /**
   * The insets of the region for the view.
   */
  insets: Record<Edge, number>;
};

export type LayoutRegionViewProps = (
  | {
      /**
       * The layout region to get the insets from:
       * - `safeArea` - the area that isn't covered by system UI, such as the status bar, the navigation bar or window controls.
       * - `margins` - the safe area with additional spacing from the edges, such as for content in a container.
       * - `readableContent` - the area with a comfortable width for reading text. Requires iOS 26+.
       */
      region: 'safeArea' | 'margins' | 'readableContent';
      /**
       * The direction to inset the content in to avoid the corners of the window.
       * e.g. on iPadOS, the content is placed next to the window controls with `horizontal`,
       * and below the window controls with `vertical`.
       *
       * The region isn't adapted to the corners if not specified.
       *
       * Requires iOS 26+. Ignored on older versions.
       */
      cornerAdaptation?: 'horizontal' | 'vertical' | undefined;
    }
  | {
      /**
       * The layout region to get the insets from:
       * - `bar` - the area for the content of a bar, such as a header
       *
       * Requires iOS 27.1+. The insets are 0 on older versions.
       */
      region: 'bar';
      /**
       * The edge where the bar is placed.
       */
      onEdge: Edge;
      /**
       * The size of the bar's content perpendicular to the edge.
       * e.g. the height of the content of a header on the top edge.
       */
      extent: number;
    }
) & {
  /**
   * The edges to apply the insets of the region to as padding, and how they're combined with the padding from `style`:
   * - `additive` - the inset is added to the padding from `style`
   * - `maximum` - the larger of the inset and the padding from `style` is used
   *
   * Non-numeric values for padding (such as percentages) are treated as 0 when there's an inset.
   *
   * If `edges` is not specified, or a particular edge is not included in `edges`,
   * the insets for that edge are not applied as the padding.
   */
  edges?: Partial<Record<Edge, 'additive' | 'maximum'>> | undefined;
  /**
   * Callback called with an event containing the insets of the region on measurement and changes.
   */
  onInsetsChange?:
    | ((event: NativeSyntheticEvent<LayoutRegionInsetsChangeEvent>) => void)
    | undefined;
  /**
   * Style object for the view.
   */
  style?: (React.CSSProperties & ViewStyle) | undefined;
  /**
   * Content to lay out inside the region.
   */
  children?: React.ReactNode;
  /**
   * Ref to the underlying native view or DOM element.
   */
  ref?: React.Ref<HostInstance | HTMLDivElement> | undefined;
};

export type LiquidGlassViewProps = {
  /**
   * Whether it reacts to touch and pointer interactions.
   *
   * @default false
   */
  interactive?: boolean | undefined;
  /**
   * Color scheme used for the glass and its content.
   *
   * @default 'system'
   */
  colorScheme?: 'light' | 'dark' | 'system' | undefined;
  /**
   * Style object for the view.
   */
  style?: StyleProp<ViewStyle> | undefined;
  /**
   * Content to render inside the glass.
   */
  children?: React.ReactNode;
  /**
   * Ref to the underlying native view or DOM element.
   */
  ref?: React.Ref<HostInstance | HTMLDivElement> | undefined;
};

export type LiquidGlassContainerViewProps = {
  /**
   * Distance between glass views at which they start to merge.
   *
   * @default 0
   */
  spacing?: number | undefined;
  /**
   * Whether the element is exposed to an accessibility API.
   *
   * @default false
   */
  'aria-hidden'?: boolean | undefined;
  /**
   * Style object for the view.
   */
  style?: StyleProp<ViewStyle> | undefined;
  /**
   * Glass views to render inside the container.
   */
  children?: React.ReactNode;
  /**
   * Ref to the underlying native view or DOM element.
   */
  ref?: React.Ref<HostInstance | HTMLDivElement> | undefined;
};

/**
 * The type of insets to measure on Android:
 * - `systemBars` - the status bar, the navigation bar, the caption bar and system overlays
 * - `statusBars` - the status bar
 * - `navigationBars` - the navigation bar
 * - `captionBar` - the caption bar of the window, such as in freeform windows
 * - `displayCutout` - the area cut out of the display, such as for the camera
 * - `ime` - the on-screen keyboard
 * - `systemGestures` - the areas where system gestures have priority over the gestures of the app
 * - `mandatorySystemGestures` - the areas where system gestures always have priority
 * - `tappableElement` - the areas where taps are handled by system UI instead of the app
 * - `custom` - the insets from the `OverlayInsetsProvider` components above the view, such as for headers and tab bars from navigators
 */
export type WindowInsetsType =
  | 'systemBars'
  | 'statusBars'
  | 'navigationBars'
  | 'captionBar'
  | 'displayCutout'
  | 'ime'
  | 'systemGestures'
  | 'mandatorySystemGestures'
  | 'tappableElement'
  | 'custom';

export type WindowInsetsChangeEvent = {
  /**
   * The window insets for the view.
   */
  insets: Record<Edge, number>;
};

export type WindowInsetsViewProps = {
  /**
   * The types of insets to measure.
   *
   * When multiple types are specified, the largest inset of the types is used on each edge.
   */
  types: readonly WindowInsetsType[];
  /**
   * Whether to measure the insets that the system bars have when visible, even while they're hidden.
   * It can be used to prevent layout shifts when the system bars appear or disappear.
   *
   * This option has no effect on `ime` insets.
   *
   * @default false
   */
  ignoreVisibility?: boolean | undefined;
  /**
   * The edges to apply the window insets to as padding, and how they're combined with the padding from `style`:
   * - `additive` - the inset is added to the padding from `style`
   * - `maximum` - the larger of the inset and the padding from `style` is used
   *
   * Non-numeric values for padding (such as percentages) are treated as 0 when there's an inset.
   *
   * If `edges` is not specified, or a particular edge is not included in `edges`,
   * the insets for that edge are not applied as the padding.
   */
  edges?: Partial<Record<Edge, 'additive' | 'maximum'>> | undefined;
  /**
   * Callback called with an event containing the window insets on measurement and changes.
   *
   * The insets are measured each frame during animations on Android 11 and later,
   * but fewer events are delivered when the JS thread is busy.
   * Inside a `react-native-screens` form sheet, only the final insets of an animation are delivered.
   */
  onInsetsChange?:
    | ((event: NativeSyntheticEvent<WindowInsetsChangeEvent>) => void)
    | undefined;
  /**
   * Style object for the view.
   */
  style?: (React.CSSProperties & ViewStyle) | undefined;
  /**
   * Content to lay out inside the view.
   */
  children?: React.ReactNode;
  /**
   * Ref to the underlying native view or DOM element.
   */
  ref?: React.Ref<HostInstance | HTMLDivElement> | undefined;
};

export type OverlayInsetsProviderProps = {
  /**
   * Safe area insets for the content, such as for a header or a tab bar that covers it.
   * They aren't added to the system insets. The larger of the two is used for each edge.
   *
   * On iOS, they are applied to the safe area of the content.
   * On Android, `ScrollInsets` and `WindowInsetsView` use them when `types` includes `custom`.
   */
  insets?: Partial<Record<Edge, number>> | undefined;
  /**
   * Content to render inside the view.
   */
  children?: React.ReactNode;
  /**
   * Style object for the view.
   */
  style?: (React.CSSProperties & ViewStyle) | undefined;
};

export type ScrollInsetsProps = {
  /** Wrap one scrollable component, such as a ScrollView or a list. */
  children: React.ReactNode;
  style?: WindowInsetsViewProps['style'];
  /** Adapts the safe area to window corners on iOS 26 and later. */
  cornerAdaptation?: 'horizontal' | 'vertical' | undefined;
  /** Android inset types. Defaults to system bars, display cutouts and navigator overlays. */
  types?: WindowInsetsViewProps['types'] | undefined;
  /** Measures Android system bars at their visible size while hidden. */
  ignoreVisibility?: boolean | undefined;
};
