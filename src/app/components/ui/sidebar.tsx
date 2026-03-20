/**
 * Breadcrumbs: src > app > components > ui > sidebar
 * Purpose: Preserve the public sidebar import surface while delegating implementation to focused modules.
 * Public contract: Re-exports the sidebar primitives consumed across the frontend.
 */
"use client";

export { SidebarProvider, useSidebar } from "./sidebar-context";
export { Sidebar, SidebarInset, SidebarRail, SidebarTrigger } from "./sidebar-shell";
export {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarSeparator,
} from "./sidebar-sections";
export {
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "./sidebar-menu";
