using System.Text.RegularExpressions;
using Xunit;

namespace PfPresets.PartyCompositionTests;

/// <summary>
/// Dalamud goes by the FIRST type it finds: the first IPluginConfiguration in the DLL is what a saved config is read
/// into, and the first plugin type is what it starts. A second one, brought in with another plugin's code, would load
/// everybody's settings as an empty config and write that over their presets on the next save. So there is one of each,
/// anywhere in this repository.
/// </summary>
public sealed class PluginTypesTests
{
    [Theory]
    [InlineData("IPluginConfiguration", "Configuration.cs")]
    [InlineData("I(Async)?DalamudPlugin", "Plugin.cs")]
    public void OnlyOneTypeImplementsIt(string contract, string where)
    {
        string root = AppContext.BaseDirectory;
        while (!File.Exists(Path.Combine(root, "PfPresets.csproj")))
            root = Path.GetDirectoryName(root)!;

        var declares = new Regex($@"\b(class|record|struct)\s[^{{;]*:[^{{;]*\b{contract}\b");
        var found = Directory.EnumerateFiles(root, "*.cs", SearchOption.AllDirectories)
            .Select(f => Path.GetRelativePath(root, f).Replace('\\', '/'))
            .Where(f => !Regex.IsMatch(f, "(^|/)(bin|obj|scratch|PartyComposition.Tests)/"))
            .Where(f => declares.IsMatch(Regex.Replace(File.ReadAllText(Path.Combine(root, f)), "//.*", "")))
            .ToArray();

        Assert.Equal(new[] { where }, found);
    }
}
