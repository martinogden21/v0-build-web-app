import { type NextRequest, NextResponse } from "next/server"
import { ModelService } from "@/lib/services/model-service"

export async function PUT(
  request: NextRequest,
  { params }: { params: { model_id: string } }
) {
  try {
    const body = await request.json()
    const { correlations } = body

    // Save each correlation pair
    const results = await Promise.all(
      correlations.map((c: { market_id_1: string; market_id_2: string; correlation: number }) =>
        ModelService.upsertCrossMarketParameter({
          model_id: params.model_id,
          market_id_1: c.market_id_1,
          market_id_2: c.market_id_2,
          correlation: c.correlation,
        })
      )
    )

    return NextResponse.json({
      success: true,
      data: results,
    })
  } catch (error: any) {
    console.error("[v0] Error saving correlations:", error)
    return NextResponse.json(
      { error: "Failed to save correlations" },
      { status: 500 }
    )
  }
}
