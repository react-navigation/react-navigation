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
      path: "ios",
      exclude: ["swift"],
      publicHeadersPath: "include",
      cxxSettings: [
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
      path: "ios/swift"
    ),
  ],
  cxxLanguageStandard: .cxx20
)
