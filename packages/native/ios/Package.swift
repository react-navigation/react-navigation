// swift-tools-version: 6.0

import PackageDescription

let package = Package(
  name: "ReactNavigation",
  platforms: [.iOS(.v15), .tvOS(.v15)],
  products: [
    .library(name: "ReactNavigation", targets: ["ReactNavigation", "ReactNavigationSwift"]),
  ],
  // Swift Package Manager resolves these fixed relative paths from
  // React Native's autolinking symlink at build/generated/autolinking/libs/ReactNavigation.
  dependencies: [
    .package(name: "ReactNative", path: "../../../../xcframeworks"),
    .package(name: "React-GeneratedCode", path: "../../../ios"),
  ],
  targets: [
    // Objective-C++ cannot import Swift modules, so the Swift target depends on the
    // Objective-C++ target. The Swift classes implement the API in ReactNavigation.h.
    .target(
      name: "ReactNavigation",
      dependencies: [
        .product(name: "ReactHeaders", package: "ReactNative"),
        .product(name: "ReactNativeHeaders", package: "ReactNative"),
        .product(
          name: "ReactNativeDependenciesHeaders",
          package: "ReactNative"
        ),
        .product(name: "ReactAppHeaders", package: "React-GeneratedCode"),
      ],
      path: ".",
      exclude: ["swift"],
      publicHeadersPath: "include",
      cxxSettings: [
        // Match these defines to the prebuilt React framework flavor.
        // A C++ layout mismatch causes link errors in Release builds.
        .define("DEBUG", .when(configuration: .debug)),
        .define("NDEBUG", .when(configuration: .release)),
      ],
      linkerSettings: [
        .linkedFramework("UIKit"),
        .linkedFramework("Foundation"),
        .linkedFramework("CoreGraphics"),
      ]
    ),
    .target(
      name: "ReactNavigationSwift",
      dependencies: ["ReactNavigation"],
      path: "swift",
      // FIXME: Swift 6 reports main actor isolation errors, including for the key path to `superview`.
      swiftSettings: [.swiftLanguageMode(.v5)]
    ),
  ],
  cxxLanguageStandard: .cxx20
)
