import * as React from "react"

const Button = React.forwardRef(({ className, variant = 'default', size = 'md', asChild, ...props }, ref) => {
  const baseStyles = "inline-flex items-center justify-center font-bold uppercase tracking-wide transition-all duration-150 disabled:pointer-events-none disabled:opacity-50 border-2 border-black"

  const variants = {
    default: "bg-black text-white shadow-yellow hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-yellow-lg",
    destructive: "bg-white text-black shadow-brutal hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-yellow",
    outline: "bg-white text-black shadow-brutal hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-yellow",
    secondary: "bg-white text-black shadow-brutal hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-yellow",
    ghost: "border-0 hover:bg-black hover:text-white",
    link: "border-0 underline hover:no-underline"
  }

  const sizes = {
    sm: "h-9 px-3 text-xs",
    md: "h-10 px-4 py-2 text-sm",
    lg: "h-11 px-8 text-base",
    icon: "h-10 w-10"
  }

  const Comp = asChild ? 'span' : 'button'

  return (
    <Comp
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className || ''}`}
      ref={ref}
      {...props}
    />
  )
})

Button.displayName = "Button"

export { Button }
