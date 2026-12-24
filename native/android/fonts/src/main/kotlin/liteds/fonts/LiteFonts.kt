package liteds.fonts

import androidx.compose.ui.text.font.FontFamily

/**
 * The three families of Lite Fonts, each in seven weights from ExtraLight (200) to ExtraBold (800).
 *
 * An app that shrinks its resources keeps only the families it uses.
 */
public object LiteFonts {
    /** For interfaces and headlines. It has no italic, so Android slants the letters when you ask for one. */
    public val Sans: FontFamily get() = LiteSans.family

    /** For code and data, upright and italic. */
    public val Mono: FontFamily get() = LiteMono.family

    /** For articles and long reads, upright and italic. */
    public val Serif: FontFamily get() = LiteSerif.family
}
