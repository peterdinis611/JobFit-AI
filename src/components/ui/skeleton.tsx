import { sx, type XStyle } from "@/lib/sx"

import { styles } from "@/styles/components/ui/skeleton.stylex";
function Skeleton({
  className,
  xstyle,
  ...props
}: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <div data-slot="skeleton" {...sx(className, styles.skeleton, xstyle)} {...props} />
}

export { Skeleton }
