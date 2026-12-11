
"use client";

import { useEffect, useState } from "react";
import { MainNav } from "@/components/main-nav"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  SidebarFooter
} from "@/components/ui/sidebar"
import { Sprout } from "lucide-react"
import { WelcomeDialog } from "@/components/welcome-dialog";
import { LocationProvider } from "@/contexts/location-context";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);


  return (
    <LocationProvider>
      <SidebarProvider defaultOpen={true}>
      <Sidebar collapsible="icon" variant="sidebar">
        <SidebarHeader>
           <div className="flex items-center gap-3 p-2">
            <Sprout className="h-10 w-10 text-primary" />
            <span className="min-w-0 flex-1 overflow-hidden whitespace-nowrap transition-all group-data-[state=collapsed]:w-0 group-data-[state=collapsed]:opacity-0 group-data-[state=collapsed]:delay-0 delay-200 text-2xl font-bold text-primary font-headline">
              Krishi Mitra
            </span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <MainNav />
        </SidebarContent>
        <SidebarFooter>
          {/* UserNav was here */}
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="flex min-h-screen flex-col bg-background/95 supports-[backdrop-filter]:bg-background/60 supports-[backdrop-filter]:backdrop-blur-xl">
         <div
            className="flex-grow flex flex-col"
          >
            {children}
          </div>
          {isClient && <WelcomeDialog />}
      </SidebarInset>
    </SidebarProvider>
    </LocationProvider>
  )
}
