import { type NextRequest, NextResponse } from "next/server"
import { ModelService } from "@/lib/services/model-service"

export async function GET(
  request: NextRequest,
  { params }: { params: { model_id: string } }
) {
  try {
    const marketParameters = await ModelService.getMarketParameters(params.model_id)
    const crossMarketParameters = await ModelService.getCrossMarketParameters(params.model_id)

    return NextResponse.json({
      success: true,
      data: {
        marketParameters,
        crossMarketParameters,
      },
    })
  } catch (error: any) {
    console.error("[v0] Error fetching parameters:", error)
    return NextResponse.json(
      { error: "Failed to fetch parameters" },
      { status: 500 }
    )
  }
}
