# Lite Fonts for Swift

**Lite Sans**, **Lite Mono** and **Lite Serif** for SwiftUI, UIKit and AppKit: three variable font families that share one
line box, with weights 200 to 800, upright and italic. See them at
**[litefonts.vercel.app](https://litefonts.vercel.app)**.

Swift Package Manager reads this repository, so `Package.swift` is at its root. In Xcode: File → Add Package
Dependencies → `https://github.com/rahmanhp/litefonts`. Needs iOS 16, macOS 13, tvOS 16, watchOS 9 or visionOS 1.

```swift
import LiteDSFonts

Text("Hello").font(.liteSans(size: 17, weight: .semibold))
Text("let x = 1").font(.liteMono(size: 15))
label.font = .liteSerif(size: 17, italic: true) // UIKit and AppKit
```

Full guide: [litefonts.vercel.app/setup/apple](https://litefonts.vercel.app/setup/apple).

## License

[SIL Open Font License 1.1](https://openfontlicense.org), also for apps you sell. The fonts are modified versions of
Manrope, JetBrains Mono and Literata.
