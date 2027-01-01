"use client"

import * as React from "react"
import { Slot } from "radix-ui"
import { PanelLeftIcon } from "@/components/icons"
import * as stylex from "@stylexjs/stylex"
import { color } from "@/styles/tokens.stylex"
import { sx, type XStyle } from "@/lib/sx"

import { useIsMobile } from "@/hooks/use-mobile"
import { useI18n } from "@/lib/i18n/provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const SIDEBAR_COOKIE_NAME = "sidebar_state"
const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7
const SIDEBAR_WIDTH = "16rem"
const SIDEBAR_WIDTH_MOBILE = "18rem"
const SIDEBAR_WIDTH_ICON = "3rem"
const SIDEBAR_KEYBOARD_SHORTCUT = "b"

type SidebarContextProps = {
  state: "expanded" | "collapsed"
  open: boolean
  setOpen: (open: boolean) => void
  openMobile: boolean
  setOpenMobile: (open: boolean) => void
  isMobile: boolean
  toggleSidebar: () => void
}

const SidebarContext = React.createContext<SidebarContextProps | null>(null)

function useSidebar() {
  const context = React.useContext(SidebarContext)
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider.")
  }
  return context
}

const styles = stylex.create({
  wrapper: {
    display: "flex",
    minHeight: "100svh",
    width: "100%",
  },
  staticSidebar: {
    display: "flex",
    height: "100%",
    width: "var(--sidebar-width)",
    flexDirection: "column",
    backgroundColor: color.sidebar,
    color: color.sidebarForeground,
  },
  desktop: {
    display: {
      default: "none",
      "@media (min-width: 768px)": "block",
    },
    color: color.sidebarForeground,
  },
  gap: {
    position: "relative",
    width: "var(--sidebar-width)",
    alignSelf: "stretch",
    minHeight: "100svh",
    backgroundColor: "transparent",
    transitionProperty: "width",
    transitionDuration: "200ms",
  },
  container: {
    position: "fixed",
    insetBlock: 0,
    zIndex: 10,
    display: {
      default: "none",
      "@media (min-width: 768px)": "flex",
    },
    height: "100svh",
    width: "var(--sidebar-width)",
    transitionProperty: "left, right, width",
    transitionDuration: "200ms",
  },
  inner: {
    display: "flex",
    width: "100%",
    height: "100%",
    flexDirection: "column",
    overflow: "hidden",
    backgroundColor: color.sidebar,
  },
  mobileInner: {
    display: "flex",
    height: "100%",
    width: "100%",
    flexDirection: "column",
  },
  header: {
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
    padding: "0.5rem",
  },
  footer: {
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
    padding: "0.5rem",
  },
  content: {
    display: "flex",
    minHeight: 0,
    flex: 1,
    flexDirection: "column",
    overflow: "auto",
  },
  group: {
    position: "relative",
    display: "flex",
    width: "100%",
    minWidth: 0,
    flexDirection: "column",
    padding: "0.5rem",
  },
  groupLabel: {
    display: "flex",
    height: "2rem",
    flexShrink: 0,
    alignItems: "center",
    borderRadius: "0.375rem",
    paddingInline: "0.5rem",
    fontSize: "0.75rem",
    fontWeight: 500,
    color: "color-mix(in srgb, var(--sidebar-foreground) 70%, transparent)",
  },
  groupAction: {
    position: "absolute",
    top: "0.875rem",
    right: "0.75rem",
    display: "flex",
    width: "1.25rem",
    aspectRatio: "1 / 1",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "0.375rem",
    color: color.sidebarForeground,
  },
  groupContent: {
    width: "100%",
    fontSize: "0.875rem",
  },
  menu: {
    display: "flex",
    width: "100%",
    minWidth: 0,
    flexDirection: "column",
    margin: 0,
    padding: 0,
    listStyle: "none",
  },
  menuItem: {
    position: "relative",
  },
  menuButton: {
    display: "flex",
    width: "100%",
    alignItems: "center",
    gap: "0.5rem",
    overflow: "hidden",
    borderRadius: "0.375rem",
    padding: "0.5rem",
    textAlign: "left",
    textDecoration: "none",
    fontSize: "0.875rem",
    backgroundColor: {
      default: "transparent",
      ":hover": color.sidebarAccent,
    },
    color: {
      default: color.sidebarForeground,
      ":hover": color.sidebarAccentForeground,
    },
    outline: "none",
    borderWidth: 0,
  },
  menuButtonSm: { height: "1.75rem", fontSize: "0.75rem" },
  menuButtonDefault: { height: "2rem" },
  menuButtonLg: { height: "3rem" },
  menuAction: {
    position: "absolute",
    top: "0.375rem",
    right: "0.25rem",
    display: "flex",
    width: "1.25rem",
    aspectRatio: "1 / 1",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "0.375rem",
    color: color.sidebarForeground,
  },
  menuBadge: {
    pointerEvents: "none",
    position: "absolute",
    right: "0.25rem",
    display: "flex",
    height: "1.25rem",
    minWidth: "1.25rem",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "0.375rem",
    paddingInline: "0.25rem",
    fontSize: "0.75rem",
    fontWeight: 500,
    color: color.sidebarForeground,
  },
  menuSkeleton: {
    display: "flex",
    height: "2rem",
    alignItems: "center",
    gap: "0.5rem",
    borderRadius: "0.375rem",
    paddingInline: "0.5rem",
  },
  menuSub: {
    marginInline: "0.875rem",
    display: "flex",
    minWidth: 0,
    flexDirection: "column",
    gap: "0.25rem",
    borderLeftWidth: 1,
    borderLeftStyle: "solid",
    borderLeftColor: color.sidebarBorder,
    paddingInline: "0.625rem",
    paddingBlock: "0.125rem",
    listStyle: "none",
  },
  menuSubButton: {
    display: "flex",
    height: "1.75rem",
    minWidth: 0,
    alignItems: "center",
    gap: "0.5rem",
    overflow: "hidden",
    borderRadius: "0.375rem",
    paddingInline: "0.5rem",
    color: color.sidebarForeground,
    backgroundColor: {
      default: "transparent",
      ":hover": color.sidebarAccent,
    },
  },
  inset: {
    position: "relative",
    display: "flex",
    width: "100%",
    flex: 1,
    flexDirection: "column",
    backgroundColor: color.background,
  },
  rail: {
    position: "absolute",
    insetBlock: 0,
    zIndex: 20,
    display: {
      default: "none",
      "@media (min-width: 640px)": "flex",
    },
    width: "1rem",
    appearance: "none",
    borderWidth: 0,
    padding: 0,
    backgroundColor: "transparent",
    cursor: "col-resize",
  },
  srOnly: {
    position: "absolute",
    width: 1,
    height: 1,
    overflow: "hidden",
    clip: "rect(0, 0, 0, 0)",
  },
  separator: {
    marginInline: "0.5rem",
    width: "auto",
    backgroundColor: color.sidebarBorder,
  },
})

