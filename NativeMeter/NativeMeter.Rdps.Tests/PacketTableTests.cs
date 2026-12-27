using NativeMeter.Logs;
using Xunit;

namespace NativeMeter.Rdps.Tests;

/// <summary>The search in the game's program, on a made-up one: what a game update could leave there ends in an error or in nothing found, never in a read outside.</summary>
public class PacketTableTests {
    private const int CodeAt = 0x100, CodeSize = 0x1000, Dispatch = 0x200, Table = 0x1200, Handler = 0x900, Passing = 0xA00;
    private const string Signature = "48 8B ?? 90 91 92";

    private static readonly Dictionary<int, PacketKind> Known = new() { [Handler] = PacketKind.Cast };

    /// <summary>A program of three packets, numbered from 100: one calls the handler, one a function that passes it on, one neither.</summary>
    private static byte[] Program() {
        var image = new byte[0x1300];
        Convert.FromHexString("4183C59C498BFC4181FD020000000F8700000000488D15000000004963C58B8C8200120000").CopyTo(image, Dispatch);
        int[] starts = [0x400, 0x500, 0x600];
        for (var i = 0; i < starts.Length; i++) Put(image, Table + i * 4, starts[i]);
        Call(image, 0x410, Handler);
        Call(image, 0x510, Passing);
        Call(image, Passing + 0x10, Handler);
        return image;
    }

    private static void Put(byte[] image, int at, int value) => BitConverter.GetBytes(value).CopyTo(image, at);

    private static void Call(byte[] image, int at, int target) {
        image[at] = 0xE8;
        Put(image, at + 1, target - at - 5);
    }

    private static Dictionary<ushort, PacketKind> Read(byte[] image) => PacketTable.Read(image, CodeAt, CodeSize, Known);

    [Fact]
    public void PacketsAreToldApartByTheFunctionTheyEndUpIn() =>
        Assert.Equal(new Dictionary<ushort, PacketKind> { [100] = PacketKind.Cast, [101] = PacketKind.Cast }, Read(Program()));

    [Theory]
    [InlineData(-1)] // none at all
    [InlineData(-2)]
    [InlineData(4096)]
    [InlineData(int.MaxValue)]
    public void AnImpossibleNumberOfPacketsIsAnError(int last) {
        var image = Program();
        Put(image, Dispatch + 10, last);
        Assert.Throws<InvalidOperationException>(() => Read(image));
    }

    [Theory]
    [InlineData(-4)]
    [InlineData(0x1300 - 11)] // its last byte is outside
    [InlineData(0x1300)]
    [InlineData(int.MaxValue)]
    [InlineData(int.MinValue)]
    public void ATableOutsideTheGameIsAnError(int table) {
        var image = Program();
        Put(image, Dispatch + 33, table);
        Assert.Throws<InvalidOperationException>(() => Read(image));
    }

    [Fact]
    public void ATableThatIsNotThereOrThereTwiceIsAnError() {
        var image = Program();
        image.AsSpan(Dispatch, 37).CopyTo(image.AsSpan(0x300));
        Assert.Throws<InvalidOperationException>(() => Read(image));
        image.AsSpan(Dispatch, 37).CopyTo(image.AsSpan(0x1250)); // only behind the code
        image.AsSpan(Dispatch, 37).Clear();
        image.AsSpan(0x300, 37).Clear();
        Assert.Throws<InvalidOperationException>(() => Read(image));
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(int.MinValue)]
    [InlineData(int.MaxValue)]
    [InlineData(CodeAt - 1)]
    [InlineData(CodeAt + CodeSize)]
    [InlineData(CodeAt + CodeSize - 1)] // code, but no room for a call
    public void APacketWhoseCodeIsNotInTheCodeIsLeftOut(int start) {
        var image = Program();
        Put(image, Table, start);
        Assert.Equal([101], Read(image).Keys.Select(k => (int)k));
    }

    [Theory]
    [InlineData(-0x10000)]
    [InlineData(int.MaxValue - 0x1000)]
    [InlineData(CodeAt + CodeSize)]
    [InlineData(CodeAt + CodeSize - 2)] // the end of the code comes in the middle of what is looked through
    public void ACallThatLeadsAnywhereIsNotFollowed(int target) {
        var image = Program();
        image[^1] = image[CodeAt + CodeSize - 1] = 0xE8;
        Call(image, 0x510, target);
        Assert.Equal([100], Read(image).Keys.Select(k => (int)k));
    }

    [Fact]
    public void CodeUpToTheVeryEndIsReadAndNoFurther() {
        var image = Program();
        const int last = CodeAt + CodeSize - 5;
        Put(image, Table, last - 3);
        Call(image, last, Handler);
        Assert.Equal(PacketKind.Cast, Read(image)[100]);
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
