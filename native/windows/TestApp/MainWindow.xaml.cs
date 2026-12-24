using System;
using System.Collections.Generic;
using System.IO;
using System.Runtime.InteropServices.WindowsRuntime;
using System.Threading.Tasks;
using LiteDS.Fonts;
using Microsoft.UI;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Media.Imaging;
using Windows.Foundation;
using Windows.Graphics.Imaging;
using Windows.Storage.Streams;
using Windows.UI.Text;

namespace TestApp;

public sealed partial class MainWindow : Window
{
    private readonly List<string> problems = [];

    public MainWindow()
    {
        InitializeComponent();
        AppWindow.Resize(new Windows.Graphics.SizeInt32(1400, 700));
    }

    private async void OnLoaded(object sender, RoutedEventArgs e)
    {
        try
        {
            Weights();
            Expect("StaticResource", FromResource.ActualWidth, 835);
            Expect("x:Bind", FromCode.ActualWidth, 835);
            Expect("The font of every control", Control.ActualWidth, 802.5);
            Expect("Width of l in Sans Italic", await InkWidth(LiteFonts.Sans), 35.1);
            Expect("Width of l in Serif Italic", await InkWidth(LiteFonts.Serif), 53.5);
            Expect("Width of l in Mono Italic", await InkWidth(LiteFonts.Mono), 82.6);
            await TakeSample();
            App.Finish(problems.Count == 0 ? null : string.Join(Environment.NewLine, problems));
        }
        catch (Exception error)
        {
            App.Finish(error.ToString());
        }
    }

    private void Expect(string name, double found, double expected)
    {
        if (Math.Abs(found - expected) > 3) problems.Add($"{name}: {found:0.0} wide instead of {expected}");
    }

    private static double Measure(FontFamily family, int weight, FontStyle style)
    {
        var text = new TextBlock { Text = "Hamburgefonstiv", FontSize = 100, FontFamily = family, FontWeight = new FontWeight((ushort)weight), FontStyle = style };
        text.Measure(new Size(double.PositiveInfinity, double.PositiveInfinity));
        return text.DesiredSize.Width;
    }

    /// <summary>The widths HarfBuzz measures in the font files, so every weight and the real italics are found.
    /// Windows also sets the optical size of Lite Serif: at 100px it is at its largest, 72.</summary>
    private void Weights()
    {
        var expected = new (string Name, FontFamily Family, FontStyle Style, double[] Widths)[]
        {
            ("Sans", LiteFonts.Sans, FontStyle.Normal, [770.35, 802.5, 835, 867.1]),
            ("Sans Italic", LiteFonts.Sans, FontStyle.Italic, [770.35, 802.5, 835, 867.1]),
            ("Mono", LiteFonts.Mono, FontStyle.Normal, [884.25, 884.25, 884.25, 884.25]),
            ("Mono Italic", LiteFonts.Mono, FontStyle.Italic, [884.25, 884.25, 884.25, 884.25]),
            ("Serif", LiteFonts.Serif, FontStyle.Normal, [777.55, 850.4, 889, 953.55]),
            ("Serif Italic", LiteFonts.Serif, FontStyle.Italic, [746.95, 814.8, 857, 927.15]),
        };
        foreach (var (name, family, style, widths) in expected)
        {
            for (int i = 0; i < 4; i++) Expect($"{name} {200 + i * 200}", Measure(family, 200 + i * 200, style), widths[i]);
        }
    }

    /// <summary>How wide the drawn letter is. It grows when Windows slants the italics a second time.</summary>
    private async Task<double> InkWidth(FontFamily family)
    {
        LetterText.FontFamily = family;
        Letter.UpdateLayout();
        var bitmap = new RenderTargetBitmap();
        await bitmap.RenderAsync(Letter);
        byte[] pixels = (await bitmap.GetPixelsAsync()).ToArray();
        int first = int.MaxValue, last = -1;
        for (int i = 0; i < pixels.Length; i += 4)
        {
            if (pixels[i] > 127) continue;
            int x = i / 4 % bitmap.PixelWidth;
            first = Math.Min(first, x);
            last = Math.Max(last, x);
        }
        return (last - first + 1) * 400.0 / bitmap.PixelWidth;
    }

    /// <summary>Saves a picture of every family and weight next to the app.</summary>
    private async Task TakeSample()
    {
        for (int weight = 200; weight <= 800; weight += 100)
        {
            var row = new StackPanel { Orientation = Orientation.Horizontal, Spacing = 24 };
            void Add(string text, FontFamily family, FontStyle style = FontStyle.Normal) => row.Children.Add(new TextBlock
            {
                Text = text, FontFamily = family, FontStyle = style, FontSize = 28, FontWeight = new FontWeight((ushort)weight), Foreground = new SolidColorBrush(Colors.Black),
            });
            Add("Lite Sans 0123", LiteFonts.Sans);
            Add("Italic", LiteFonts.Sans, FontStyle.Italic);
            Add("Lite Mono 0123", LiteFonts.Mono);
            Add("Italic", LiteFonts.Mono, FontStyle.Italic);
            Add("Lite Serif 0123", LiteFonts.Serif);
            Add("Italic", LiteFonts.Serif, FontStyle.Italic);
            Sample.Children.Add(row);
        }
        Sample.UpdateLayout();
        var bitmap = new RenderTargetBitmap();
        await bitmap.RenderAsync(Sample);
        byte[] pixels = (await bitmap.GetPixelsAsync()).ToArray();
        using var stream = new InMemoryRandomAccessStream();
        BitmapEncoder encoder = await BitmapEncoder.CreateAsync(BitmapEncoder.PngEncoderId, stream);
        encoder.SetPixelData(BitmapPixelFormat.Bgra8, BitmapAlphaMode.Premultiplied, (uint)bitmap.PixelWidth, (uint)bitmap.PixelHeight, 96, 96, pixels);
        await encoder.FlushAsync();
        stream.Seek(0);
        using FileStream file = File.Create(Path.Combine(AppContext.BaseDirectory, "windows.png"));
        await stream.AsStreamForRead().CopyToAsync(file);
    }
}
