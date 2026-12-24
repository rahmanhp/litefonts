import CoreText
import Foundation

/// The three families of Lite Fonts.
///
/// The functions on `Font`, `UIFont` and `NSFont` load the fonts by themselves. Call ``register()`` only to use a family
/// by its name, for example in Interface Builder.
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
    for url in files.values {
      // It returns false when the app has the font already, which is fine.
      CTFontManagerRegisterFontsForURL(url as CFURL, .process, nil)
    }
  }()

  private static let files: [String: URL] = {
    var files: [String: URL] = [:]
    for file in ["LiteSans", "LiteMono", "LiteMono-Italic", "LiteSerif", "LiteSerif-Italic"] {
      files[file] = Bundle.module.url(forResource: file, withExtension: "ttf")
      assert(files[file] != nil, "\(file).ttf is missing from LiteDSFonts")
    }
    return files
  }()

  /// The names the system gives the weights of each file, such as `LiteSans-Light` for 300 in `LiteSans`.
  static let names: [String: [Int: String]] = files.mapValues { url in
    let descriptors = CTFontManagerCreateFontDescriptorsFromURL(url as CFURL) as? [CTFontDescriptor] ?? []
    var names: [Int: String] = [:]
    for descriptor in descriptors {
      guard let name = CTFontDescriptorCopyAttribute(descriptor, kCTFontNameAttribute) as? String else { continue }
      let axes = CTFontDescriptorCopyAttribute(descriptor, kCTFontVariationAttribute) as? [NSNumber: NSNumber]
      // The default weight comes without a value.
      names[axes?[weightAxis]?.intValue ?? 400] = name
    }
    return names
  }

  private static let weightAxis = NSNumber(value: 0x7767_6874) // "wght"

  private func file(italic: Bool) -> String {
    rawValue.replacingOccurrences(of: " ", with: "") + (italic && self != .sans ? "-Italic" : "")
  }

  /// The name of one weight, for `Font.custom`. Asking for the family and a weight instead gives ExtraLight for Light.
  func name(weight: Int, italic: Bool) -> String {
    Self.register()
    return Self.names[file(italic: italic)]?[weight] ?? familyName
  }

  /// The variable font at one weight.
  func font(size: CGFloat, weight: CGFloat, italic: Bool) -> CTFont {
    Self.register()
    let file = file(italic: italic)
    let descriptor = CTFontDescriptorCreateWithAttributes([
      kCTFontNameAttribute: file.hasSuffix("-Italic") ? file : file + "-Regular",
      kCTFontVariationAttribute: [Self.weightAxis: NSNumber(value: Double(weight))],
    ] as CFDictionary)
    return CTFontCreateWithFontDescriptor(descriptor, size, nil)
  }
}
