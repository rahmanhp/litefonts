import SwiftUI

extension Font {
  /// Lite Sans. It grows with the text size the person picked, like the text style in `relativeTo`.
  public static func liteSans(
    size: CGFloat, weight: Font.Weight = .regular, italic: Bool = false, relativeTo style: Font.TextStyle = .body
  ) -> Font {
    lite(.sans, size, weight, italic, style)
  }

  /// Lite Mono. It grows with the text size the person picked, like the text style in `relativeTo`.
  public static func liteMono(
    size: CGFloat, weight: Font.Weight = .regular, italic: Bool = false, relativeTo style: Font.TextStyle = .body
  ) -> Font {
    lite(.mono, size, weight, italic, style)
  }

  /// Lite Serif. It grows with the text size the person picked, like the text style in `relativeTo`.
  public static func liteSerif(
    size: CGFloat, weight: Font.Weight = .regular, italic: Bool = false, relativeTo style: Font.TextStyle = .body
  ) -> Font {
    lite(.serif, size, weight, italic, style)
  }

  private static func lite(_ font: LiteFont, _ size: CGFloat, _ weight: Font.Weight, _ italic: Bool, _ style: Font.TextStyle) -> Font {
    .custom(font.name(weight: axisValue(weight), italic: italic), size: size, relativeTo: style)
  }

  /// The fonts have 200 (ExtraLight) to 800 (ExtraBold).
  private static func axisValue(_ weight: Font.Weight) -> Int {
    switch weight {
    case .ultraLight, .thin: 200
    case .light: 300
    case .medium: 500
    case .semibold: 600
    case .bold: 700
    case .heavy, .black: 800
    default: 400
    }
  }
}
