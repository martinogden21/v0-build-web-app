"use client"

import type React from "react"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import Image from "next/image"
import { TrendingUp, LineChart, Database, ChevronDown, Globe, DollarSign, Ruler, Tag, BarChart3, ChromeIcon as CurveIcon, Play, FlaskConical } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const navigation = [
  { name: "Market", href: "/market", icon: TrendingUp },
  { name: "Model", href: "/model", icon: null },
]

const analysisItems = [
  { name: "Simulations", href: "/simulations", icon: Play, description: "Monte Carlo simulations" },
  { name: "Analyses", href: "/analysis", icon: FlaskConical, description: "Valuation analyses" },
]

const dataReferences = [
  { name: "Price Datasets", href: "/price-datasets", icon: BarChart3, description: "Historical price data" },
  { name: "Forward Curves", href: "/forward-curves", icon: CurveIcon, description: "Forward price curves" },
  { type: "separator" },
  { name: "Regions", href: "/regions", icon: Globe, description: "Geographic regions" },
  { name: "Currencies", href: "/currencies", icon: DollarSign, description: "Currency definitions" },
  { name: "Units", href: "/units", icon: Ruler, description: "Units of measurement" },
  { name: "Market Types", href: "/market-types", icon: Tag, description: "Market classifications" },
]

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="flex h-screen flex-col">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-3">
              <Image src="/logo.svg" alt="Extrinsic Analytics" width={180} height={32} className="h-8 w-auto" />
            </Link>

            <nav className="flex gap-1">
              {/* Data & References Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger
                  className={cn(
                    "flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors outline-none",
                    dataReferences.some(item => 'href' in item && pathname?.startsWith(item.href))
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                  )}
                >
                  <Database className="h-4 w-4" />
                  Data & References
                  <ChevronDown className="h-3 w-3" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-56">
                  {dataReferences.map((item, index) => {
                    if (item.type === "separator") {
                      return <DropdownMenuSeparator key={`sep-${index}`} />
                    }
                    const Icon = item.icon
                    const isActive = pathname?.startsWith(item.href)
                    return (
                      <DropdownMenuItem key={item.name} asChild>
                        <Link
                          href={item.href}
                          className={cn(
                            "flex items-center gap-3 cursor-pointer",
                            isActive && "bg-accent"
                          )}
                        >
                          {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
                          <div className="flex flex-col">
                            <span>{item.name}</span>
                            <span className="text-xs text-muted-foreground">{item.description}</span>
                          </div>
                        </Link>
                      </DropdownMenuItem>
                    )
                  })}
                </DropdownMenuContent>
              </DropdownMenu>

              {navigation.map((item) => {
                const Icon = item.icon
                const isActive = pathname?.startsWith(item.href)
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-accent text-accent-foreground"
                        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                    )}
                  >
                    {Icon && <Icon className="h-4 w-4" />}
                    {item.name}
                  </Link>
                )
              })}

              {/* Analysis Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger
                  className={cn(
                    "flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors outline-none",
                    analysisItems.some(item => pathname?.startsWith(item.href))
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                  )}
                >
                  <LineChart className="h-4 w-4" />
                  Analysis
                  <ChevronDown className="h-3 w-3" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-56">
                  {analysisItems.map((item) => {
                    const Icon = item.icon
                    const isActive = pathname?.startsWith(item.href)
                    return (
                      <DropdownMenuItem key={item.name} asChild>
                        <Link
                          href={item.href}
                          className={cn(
                            "flex items-center gap-3 cursor-pointer",
                            isActive && "bg-accent"
                          )}
                        >
                          {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
                          <div className="flex flex-col">
                            <span>{item.name}</span>
                            <span className="text-xs text-muted-foreground">{item.description}</span>
                          </div>
                        </Link>
                      </DropdownMenuItem>
                    )
                  })}
                </DropdownMenuContent>
              </DropdownMenu>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">Energy Trader</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-muted/30">{children}</main>
    </div>
  )
}
