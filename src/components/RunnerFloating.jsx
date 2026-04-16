export default function RunnerFloating() {
  return (
    <img
      src="/illustrations/runner-floating.png"
      alt=""
      style={{
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 180,
        opacity: 0.85,
        pointerEvents: 'none',
        zIndex: 0,
        maxWidth: '45%',
      }}
    />
  )
}
