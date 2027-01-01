import { Loader2Icon } from "lucide-react"
import * as stylex from "@stylexjs/stylex"
import { sx, type XStyle } from "@/lib/sx"

const spin = stylex.keyframes({
  to: { transform: "rotate(360deg)" },
})

const styles = stylex.create({
  spinner: {
    width: "1rem",
    height: "1rem",
    animationName: spin,
    animationDuration: "1s",
    animationTimingFunction: "linear",
    animationIterationCount: "infinite",
  },
})

function Spinner({
  className,
  xstyle,
  ...props
}: React.ComponentProps<"svg"> & { xstyle?: XStyle }) {
  const compiled = sx(className, styles.spinner, xstyle)
  return (
    <Loader2Icon
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      className={compiled.className}
      style={compiled.style}
      {...props}
    />
  )
}

export { Spinner }