function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange: setOpenProp,
  className,
  xstyle,
  style,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  xstyle?: XStyle
}) {
  const isMobile = useIsMobile()
  const [openMobile, setOpenMobile] = React.useState(false)
  const [_open, _setOpen] = React.useState(defaultOpen)
  const open = openProp ?? _open
  const setOpen = React.useCallback(
    (value: boolean | ((value: boolean) => boolean)) => {
      const openState = typeof value === "function" ? value(open) : value
      if (setOpenProp) setOpenProp(openState)
      else _setOpen(openState)
      document.cookie = `${SIDEBAR_COOKIE_NAME}=${openState}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`
    },
    [setOpenProp, open],
  )

  const toggleSidebar = React.useCallback(() => {
    return isMobile ? setOpenMobile((value) => !value) : setOpen((value) => !value)
  }, [isMobile, setOpen, setOpenMobile])

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === SIDEBAR_KEYBOARD_SHORTCUT && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        toggleSidebar()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [toggleSidebar])

  const state = open ? "expanded" : "collapsed"
  const contextValue = React.useMemo<SidebarContextProps>(
    () => ({
      state,
      open,
      setOpen,
      isMobile,
      openMobile,
      setOpenMobile,
      toggleSidebar,
    }),
    [state, open, setOpen, isMobile, openMobile, setOpenMobile, toggleSidebar],
  )

  return (
    <SidebarContext.Provider value={contextValue}>
      <div
        data-slot="sidebar-wrapper"
        style={{ "--sidebar-width": SIDEBAR_WIDTH, "--sidebar-width-icon": SIDEBAR_WIDTH_ICON, ...style } as React.CSSProperties}
        {...sx(className, styles.wrapper, xstyle)}
        {...props}
      >
        {children}
      </div>
    </SidebarContext.Provider>
  )
}

