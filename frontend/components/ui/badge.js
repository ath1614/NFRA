import * as React from "react"

const Badge = React.forwardRef(({ className, variant = 'default', ...props }, ref) => {
  const variants = {
    default: "bg-black text-white border-black",
    secondary: "bg-white text-black border-black",
    destructive: "bg-white text-black border-black",
    outline: "bg-white text-black border-black"
  }

  return (
    <div
      ref={ref}
      className={`inline-flex items-center gap-2 border-2 px-4 py-2 text-xs font-bold uppercase tracking-wider ${variants[variant]} ${className || ''}`}
      {...props}
    />
  )
})

Badge.displayName = "Badge"

export { Badge }
