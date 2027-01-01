import * as stylex from "@stylexjs/stylex"
import { color } from "@/styles/tokens.stylex"
import { sx, type XStyle } from "@/lib/sx"

const pulse = stylex.keyframes({
  "50%": { opacity: 0.5 },
})

const styles = stylex.create({
  skeleton: {
    animationName: pulse,
    animationDuration: "2s",
    animationIterationCount: "infinite",
    borderRadius: "0.375rem",
    backgroundColor: color.muted,
  },
})

function Skeleton({
  className,
  xstyle,
  ...props
}: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <div data-slot="skeleton" {...sx(className, styles.skeleton, xstyle)} {...props} />
}

export { Skeleton }
