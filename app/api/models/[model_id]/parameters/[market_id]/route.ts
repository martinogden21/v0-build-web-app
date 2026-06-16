import { type NextRequest, NextResponse } from "next/server"
import { ModelService } from "@/lib/services/model-service"

export async function GET(
  request: NextRequest,
  { params }: { params: { model_id: string; market_id: string } }
) {
  try {
    const parameter = await ModelService.getMarketParameterByModelAndMarket(
      params.model_id,
      params.market_id
    )

    return NextResponse.json({
      success: true,
      data: parameter,
    })
  } catch (error: any) {
    console.error("[v0] Error fetching market parameter:", error)
    return NextResponse.json(
      { error: "Failed to fetch market parameter" },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { model_id: string; market_id: string } }
) {
  try {
    const body = await request.json()

    const parameter = await ModelService.upsertMarketParameter({
      model_id: params.model_id,
      market_id: params.market_id,
      model_type: body.model_type || "single_factor",
      distribution_type: body.distribution_type || "normal",
      implied_volatility: body.implied_volatility || [0.25],
      mean_reversion: body.mean_reversion || 0,
      jump_volatility: body.jump_volatility || 0,
      jump_frequency: body.jump_frequency || 0,
      jump_filter: body.jump_filter || 0,
    })

    return NextResponse.json({
      success: true,
      data: parameter,
    })
  } catch (error: any) {
    console.error("[v0] Error saving market parameter:", error)
    return NextResponse.json(
      { error: "Failed to save market parameter" },
      { status: 500 }
    )
  }
}
