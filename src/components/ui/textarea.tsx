import * as React from "react"

import { styles } from "@/styles/components/ui/textarea.stylex";
import { sx, type XStyle } from "@/lib/sx"

function Textarea({
  className,
  xstyle,
  ...props
}: React.ComponentProps<"textarea"> & { xstyle?: XStyle }) {
  return (
    <textarea
      data-slot="textarea"
      {...sx(className, styles.textarea, xstyle)}
      {...props}
    />
  )
}

export { Textarea }
