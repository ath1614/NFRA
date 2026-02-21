import * as React from "react"

const Progress = React.forwardRef(({ className, value = 0, ...props }, ref) => (
  <div
    ref={ref}
    className={`relative h-4 w-full overflow-hidden border-2 border-black bg-white ${className || ''}`}
    {...props}
  >
    <div
      className="h-full bg-black transition-all duration-300"
      style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
    />
  </div>
))

Progress.displayName = "Progress"

export { Progress }
