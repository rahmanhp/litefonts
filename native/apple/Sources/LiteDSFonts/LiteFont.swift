import CoreText
import Foundation

/// The three families of Lite Fonts.
///
/// The functions on `Font`, `UIFont` and `NSFont` load the fonts by themselves. Call ``register()`` only to use a family
/// by its name, for example in Interface Builder or with `Font.custom`.
public enum LiteFont: String, CaseIterable, Sendable {
  /// For interfaces and headlines. It has no italic.
  case sans = "Lite Sans"
  /// For code and data.
  case mono = "Lite Mono"
  /// For articles and long reads.
  case serif = "Lite Serif"

  /// The family name, such as `Lite Sans`.
  public var familyName: String { rawValue }

  /// Makes the three families available to this app. Doing it more than once is harmless.
  public static func register() { _ = registered }

  private static let registered: Void = {
    for file in ["LiteSans", "LiteMono", "LiteMono-Italic", "LiteSerif", "LiteSerif-Italic"] {
      guard let url = Bundle.module.url(forResource: file, withExtension: "ttf") else {
        assertionFailure("\(file).ttf is missing from LiteDSFonts")
        continue
      }
      // It returns false when the app has the font already, which is fine.
      CTFontManagerRegisterFontsForURL(url as CFURL, .process, nil)
    }
  }()

  /// The variable font at one weight.
  func font(size: CGFloat, weight: CGFloat, italic: Bool) -> CTFont {
    Self.register()
    let file = rawValue.replacingOccurrences(of: " ", with: "") + (italic && self != .sans ? "-Italic" : "-Regular")
    let axis = NSNumber(value: 0x7767_6874) // "wght"
    let descriptor = CTFontDescriptorCreateWithAttributes([
      kCTFontNameAttribute: file,
      kCTFontVariationAttribute: [axis: NSNumber(value: Double(weight))],
    ] as CFDictionary)
    return CTFontCreateWithFontDescriptor(descriptor, size, nil)
  }
}
