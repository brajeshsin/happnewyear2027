import { Canvas } from '@react-three/fiber'

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    )
  } catch {
    return false
  }
}

export function SafeCanvas({ fallbackClassName = '', fallback = null, children, ...props }) {
  if (!hasWebGL()) {
    return (
      <div
        className={`safe-canvas-fallback ${fallbackClassName}`}
        aria-hidden="true"
      >
        {fallback}
      </div>
    )
  }

  return <Canvas {...props}>{children}</Canvas>
}
