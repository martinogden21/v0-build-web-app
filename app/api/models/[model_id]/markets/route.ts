import { type NextRequest, NextResponse } from "next/server"
import { ModelService } from "@/lib/services/model-service"

export async function GET(
  request: NextRequest,
  { params }: { params: { model_id: string } }
) {
  try {
    const markets = await ModelService.getModelMarkets(params.model_id)

    return NextResponse.json({
      success: true,
      data: markets,
    })
  } catch (error: any) {
    console.error("[v0] Error fetching model markets:", error)
    return NextResponse.json(
      { error: "Failed to fetch model markets" },
      { status: 500 }
    )
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { model_id: string } }
) {
  try {
    const body = await request.json()

    const modelMarket = await ModelService.addMarketToModel(
      params.model_id,
      body.market_id
    )

    return NextResponse.json({
      success: true,
      data: modelMarket,
    })
  } catch (error: any) {
    console.error("[v0] Error adding market to model:", error)
    return NextResponse.json(
      { error: "Failed to add market to model" },
      { status: 500 }
    )
  }
}
