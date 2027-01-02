import * as React from "react"

import { styles } from "@/styles/components/ui/kbd.stylex";
import { sx, type XStyle } from "@/lib/sx"

function Kbd({ className, xstyle, ...props }: React.ComponentProps<"kbd"> & { xstyle?: XStyle }) {
  return <kbd data-slot="kbd" {...sx(className, styles.kbd, xstyle)} {...props} />
}

function KbdGroup({ className, xstyle, ...props }: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <kbd data-slot="kbd-group" {...sx(className, styles.group, xstyle)} {...props} />
}

export { Kbd, KbdGroup }
