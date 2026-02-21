import * as React from "react"

const Input = React.forwardRef(({ className, type = 'text', ...props }, ref) => (
  <input
    type={type}
    className={`flex h-10 w-full border-2 border-black bg-white px-4 py-3 text-sm font-medium focus:outline-none focus:translate-x-[-2px] focus:translate-y-[-2px] focus:shadow-yellow transition-all disabled:cursor-not-allowed disabled:opacity-50 file:border-0 file:bg-transparent file:text-sm file:font-bold ${className || ''}`}
    ref={ref}
    {...props}
  />
))

Input.displayName = "Input"

export { Input }
