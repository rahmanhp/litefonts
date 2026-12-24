using System;
using System.IO;
using Microsoft.UI.Xaml;

namespace TestApp;

public partial class App : Application
{
    private Window? window;

    public App()
    {
        InitializeComponent();
        UnhandledException += (_, e) => Finish(e.Exception.ToString());
    }

    /// <summary>Writes the result for the workflow and closes the app: exit code 0 without a problem, 1 with one.</summary>
    internal static void Finish(string? problem)
    {
        File.WriteAllText(Path.Combine(AppContext.BaseDirectory, "result.txt"), problem ?? "OK");
        Environment.Exit(problem is null ? 0 : 1);
    }

    protected override void OnLaunched(LaunchActivatedEventArgs args)
    {
        try
        {
            window = new MainWindow();
            window.Activate();
        }
        catch (Exception e)
        {
            Finish(e.ToString());
        }
    }
}
