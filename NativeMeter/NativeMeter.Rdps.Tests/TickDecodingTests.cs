using NativeMeter.Combat;
using Xunit;

namespace NativeMeter.Rdps.Tests;

public sealed class TickDecodingTests {
    private const uint Source = 0x10000002, Nobody = 0xE0000000;

    /// <summary>The same tick in each form. That of 1540 is one IINACT wrote as "HoT|0|7E0" while it was recorded.</summary>
    [Fact]
    public void BothFormsSayTheSame() {
        var hot = new TickData(PeriodicKind.Hot, 0, 0x7E0, Source, 0);
        Assert.Equal(hot, TickDecoding.Decode(1540, 0, 0x7E0, Source, 0, 0));
        Assert.Equal(hot, TickDecoding.Decode(23, 0, 4, 0x7E0, Source, 0));

        var dot = new TickData(PeriodicKind.Dot, 0x2ED, 0x41A, Nobody, 5);
        Assert.Equal(dot, TickDecoding.Decode(1541, 0x2ED, 0x41A, Nobody, 5, 0));
        Assert.Equal(dot, TickDecoding.Decode(23, 0x2ED, 3, 0x41A, Nobody, 5));
    }

    [Theory]
    [InlineData(23, 5)] // neither damage nor healing
    [InlineData(6, 3)] // a death
    [InlineData(1542, 3)]
    public void NothingElseIsATick(uint category, uint arg2) => Assert.Null(TickDecoding.Decode(category, 0, arg2, 100, Source, 0));
}
