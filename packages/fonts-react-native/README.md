# @liteds/fonts-react-native

Lite Sans, Lite Mono and Lite Serif for React Native and Expo: a TTF file per weight, from ExtraLight (200) to ExtraBold
(800). Mono and Serif have italics. Part of the [Lite Design System](https://litedesignsystem.vercel.app).

```bash
npx expo install @liteds/fonts-react-native expo-font
```

```tsx
import { liteSans } from "@liteds/fonts-react-native/sans";
import { useFonts } from "expo-font";

const [loaded] = useFonts(liteSans);

<Text style={{ fontFamily: "LiteSans-SemiBold" }}>Hello</Text>;
```

Without Expo, link the TTF files in `fonts/`. Full guide:
[litefonts.vercel.app/docs/react-native](https://litefonts.vercel.app/docs/react-native).

## License

[SIL Open Font License 1.1](https://openfontlicense.org), also for apps you sell. The fonts are modified versions of
Manrope, JetBrains Mono and Literata.
