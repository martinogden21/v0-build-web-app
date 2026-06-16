import { AppLayout } from "@/components/app-layout"

export default function Loading() {
  return (
    <AppLayout>
      <div className="container mx-auto max-w-7xl p-6">
        <p className="text-muted-foreground">Loading price data...</p>
      </div>
    </AppLayout>
  )
}
