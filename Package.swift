// swift-tools-version: 5.9
// Lite Fonts for SwiftUI, UIKit and AppKit. Swift Package Manager reads this file from the root of the repository.
// The version is the release tag (vX.Y.Z). See native/apple/README.md.
import PackageDescription

let package = Package(
  name: "LiteDSFonts",
  platforms: [.iOS(.v16), .macOS(.v13), .tvOS(.v16), .watchOS(.v9), .visionOS(.v1)],
  products: [
    .library(name: "LiteDSFonts", targets: ["LiteDSFonts"]),
  ],
  targets: [
    .target(name: "LiteDSFonts", path: "native/apple/Sources/LiteDSFonts", resources: [.process("Fonts")]),
    .testTarget(name: "LiteDSFontsTests", dependencies: ["LiteDSFonts"], path: "native/apple/Tests/LiteDSFontsTests"),
  ]
)