function Sidebar({
  side = "left",
  variant = "sidebar",
  collapsible = "offcanvas",
  className,
  xstyle,
  children,
  dir,
  ...props
}: React.ComponentProps<"div"> & {
  side?: "left" | "right"
  variant?: "sidebar" | "floating" | "inset"
  collapsible?: "offcanvas" | "icon" | "none"
  xstyle?: XStyle
}) {
  const { isMobile, state, openMobile, setOpenMobile } = useSidebar()
  const { dict } = useI18n()

  if (collapsible === "none") {
    return (
      <div data-slot="sidebar" {...sx(className, styles.staticSidebar, xstyle)} {...props}>
        {children}
      </div>
    )
  }

  if (isMobile) {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile} {...props}>
        <SheetContent
          dir={dir}
          data-sidebar="sidebar"
          data-slot="sidebar"
          data-mobile="true"
          side={side}
          style={{ "--sidebar-width": SIDEBAR_WIDTH_MOBILE } as React.CSSProperties}
        >
          <SheetHeader className="sr-only">
            <SheetTitle>{dict.extra.sidebar}</SheetTitle>
            <SheetDescription>{dict.extra.sidebarMobile}</SheetDescription>
          </SheetHeader>
          <div {...stylex.props(styles.mobileInner)}>{children}</div>
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <div
      {...stylex.props(styles.desktop)}
      data-state={state}
      data-collapsible={state === "collapsed" ? collapsible : ""}
      data-variant={variant}
      data-side={side}
      data-slot="sidebar"
    >
      <div data-slot="sidebar-gap" {...stylex.props(styles.gap)} />
      <div
        data-slot="sidebar-container"
        data-side={side}
        {...sx(className, styles.container, xstyle)}
        {...props}
      >
        <div data-sidebar="sidebar" data-slot="sidebar-inner" {...stylex.props(styles.inner)}>
          {children}
        </div>
      </div>
    </div>
  )
}

function SidebarTrigger({
  className,
  xstyle,
  onClick,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { toggleSidebar, state } = useSidebar()
  const { dict } = useI18n()
  const collapsed = state === "collapsed"
  const label = collapsed ? dict.nav.expand : dict.nav.collapse
  return (
    <Button
      data-sidebar="trigger"
      data-slot="sidebar-trigger"
      variant="ghost"
      size="icon-sm"
      className={className}
      xstyle={xstyle}
      aria-label={label}
      onClick={(event) => {
        onClick?.(event)
        toggleSidebar()
      }}
      {...props}
    >
      <PanelLeftIcon />
      <span {...stylex.props(styles.srOnly)}>{label}</span>
    </Button>
  )
}

function SidebarRail({ className, xstyle, ...props }: React.ComponentProps<"button"> & { xstyle?: XStyle }) {
  const { toggleSidebar, state } = useSidebar()
  const { dict } = useI18n()
  const collapsed = state === "collapsed"
  const label = collapsed ? dict.nav.expand : dict.nav.collapse
  return (
    <button
      type="button"
      data-sidebar="rail"
      data-slot="sidebar-rail"
      aria-label={label}
      tabIndex={-1}
      onClick={toggleSidebar}
      title={label}
      {...sx(className, styles.rail, xstyle)}
      {...props}
    />
  )
}

function SidebarInset({ className, xstyle, ...props }: React.ComponentProps<"main"> & { xstyle?: XStyle }) {
  return <main data-slot="sidebar-inset" {...sx(className, styles.inset, xstyle)} {...props} />
}

function SidebarInput({ className, xstyle, ...props }: React.ComponentProps<typeof Input>) {
  return <Input data-slot="sidebar-input" data-sidebar="input" className={className} xstyle={xstyle} {...props} />
}

function SidebarHeader({ className, xstyle, ...props }: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <div data-slot="sidebar-header" data-sidebar="header" {...sx(className, styles.header, xstyle)} {...props} />
}

function SidebarFooter({ className, xstyle, ...props }: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <div data-slot="sidebar-footer" data-sidebar="footer" {...sx(className, styles.footer, xstyle)} {...props} />
}

function SidebarSeparator({ className, xstyle, ...props }: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="sidebar-separator"
      data-sidebar="separator"
      className={className}
      xstyle={[styles.separator, xstyle]}
      {...props}
    />
  )
}

function SidebarContent({ className, xstyle, ...props }: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <div data-slot="sidebar-content" data-sidebar="content" {...sx(className, styles.content, xstyle)} {...props} />
}

function SidebarGroup({ className, xstyle, ...props }: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <div data-slot="sidebar-group" data-sidebar="group" {...sx(className, styles.group, xstyle)} {...props} />
}

function SidebarGroupLabel({
  className,
  xstyle,
  asChild = false,
  ...props
}: React.ComponentProps<"div"> & { asChild?: boolean; xstyle?: XStyle }) {
  const Comp = asChild ? Slot.Root : "div"
  return <Comp data-slot="sidebar-group-label" data-sidebar="group-label" {...sx(className, styles.groupLabel, xstyle)} {...props} />
}

function SidebarGroupAction({
  className,
  xstyle,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean; xstyle?: XStyle }) {
  const Comp = asChild ? Slot.Root : "button"
  return <Comp data-slot="sidebar-group-action" data-sidebar="group-action" {...sx(className, styles.groupAction, xstyle)} {...props} />
}

