#if canImport(UIKit)
import UIKit

extension UIFont {
  /// Lite Sans at a fixed size.
  public static func liteSans(size: CGFloat, weight: UIFont.Weight = .regular, italic: Bool = false) -> UIFont {
    LiteFont.sans.font(size: size, weight: axisValue(weight.rawValue), italic: italic) as UIFont
  }

  /// Lite Mono at a fixed size.
  public static func liteMono(size: CGFloat, weight: UIFont.Weight = .regular, italic: Bool = false) -> UIFont {
    LiteFont.mono.font(size: size, weight: axisValue(weight.rawValue), italic: italic) as UIFont
  }

  /// Lite Serif at a fixed size.
  public static func liteSerif(size: CGFloat, weight: UIFont.Weight = .regular, italic: Bool = false) -> UIFont {
    LiteFont.serif.font(size: size, weight: axisValue(weight.rawValue), italic: italic) as UIFont
  }
}

#elseif canImport(AppKit)
import AppKit

extension NSFont {
  /// Lite Sans at a fixed size.
  public static func liteSans(size: CGFloat, weight: NSFont.Weight = .regular, italic: Bool = false) -> NSFont {
    LiteFont.sans.font(size: size, weight: axisValue(weight.rawValue), italic: italic) as NSFont
  }

  /// Lite Mono at a fixed size.
  public static func liteMono(size: CGFloat, weight: NSFont.Weight = .regular, italic: Bool = false) -> NSFont {
    LiteFont.mono.font(size: size, weight: axisValue(weight.rawValue), italic: italic) as NSFont
  }

  /// Lite Serif at a fixed size.
  public static func liteSerif(size: CGFloat, weight: NSFont.Weight = .regular, italic: Bool = false) -> NSFont {
    LiteFont.serif.font(size: size, weight: axisValue(weight.rawValue), italic: italic) as NSFont
  }
}

#endif

/// The systems count weights from -1 to 1; the fonts have 200 (ExtraLight) to 800 (ExtraBold).
private func axisValue(_ weight: CGFloat) -> CGFloat {
  switch weight {
  case ..<(-0.5): 200 // ultraLight, thin
  case ..<(-0.2): 300 // light
  case ..<0.1: 400 // regular
  case ..<0.27: 500 // medium
  case ..<0.35: 600 // semibold
  case ..<0.5: 700 // bold
  default: 800 // heavy, black
  }
}
