import SwiftUI

extension Font {
  /// Lite Sans. It grows with the text size the person picked, like the text style in `relativeTo`.
  public static func liteSans(size: CGFloat, weight: Font.Weight = .regular, relativeTo style: Font.TextStyle = .body) -> Font {
    lite(.sans, size, weight, style)
  }

  /// Lite Mono. Add `.italic()` for the italic.
  public static func liteMono(size: CGFloat, weight: Font.Weight = .regular, relativeTo style: Font.TextStyle = .body) -> Font {
    lite(.mono, size, weight, style)
  }

  /// Lite Serif. Add `.italic()` for the italic.
  public static func liteSerif(size: CGFloat, weight: Font.Weight = .regular, relativeTo style: Font.TextStyle = .body) -> Font {
    lite(.serif, size, weight, style)
  }

  private static func lite(_ font: LiteFont, _ size: CGFloat, _ weight: Font.Weight, _ style: Font.TextStyle) -> Font {
    LiteFont.register()
    return .custom(font.familyName, size: size, relativeTo: style).weight(weight)
  }
}
