import { type NextRequest, NextResponse } from "next/server"
import { MarketService } from "@/lib/services/market-service"

export async function GET(request: NextRequest, { params }: { params: { market_id: string } }) {
  try {
    const market = await MarketService.getMarketById(params.market_id)

    if (!market) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "MARKET_NOT_FOUND",
            message: "Market not found",
          },
        },
        { status: 404 },
      )
    }

    return NextResponse.json({
      success: true,
      data: market,
      metadata: {
        timestamp: new Date().toISOString(),
        request_id: crypto.randomUUID(),
      },
    })
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "GET_MARKET_ERROR",
          message: error.message,
        },
      },
      { status: 400 },
    )
  }
}
