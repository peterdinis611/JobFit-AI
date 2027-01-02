import * as React from "react"

import { styles } from "@/styles/components/ui/input.stylex";
import { sx, type XStyle } from "@/lib/sx"

function Input({
  className,
  xstyle,
  type,
  ...props
}: React.ComponentProps<"input"> & { xstyle?: XStyle }) {
  return (
    <input
      type={type}
      data-slot="input"
      {...sx(className, styles.input, xstyle)}
      {...props}
    />
  )
}

export { Input }
