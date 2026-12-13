// swift-tools-version: 6.0

import PackageDescription

let package = Package(
  name: "ReactNavigation",
  platforms: [.iOS(.v15), .tvOS(.v15)],
  products: [
    .library(name: "ReactNavigation", targets: ["ReactNavigation", "ReactNavigationSwift"]),
  ],
  dependencies: [
    .package(name: "ReactNative", path: "../../../../xcframeworks"),
    .package(name: "React-GeneratedCode", path: "../../../ios"),
  ],
  targets: [
    // ObjC++ can't import Swift modules, so the Swift target depends on the ObjC target instead
    // The Swift classes implement the API in ReactNavigationViewProviding.h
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
      exclude: [
        "Package.swift",
        "ReactNavigationLayoutRegionView.swift",
        "ReactNavigationSFSymbolView.swift",
      ],
      publicHeadersPath: ".",
      cxxSettings: [
        .define("DEBUG", .when(configuration: .debug)),
        .define("NDEBUG", .when(configuration: .release)),
      ],
      linkerSettings: [
        .linkedFramework("UIKit"),
        .linkedFramework("Foundation"),
        .linkedFramework("CoreGraphics"),
        .linkedFramework("QuartzCore"),
      ]
    ),
    .target(
      name: "ReactNavigationSwift",
      dependencies: ["ReactNavigation"],
      path: ".",
      sources: [
        "ReactNavigationLayoutRegionView.swift",
        "ReactNavigationSFSymbolView.swift",
      ],
      swiftSettings: [.swiftLanguageMode(.v5)]
    ),
  ],
  cxxLanguageStandard: .cxx20
)
