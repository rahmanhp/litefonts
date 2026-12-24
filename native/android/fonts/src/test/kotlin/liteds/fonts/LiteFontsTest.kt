package liteds.fonts

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Typeface
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.font.createFontFamilyResolver
import org.junit.Assert.assertEquals
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import java.io.File

@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [35])
class LiteFontsTest {
    private val resolver = createFontFamilyResolver(RuntimeEnvironment.getApplication())

    private fun paint(family: FontFamily, weight: Int, style: FontStyle = FontStyle.Normal, size: Float = 100f) = Paint().apply {
        typeface = resolver.resolve(family, FontWeight(weight), style).value as Typeface
        textSize = size
        isAntiAlias = true
        isLinearText = true
    }

    private fun width(family: FontFamily, weight: Int, style: FontStyle = FontStyle.Normal) =
        paint(family, weight, style).measureText("Hamburgefonstiv")

    /** The widths HarfBuzz measures in the font files, so every weight really is its own file. */
    @Test
    fun everyWeightIsItsOwnFont() {
        val sans = mapOf(200 to 770.35f, 400 to 802.5f, 600 to 835f, 800 to 867.1f)
        for ((weight, width) in sans) {
            assertEquals("Sans $weight", width, width(LiteFonts.Sans, weight), 1.5f)
            assertEquals("Sans Italic $weight", width, width(LiteFonts.Sans, weight, FontStyle.Italic), 1.5f)
        }
        val serif = mapOf(200 to 822.9f, 400 to 875.25f, 600 to 910.45f, 800 to 969.15f)
        for ((weight, width) in serif) assertEquals("Serif $weight", width, width(LiteFonts.Serif, weight), 1.5f)
    }

    @Test
    fun italicsAreDrawnNotSlanted() {
        val italic = mapOf(200 to 789.9f, 400 to 828.6f, 600 to 871.65f, 800 to 943.5f)
        for ((weight, width) in italic) assertEquals("Italic $weight", width, width(LiteFonts.Serif, weight, FontStyle.Italic), 1.5f)
    }

    @Test
    fun monoKeepsItsWidth() {
        for (weight in 200..800 step 100) {
            assertEquals(884.25f, width(LiteFonts.Mono, weight), 1.5f)
            assertEquals(884.25f, width(LiteFonts.Mono, weight, FontStyle.Italic), 1.5f)
        }
    }

    /** A picture of every font, in build/samples. */
    @Test
    fun sample() {
        val image = Bitmap.createBitmap(1640, 440, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(image).apply { drawColor(Color.WHITE) }
        for ((row, weight) in (200..800 step 100).withIndex()) {
            val y = 60f + row * 56
            fun draw(text: String, x: Float, family: FontFamily, style: FontStyle = FontStyle.Normal) =
                canvas.drawText(text, x, y, paint(family, weight, style, 40f))
            draw("Lite Sans 0123", 24f, LiteFonts.Sans)
            draw("Italic", 340f, LiteFonts.Sans, FontStyle.Italic)
            draw("Lite Mono 0123", 500f, LiteFonts.Mono)
            draw("Italic", 880f, LiteFonts.Mono, FontStyle.Italic)
            draw("Lite Serif 0123", 1080f, LiteFonts.Serif)
            draw("Italic", 1420f, LiteFonts.Serif, FontStyle.Italic)
        }
        val file = File("build/samples/android.png").apply { parentFile!!.mkdirs() }
        file.outputStream().use { image.compress(Bitmap.CompressFormat.PNG, 100, it) }
    }
}
