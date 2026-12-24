using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Media;

namespace LiteDS.Fonts;

/// <summary>The three families of Lite Fonts, for <c>FontFamily</c>. Every weight from 200 to 800 works.</summary>
public static class LiteFonts
{
    /// <summary>Lite Sans, for interfaces and headlines. It has no italic, so Windows slants the letters.</summary>
    public static FontFamily Sans => new("ms-appx:///LiteDS.Fonts/LiteSans.ttf#Lite Sans");

    /// <summary>Lite Mono, for code and data, upright and italic.</summary>
    public static FontFamily Mono => new("ms-appx:///LiteDS.Fonts/LiteMono.ttc#Lite Mono");

    /// <summary>Lite Serif, for articles and long reads, upright and italic.</summary>
    public static FontFamily Serif => new("ms-appx:///LiteDS.Fonts/LiteSerif.ttc#Lite Serif");
}

/// <summary>
/// The families as XAML resources. Merge it in App.xaml, then use <c>LiteSans</c>, <c>LiteMono</c> and <c>LiteSerif</c>.
/// </summary>
public partial class LiteFontResources : ResourceDictionary
{
    /// <summary>Adds the three families.</summary>
    public LiteFontResources()
    {
        this["LiteSans"] = LiteFonts.Sans;
        this["LiteMono"] = LiteFonts.Mono;
        this["LiteSerif"] = LiteFonts.Serif;
    }
}
