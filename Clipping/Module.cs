namespace PfPresets.Clipping
{
    internal abstract class Module
    {
        public virtual bool IsEnabled => true;
        public virtual void Enable() { }
        public virtual void Disable() { }
    }
}
