# Lite Fonts for Windows

**Lite Sans**, **Lite Mono** and **Lite Serif** for WinUI 3: three variable font families that share one line box, with
weights 200 to 800, upright and italic. See them at **[litefonts.vercel.app](https://litefonts.vercel.app)**.

```powershell
dotnet add package LiteDS.Fonts
```

```xml
<!-- App.xaml, in ResourceDictionary.MergedDictionaries -->
<fonts:LiteFontResources xmlns:fonts="using:LiteDS.Fonts" />

<TextBlock Text="Hello" FontFamily="{StaticResource LiteSans}" FontWeight="SemiBold" />
```

Full guide: [litefonts.vercel.app/setup/windows](https://litefonts.vercel.app/setup/windows).

## License

[SIL Open Font License 1.1](https://openfontlicense.org), also for apps you sell. The fonts are modified versions of
Manrope, JetBrains Mono and Literata.
