using System;
using System.Diagnostics;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Threading;

namespace NativeMeter.Ui;

/// <summary>
/// JIT-compiles the window's code (this plugin's UI types and KamiToolKit) on a thread-pool thread
/// at load, so the first open doesn't pay for compiling hundreds of methods on the game's main
/// thread. Compiling only: nothing is executed and no static constructors run.
/// </summary>
public static class JitWarmup {
    private const BindingFlags All = BindingFlags.Instance | BindingFlags.Static | BindingFlags.Public
        | BindingFlags.NonPublic | BindingFlags.DeclaredOnly;

    /// <returns>Methods compiled and the time taken.</returns>
    public static (int Methods, TimeSpan Elapsed) Run(CancellationToken token, params Assembly[] assemblies) {
        var started = Stopwatch.GetTimestamp();
        var count = 0;
        foreach (var assembly in assemblies) {
            Type?[] types;
            try {
                types = assembly.GetTypes();
            } catch (ReflectionTypeLoadException ex) {
                types = ex.Types;
            }

            foreach (var type in types) {
                if (type is null || type.ContainsGenericParameters || type.IsInterface) continue;
                foreach (var method in type.GetMethods(All)) count += Prepare(method) ? 1 : 0;
                foreach (var ctor in type.GetConstructors(All)) {
                    if (!ctor.IsStatic) count += Prepare(ctor) ? 1 : 0;
                }
                if (token.IsCancellationRequested) return (count, Stopwatch.GetElapsedTime(started));
            }
        }
        return (count, Stopwatch.GetElapsedTime(started));
    }

    private static bool Prepare(MethodBase method) {
        if (method.IsAbstract || method.ContainsGenericParameters) return false;
        var impl = method.MethodImplementationFlags;
        if ((impl & (MethodImplAttributes.InternalCall | MethodImplAttributes.Runtime)) != 0) return false;
        if ((method.Attributes & MethodAttributes.PinvokeImpl) != 0) return false;
        try {
            RuntimeHelpers.PrepareMethod(method.MethodHandle);
            return true;
        } catch (Exception) {
            return false; // some methods can't be prepared ahead (e.g. need runtime-only context); they JIT on first call
        }
    }
}