function SidebarGroupContent({ className, xstyle, ...props }: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <div data-slot="sidebar-group-content" data-sidebar="group-content" {...sx(className, styles.groupContent, xstyle)} {...props} />
}

function SidebarMenu({ className, xstyle, ...props }: React.ComponentProps<"ul"> & { xstyle?: XStyle }) {
  return <ul data-slot="sidebar-menu" data-sidebar="menu" {...sx(className, styles.menu, xstyle)} {...props} />
}

function SidebarMenuItem({ className, xstyle, ...props }: React.ComponentProps<"li"> & { xstyle?: XStyle }) {
  return <li data-slot="sidebar-menu-item" data-sidebar="menu-item" {...sx(className, styles.menuItem, xstyle)} {...props} />
}

function SidebarMenuButton({
  asChild = false,
  isActive = false,
  variant = "default",
  size = "default",
  tooltip,
  className,
  xstyle,
  ...props
}: React.ComponentProps<"button"> & {
  asChild?: boolean
  isActive?: boolean
  variant?: "default" | "outline"
  size?: "default" | "sm" | "lg"
  tooltip?: string | React.ComponentProps<typeof TooltipContent>
  xstyle?: XStyle
}) {
  const Comp = asChild ? Slot.Root : "button"
  const { isMobile, state } = useSidebar()
  const button = (
    <Comp
      data-slot="sidebar-menu-button"
      data-sidebar="menu-button"
      data-size={size}
      data-active={isActive}
      data-variant={variant}
      {...sx(
        className,
        styles.menuButton,
        size === "sm" ? styles.menuButtonSm : size === "lg" ? styles.menuButtonLg : styles.menuButtonDefault,
        xstyle,
      )}
      {...props}
    />
  )

  if (!tooltip) return button
  const tooltipProps = typeof tooltip === "string" ? { children: tooltip } : tooltip
  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="right" align="center" hidden={state !== "collapsed" || isMobile} {...tooltipProps} />
    </Tooltip>
  )
}

function SidebarMenuAction({
  className,
  xstyle,
  asChild = false,
  showOnHover = false,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean; showOnHover?: boolean; xstyle?: XStyle }) {
  const Comp = asChild ? Slot.Root : "button"
  return (
    <Comp
      data-slot="sidebar-menu-action"
      data-sidebar="menu-action"
      data-show-on-hover={showOnHover}
      {...sx(className, styles.menuAction, xstyle)}
      {...props}
    />
  )
}

function SidebarMenuBadge({ className, xstyle, ...props }: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <div data-slot="sidebar-menu-badge" data-sidebar="menu-badge" {...sx(className, styles.menuBadge, xstyle)} {...props} />
}

function SidebarMenuSkeleton({
  className,
  xstyle,
  showIcon = false,
  ...props
}: React.ComponentProps<"div"> & { showIcon?: boolean; xstyle?: XStyle }) {
  const [width] = React.useState("70%")
  return (
    <div data-slot="sidebar-menu-skeleton" data-sidebar="menu-skeleton" {...sx(className, styles.menuSkeleton, xstyle)} {...props}>
      {showIcon && <Skeleton data-sidebar="menu-skeleton-icon" />}
      <Skeleton data-sidebar="menu-skeleton-text" style={{ maxWidth: width, flex: 1, height: "1rem" }} />
    </div>
  )
}

function SidebarMenuSub({ className, xstyle, ...props }: React.ComponentProps<"ul"> & { xstyle?: XStyle }) {
  return <ul data-slot="sidebar-menu-sub" data-sidebar="menu-sub" {...sx(className, styles.menuSub, xstyle)} {...props} />
}

function SidebarMenuSubItem({ className, xstyle, ...props }: React.ComponentProps<"li"> & { xstyle?: XStyle }) {
  return <li data-slot="sidebar-menu-sub-item" data-sidebar="menu-sub-item" {...sx(className, styles.menuItem, xstyle)} {...props} />
}

function SidebarMenuSubButton({
  asChild = false,
  size = "md",
  isActive = false,
  className,
  xstyle,
  ...props
}: React.ComponentProps<"a"> & {
  asChild?: boolean
  size?: "sm" | "md"
  isActive?: boolean
  xstyle?: XStyle
}) {
  const Comp = asChild ? Slot.Root : "a"
  return (
    <Comp
      data-slot="sidebar-menu-sub-button"
      data-sidebar="menu-sub-button"
      data-size={size}
      data-active={isActive}
      {...sx(className, styles.menuSubButton, xstyle)}
      {...props}
    />
  )
}

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
}
