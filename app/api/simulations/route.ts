import { type NextRequest, NextResponse } from "next/server"
import { SimulationService } from "@/lib/services/simulation-service"

export async function GET() {
  try {
    const simulations = await SimulationService.getSimulations()
    return NextResponse.json({
      success: true,
      data: simulations,
    })
  } catch (error) {
    console.error("[v0] Error fetching simulations:", error)
    return NextResponse.json({ error: "Failed to fetch simulations" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const simulation = await SimulationService.createSimulation({
      name: body.name,
      description: body.description,
      model_id: body.model_id || null,
      num_simulations: body.num_simulations || 1000,
      seed: body.seed || null,
      start_date: body.start_date,
      end_date: body.end_date,
      status: body.status || "draft",
    })

    return NextResponse.json({
      success: true,
      data: simulation,
    })
  } catch (error) {
    console.error("[v0] Error creating simulation:", error)
    return NextResponse.json({ error: "Failed to create simulation" }, { status: 500 })
  }
}
