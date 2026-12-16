import UIKit
#if SWIFT_PACKAGE
import ReactNavigation
#endif

@objc(ReactNavigationSFSymbolViewImpl) public class ReactNavigationSFSymbolViewImpl: UIView, ReactNavigationSFSymbolViewProviding {
  private var imageView: UIImageView

  override init(frame: CGRect) {
    imageView = UIImageView()
    imageView.contentMode = .center
    imageView.translatesAutoresizingMaskIntoConstraints = false

    super.init(frame: frame)

    addSubview(imageView)

    NSLayoutConstraint.activate([
      imageView.topAnchor.constraint(equalTo: topAnchor),
      imageView.bottomAnchor.constraint(equalTo: bottomAnchor),
      imageView.leadingAnchor.constraint(equalTo: leadingAnchor),
      imageView.trailingAnchor.constraint(equalTo: trailingAnchor),
    ])
  }

  required init?(coder: NSCoder) {
    // This is only called for storyboard
    // So we don't need to implement it
    fatalError("init(coder:) has not been implemented")
  }

  override public var semanticContentAttribute: UISemanticContentAttribute {
    didSet {
      imageView.semanticContentAttribute = semanticContentAttribute
    }
  }

  @objc public func updateProps(_ props: ReactNavigationSFSymbolViewImplProps, oldProps: ReactNavigationSFSymbolViewImplProps) {
    let needsImageUpdate =
      props.name != oldProps.name ||
      props.size != oldProps.size ||
      props.weight != oldProps.weight ||
      props.scale != oldProps.scale ||
      props.variableValue != oldProps.variableValue ||
      props.variableValueMode != oldProps.variableValueMode ||
      props.colorRenderingMode != oldProps.colorRenderingMode ||
      props.renderingMode != oldProps.renderingMode ||
      props.colorPrimary != oldProps.colorPrimary ||
      props.colorSecondary != oldProps.colorSecondary ||
      props.colorTertiary != oldProps.colorTertiary

    if needsImageUpdate {
      if let name = props.name {
        // Content transitions animate between symbol contents, so only run them
        // when the symbol or its variable value changes and a previous image
        // exists. Configuration changes and the first appearance set the image
        // directly to match native behavior.
        let shouldAnimate =
          imageView.image != nil &&
          (props.name != oldProps.name || props.variableValue != oldProps.variableValue)

        let symbolWeight = Self.symbolWeight(from: props.weight)
        let symbolScale = Self.symbolScale(from: props.scale)

        var configuration = UIImage.SymbolConfiguration(pointSize: props.size, weight: symbolWeight, scale: symbolScale)

        if #available(iOS 26.0, tvOS 26.0, *) {
          configuration = configuration.applying(
            UIImage.SymbolConfiguration(
              variableValueMode: Self.symbolVariableValueMode(from: props.variableValueMode)
            )
          )

          configuration = configuration.applying(
            UIImage.SymbolConfiguration(
              colorRenderingMode: Self.symbolColorRenderingMode(from: props.colorRenderingMode)
            )
          )
        }

        let primaryColor = props.colorPrimary

        switch props.renderingMode {
        case "hierarchical":
          configuration = configuration.applying(
            UIImage.SymbolConfiguration(hierarchicalColor: primaryColor ?? .tintColor)
          )

          let image = Self.symbolImage(name: name, configuration: configuration, props: props)

          imageView.tintColor = nil
          setImage(image, props: props, animated: shouldAnimate)

        case "palette":
          var paletteColors: [UIColor] = []

          paletteColors.append(primaryColor ?? .tintColor)

          if let secondary = props.colorSecondary {
            paletteColors.append(secondary)
          }

          if let tertiary = props.colorTertiary {
            paletteColors.append(tertiary)
          }

          configuration = configuration.applying(
            UIImage.SymbolConfiguration(paletteColors: paletteColors)
          )

          let image = Self.symbolImage(name: name, configuration: configuration, props: props)

          imageView.tintColor = nil
          setImage(image, props: props, animated: shouldAnimate)

        case "multicolor":
          configuration = configuration.applying(
            UIImage.SymbolConfiguration.preferringMulticolor()
          )

          let image = Self.symbolImage(name: name, configuration: configuration, props: props)

          imageView.tintColor = nil
          setImage(image, props: props, animated: shouldAnimate)

        default:
          // monochrome
          let image = Self.symbolImage(name: name, configuration: configuration, props: props)

          imageView.tintColor = primaryColor
          setImage(image?.withRenderingMode(.alwaysTemplate), props: props, animated: shouldAnimate)
        }
      }
    }

