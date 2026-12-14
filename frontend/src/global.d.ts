import 'react'

// Lets components pass CSS variables in `style`.
declare module 'react' {
  interface CSSProperties {
    [key: `--${string}`]: string | number | undefined
  }
}
