import { type NextRequest, NextResponse } from "next/server"
import { ModelService } from "@/lib/services/model-service"

export async function DELETE(
  request: NextRequest,
  { params }: { params: { model_id: string; market_id: string } }
) {
  try {
    const deleted = await ModelService.removeMarketFromModel(
      params.model_id,
      params.market_id
    )

    if (!deleted) {
      return NextResponse.json(
        { error: "Market not found in model" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: { model_id: params.model_id, market_id: params.market_id },
    })
  } catch (error: any) {
    console.error("[v0] Error removing market from model:", error)
    return NextResponse.json(
      { error: "Failed to remove market from model" },
      { status: 500 }
    )
  }
}