    if props.effect != oldProps.effect {
      updateEffect(props.effect)
    }
  }

  private func setImage(_ image: UIImage?, props: ReactNavigationSFSymbolViewImplProps, animated: Bool) {
    guard let image else {
      imageView.image = nil
      return
    }

    guard animated, #available(iOS 17.0, tvOS 17.0, *) else {
      imageView.image = image
      return
    }

    let options = Self.contentTransitionOptions(from: props.contentTransition)

    switch props.contentTransition.type {
    case "automatic":
      imageView.setSymbolImage(
        image,
        contentTransition: .automatic,
        options: options
      )

    case "replace":
      var effect = ReplaceSymbolEffect.replace

      switch props.contentTransition.variant {
      case "upUp":
        effect = effect.upUp
      case "offUp":
        effect = effect.offUp
      default:
        effect = effect.downUp
      }

      if props.contentTransition.scope == "wholeSymbol" {
        effect = effect.wholeSymbol
      } else if props.contentTransition.scope == "byLayer" {
        effect = effect.byLayer
      }

      if props.contentTransition.magic, #available(iOS 18.0, tvOS 18.0, *) {
        imageView.setSymbolImage(
          image,
          contentTransition: effect.magic(fallback: effect),
          options: options
        )
      } else {
        imageView.setSymbolImage(
          image,
          contentTransition: effect,
          options: options
        )
      }

    default:
      imageView.image = image
    }
  }

  @available(iOS 17.0, tvOS 17.0, *)
  private static func contentTransitionOptions(from config: ReactNavigationSFSymbolViewImplContentTransition) -> SymbolEffectOptions {
    var options: SymbolEffectOptions = .default

    if config.speed > 0 && config.speed != 1 {
      options = options.speed(config.speed)
    }

    return options
  }

  private func updateEffect(_ config: ReactNavigationSFSymbolViewImplEffect) {
    guard #available(iOS 17.0, tvOS 17.0, *) else { return }

    imageView.removeAllSymbolEffects()

    guard config.type != "none" else { return }

    let options = Self.symbolEffectOptions(from: config)

    switch config.type {
    case "bounce":
      var effect = BounceSymbolEffect.bounce

      if config.scope == "wholeSymbol" {
        effect = effect.wholeSymbol
      } else if config.scope == "byLayer" {
        effect = effect.byLayer
      }

      if config.direction == "up" {
        effect = effect.up
      }

      if config.direction == "down" {
        effect = effect.down
      }

      imageView.addSymbolEffect(effect, options: options)

    case "pulse":
      var effect = PulseSymbolEffect.pulse

      if config.scope == "wholeSymbol" {
        effect = effect.wholeSymbol
      } else if config.scope == "byLayer" {
        effect = effect.byLayer
      }

      imageView.addSymbolEffect(effect, options: options)

    case "appear":
      var effect = AppearSymbolEffect.appear

      if config.scope == "wholeSymbol" {
        effect = effect.wholeSymbol
      } else if config.scope == "byLayer" {
        effect = effect.byLayer
      }

      if config.direction == "up" {
        effect = effect.up
      }

      if config.direction == "down" {
        effect = effect.down
      }

      imageView.addSymbolEffect(effect, options: options)

    case "disappear":
      var effect = DisappearSymbolEffect.disappear

      if config.scope == "wholeSymbol" {
        effect = effect.wholeSymbol
      } else if config.scope == "byLayer" {
        effect = effect.byLayer
      }

      if config.direction == "up" {
        effect = effect.up
      }

      if config.direction == "down" {
        effect = effect.down
      }

      imageView.addSymbolEffect(effect, options: options)

    case "variableColor":
      var effect = VariableColorSymbolEffect.variableColor

      if config.reversing {
        effect = config.cumulative ? effect.reversing.cumulative : effect.reversing.iterative
      } else {
        effect = config.cumulative ? effect.nonReversing.cumulative : effect.nonReversing.iterative
      }

      if config.inactiveLayers == "hide" {
        effect = effect.hideInactiveLayers
      }

      if config.inactiveLayers == "dim" {
        effect = effect.dimInactiveLayers
      }

      imageView.addSymbolEffect(effect, options: options)

    case "scale":
      var effect = ScaleSymbolEffect.scale

      if config.scope == "wholeSymbol" {
        effect = effect.wholeSymbol
      } else if config.scope == "byLayer" {
        effect = effect.byLayer
      }

      if config.direction == "up" {
        effect = effect.up
      }

      if config.direction == "down" {
        effect = effect.down
      }

      imageView.addSymbolEffect(effect, options: options)

    case "breathe":
      if #available(iOS 18.0, tvOS 18.0, *) {
        var effect = BreatheSymbolEffect.breathe

        if config.variant == "plain" {
          effect = effect.plain
        }

        if config.variant == "pulse" {
          effect = effect.pulse
        }

        if config.scope == "wholeSymbol" {
          effect = effect.wholeSymbol
        } else if config.scope == "byLayer" {
          effect = effect.byLayer
        }

        imageView.addSymbolEffect(effect, options: options)
      }

    case "wiggle":
      if #available(iOS 18.0, tvOS 18.0, *) {
        var effect = WiggleSymbolEffect.wiggle

        if config.scope == "wholeSymbol" {
          effect = effect.wholeSymbol
        } else if config.scope == "byLayer" {
          effect = effect.byLayer
        }

        if config.angleSet {
          effect = effect.custom(angle: Double(config.angle))
        } else if config.direction == "up" {
          effect = effect.up
        } else if config.direction == "down" {
          effect = effect.down
        } else if config.direction == "left" {
          effect = effect.left
        } else if config.direction == "right" {
          effect = effect.right
        } else if config.direction == "forward" {
          effect = effect.forward
        } else if config.direction == "backward" {
          effect = effect.backward
        } else if config.direction == "clockwise" {
          effect = effect.clockwise
        } else if config.direction == "counterClockwise" {
          effect = effect.counterClockwise
        }

        imageView.addSymbolEffect(effect, options: options)
      }

    case "rotate":
      if #available(iOS 18.0, tvOS 18.0, *) {
        var effect = RotateSymbolEffect.rotate

        if config.scope == "wholeSymbol" {
          effect = effect.wholeSymbol
        } else if config.scope == "byLayer" {
          effect = effect.byLayer
        }

        if config.direction == "clockwise" {
          effect = effect.clockwise
        }

        if config.direction == "counterClockwise" {
          effect = effect.counterClockwise
        }

        imageView.addSymbolEffect(effect, options: options)
      }

    case "drawOn":
      if #available(iOS 26.0, tvOS 26.0, *) {
        var effect = DrawOnSymbolEffect.drawOn

        if config.scope == "wholeSymbol" {
          effect = effect.wholeSymbol
        } else if config.scope == "individually" {
          effect = effect.individually
        } else if config.scope == "byLayer" {
          effect = effect.byLayer
        }

        imageView.addSymbolEffect(effect, options: options)
      }

    case "drawOff":
      if #available(iOS 26.0, tvOS 26.0, *) {
        var effect = DrawOffSymbolEffect.drawOff

        if config.drawDirection == "reversed" {
          effect = effect.reversed
        }

        if config.drawDirection == "nonReversed" {
          effect = effect.nonReversed
        }

        if config.scope == "wholeSymbol" {
          effect = effect.wholeSymbol
        } else if config.scope == "individually" {
          effect = effect.individually
        } else if config.scope == "byLayer" {
          effect = effect.byLayer
        }

        imageView.addSymbolEffect(effect, options: options)
      }

    default: break
    }
  }

  @available(iOS 17.0, tvOS 17.0, *)
  private static func symbolEffectOptions(from config: ReactNavigationSFSymbolViewImplEffect) -> SymbolEffectOptions {
    var options: SymbolEffectOptions = .default

    switch config.repeat {
    case "continuous":
      if #available(iOS 18.0, tvOS 18.0, *) {
        options = options.repeat(.continuous)
      } else {
        options = options.repeating
      }

    case "nonRepeating":
      options = options.nonRepeating

    case "periodic":
      if #available(iOS 18.0, tvOS 18.0, *) {
        let count: Int? = config.repeatCount > 0 ? config.repeatCount : nil
        let delay: Double? = config.repeatDelay > 0 ? Double(config.repeatDelay) : nil

        options = options.repeat(
          .periodic(count, delay: delay)
        )
      } else if config.repeatCount > 0 {
        options = options.repeat(config.repeatCount)
      } else {
        options = options.repeating
      }

    default:
      break
    }

    if config.speed > 0 && config.speed != 1 {
      options = options.speed(config.speed)
    }

    return options
  }

  private static func symbolImage(
    name: String,
    configuration: UIImage.SymbolConfiguration,
    props: ReactNavigationSFSymbolViewImplProps
  ) -> UIImage? {
    if props.variableValue >= 0 {
      let variableValue = min(max(props.variableValue, 0), 1)

      if #available(iOS 16.0, tvOS 16.0, *) {
        if let systemImage = UIImage(
          systemName: name,
          variableValue: Double(variableValue),
          configuration: configuration
        ) {
          return systemImage
        }
      }
    }

    // Fall back to a custom symbol from the app's asset catalog.
    return UIImage(systemName: name, withConfiguration: configuration)
      ?? UIImage(named: name)?.applyingSymbolConfiguration(configuration)
  }

  @available(iOS 26.0, tvOS 26.0, *)
  private static func symbolVariableValueMode(from value: String) -> UIImage.SymbolVariableValueMode {
    switch value {
    case "color": return .color
    case "draw": return .draw
    default: return .automatic
    }
  }

  @available(iOS 26.0, tvOS 26.0, *)
  private static func symbolColorRenderingMode(from value: String) -> UIImage.SymbolColorRenderingMode {
    switch value {
    case "flat": return .flat
    case "gradient": return .gradient
    default: return .automatic
    }
  }

  private static func symbolWeight(from value: Int) -> UIImage.SymbolWeight {
    switch value {
    case 100: return .thin
    case 200: return .ultraLight
    case 300: return .light
    case 400: return .regular
    case 500: return .medium
    case 600: return .semibold
    case 700: return .bold
    case 800: return .heavy
    case 900: return .black
    default: return .regular
    }
  }

  private static func symbolScale(from value: String) -> UIImage.SymbolScale {
    switch value {
    case "small": return .small
    case "large": return .large
    default: return .medium
    }
  }
}
