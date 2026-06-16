import { type NextRequest, NextResponse } from "next/server"
import { SimulationService } from "@/lib/services/simulation-service"

export async function GET(
  request: NextRequest,
  { params }: { params: { simulation_id: string } }
) {
  try {
    const { simulation_id } = params
    const simulation = await SimulationService.getSimulation(simulation_id)

    if (!simulation) {
      return NextResponse.json({ error: "Simulation not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: simulation,
    })
  } catch (error) {
    console.error("[v0] Error fetching simulation:", error)
    return NextResponse.json({ error: "Failed to fetch simulation" }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { simulation_id: string } }
) {
  try {
    const { simulation_id } = params
    const body = await request.json()

    const simulation = await SimulationService.updateSimulation(simulation_id, {
      name: body.name,
      description: body.description,
      model_id: body.model_id,
      num_simulations: body.num_simulations,
      seed: body.seed,
      start_date: body.start_date,
      end_date: body.end_date,
      status: body.status,
    })

    if (!simulation) {
      return NextResponse.json({ error: "Simulation not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: simulation,
    })
  } catch (error) {
    console.error("[v0] Error updating simulation:", error)
    return NextResponse.json({ error: "Failed to update simulation" }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { simulation_id: string } }
) {
  try {
    const { simulation_id } = params
    const success = await SimulationService.deleteSimulation(simulation_id)

    if (!success) {
      return NextResponse.json({ error: "Failed to delete simulation" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
    })
  } catch (error) {
    console.error("[v0] Error deleting simulation:", error)
    return NextResponse.json({ error: "Failed to delete simulation" }, { status: 500 })
  }
}
