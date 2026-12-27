using NativeMeter.Logs;
using Xunit;

namespace NativeMeter.Rdps.Tests;

/// <summary>The search in the game's program, on a made-up one.</summary>
public class PacketTableTests {
    private const string Signature = "48 8B ?? 90 91 92";

    private static void Put(byte[] image, int at, int value) => BitConverter.GetBytes(value).CopyTo(image, at);

    private static void Call(byte[] image, int at, int target) {
        image[at] = 0xE8;
        Put(image, at + 1, target - at - 5);
    }

    [Fact]
    public void ASignatureCountsOnlyWhenItFitsOnce() {
        var code = new byte[64];
        byte[] fits = [0x48, 0x8B, 0x07, 0x90, 0x91, 0x92];
        Assert.Equal(-1, PacketTable.Once(code, Signature));
        fits.CopyTo(code, 58); // the last place there is
        Assert.Equal(58, PacketTable.Once(code, Signature));
        code.AsSpan(59).CopyTo(code.AsSpan(1)); // begins too late to be a second
        new byte[] { 0x90, 0x91, 0x92 }.CopyTo(code, 0); // would begin before the code
        Assert.Equal(58, PacketTable.Once(code, Signature));
        fits.CopyTo(code, 20);
        Assert.Equal(-1, PacketTable.Once(code, Signature));
        Assert.Equal(-1, PacketTable.Once(code.AsSpan(0, 3), Signature));
    }

    [Fact]
    public void TheCallIsTakenOnlyWhenOneSignatureFindsIt() {
        string[] either = ["E8 ?? ?? ?? ?? 84 C0 75", "E8 ?? ?? ?? ?? 84 C0 74"];
        var code = new byte[256];
        void Put(int at, byte last, int target) {
            Call(code, at, target);
            new byte[] { 0x84, 0xC0, last }.CopyTo(code, at + 5);
        }
        Assert.Equal(-1, PacketTable.Called(code, either));
        Put(10, 0x74, 200);
        Assert.Equal(200, PacketTable.Called(code, either));
        Put(40, 0x75, 200);
        Assert.Equal(-1, PacketTable.Called(code, either)); // both find one
        Put(70, 0x75, 200);
        Assert.Equal(200, PacketTable.Called(code, either)); // one is in two places, the other still says it
        Put(100, 0x74, 200);
        Assert.Equal(-1, PacketTable.Called(code, either));
        code.AsSpan().Clear();
        Put(10, 0x74, 256); // leads out of the code
        Assert.Equal(-1, PacketTable.Called(code, either));
    }
}
