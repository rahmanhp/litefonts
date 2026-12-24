import CoreText
import SwiftUI
import XCTest
@testable import LiteDSFonts

#if canImport(UIKit)
private typealias PlatformFont = UIFont
#else
private typealias PlatformFont = NSFont
#endif

/// Width of "Hamburgefonstiv" at 100pt, as HarfBuzz measures it in the variable fonts.
private let sansWidths: [(PlatformFont.Weight, Font.Weight, CGFloat)] = [
  (.thin, .thin, 770.35), (.light, .light, 786.6), (.regular, .regular, 802.5), (.medium, .medium, 818.7),
  (.semibold, .semibold, 835), (.bold, .bold, 850.9), (.heavy, .heavy, 867.1),
]
private let sample = "Hamburgefonstiv"

final class LiteFontTests: XCTestCase {
  private func width(_ font: PlatformFont) -> CGFloat {
    let text = NSAttributedString(string: sample, attributes: [.font: font])
    return CGFloat(CTLineGetTypographicBounds(CTLineCreateWithAttributedString(text), nil, nil, nil))
  }

  func testPlatformFontWeights() {
    for (weight, _, expected) in sansWidths {
      XCTAssertEqual(width(.liteSans(size: 100, weight: weight)), expected, accuracy: 1.5, "\(weight)")
    }
  }

  func testItalics() {
    XCTAssertEqual(PlatformFont.liteSans(size: 12, italic: true).fontName, "LiteSans-Italic")
    XCTAssertEqual(PlatformFont.liteMono(size: 12, italic: true).fontName, "LiteMono-Italic")
    XCTAssertEqual(PlatformFont.liteSerif(size: 12, italic: true).fontName, "LiteSerif-Italic")
    XCTAssertLessThan(width(.liteSerif(size: 100, italic: true)), width(.liteSerif(size: 100)) - 10)
  }

  /// The italic has the widths of the upright.
  func testSansItalicWeights() {
    for (weight, _, expected) in sansWidths {
      XCTAssertEqual(width(.liteSans(size: 100, weight: weight, italic: true)), expected, accuracy: 1.5, "\(weight)")
    }
  }

  func testMonoKeepsItsWidth() {
    XCTAssertEqual(width(.liteMono(size: 100)), 884.25, accuracy: 1)
    XCTAssertEqual(width(.liteMono(size: 100, weight: .bold, italic: true)), 884.25, accuracy: 1)
  }

  func testFamilyNames() {
    LiteFont.register()
    for font in LiteFont.allCases {
      let found = CTFontCreateWithName(font.familyName as CFString, 12, nil)
      XCTAssertEqual(CTFontCopyFamilyName(found) as String, font.familyName)
    }
  }

  @MainActor
  private func image(_ font: Font) throws -> CGImage {
    let renderer = ImageRenderer(content: Text(sample).font(font).fixedSize().foregroundStyle(.black).background(.white))
    return try XCTUnwrap(renderer.cgImage)
  }

  /// SwiftUI finds every weight of the variable font.
  @MainActor
  func testSwiftUIWeights() throws {
    for (_, weight, expected) in sansWidths {
      XCTAssertEqual(CGFloat(try image(.liteSans(size: 100, weight: weight)).width), expected, accuracy: 3, "\(weight)")
      XCTAssertEqual(CGFloat(try image(.liteSans(size: 100, weight: weight, italic: true)).width), expected, accuracy: 3, "\(weight) italic")
    }
  }

  @MainActor
  func testSwiftUIItalic() throws {
    let upright = try image(.liteSerif(size: 100)).width
    XCTAssertLessThan(try image(.liteSerif(size: 100, italic: true)).width, upright - 10)
    XCTAssertEqual(CGFloat(try image(.liteMono(size: 100, weight: .light, italic: true)).width), 884.25, accuracy: 3)
  }

  /// Every file has seven weights, each wider than the one before in Lite Serif.
  @MainActor
  func testEveryWeightHasItsOwnName() throws {
    for (file, names) in LiteFont.names {
      XCTAssertEqual(names.keys.sorted(), Array(stride(from: 200, through: 800, by: 100)), "\(file): \(names)")
      XCTAssertEqual(Set(names.values).count, 7, "\(file): \(names)")
    }
    let weights: [Font.Weight] = [.thin, .light, .regular, .medium, .semibold, .bold, .heavy]
    for italic in [false, true] {
      let widths = try weights.map { try image(.liteSerif(size: 100, weight: $0, italic: italic)).width }
      XCTAssertEqual(widths, Array(Set(widths)).sorted(), "italic: \(italic)")
    }
  }

  /// Saves a picture of every family and weight when LITE_SAMPLE names a file.
  @MainActor
  func testSample() throws {
    guard let path = ProcessInfo.processInfo.environment["LITE_SAMPLE"] else { return }
    let weights: [Font.Weight] = [.thin, .light, .regular, .medium, .semibold, .bold, .heavy]
    let view = VStack(alignment: .leading, spacing: 8) {
      ForEach(0..<weights.count, id: \.self) { i in
        HStack(spacing: 24) {
          Text("Lite Sans 0123").font(.liteSans(size: 28, weight: weights[i]))
          Text("Italic").font(.liteSans(size: 28, weight: weights[i], italic: true))
          Text("Lite Mono 0123").font(.liteMono(size: 28, weight: weights[i]))
          Text("Italic").font(.liteMono(size: 28, weight: weights[i], italic: true))
          Text("Lite Serif 0123").font(.liteSerif(size: 28, weight: weights[i]))
          Text("Italic").font(.liteSerif(size: 28, weight: weights[i], italic: true))
        }
      }
    }
    .padding(24).foregroundStyle(.black).background(.white)
    let renderer = ImageRenderer(content: view)
    renderer.scale = 2
    let image = try XCTUnwrap(renderer.cgImage)
    let file = try XCTUnwrap(CGImageDestinationCreateWithURL(URL(fileURLWithPath: path) as CFURL, "public.png" as CFString, 1, nil))
    CGImageDestinationAddImage(file, image, nil)
    XCTAssertTrue(CGImageDestinationFinalize(file))
  }
}
