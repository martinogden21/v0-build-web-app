import { type NextRequest, NextResponse } from "next/server"
import { MarketService } from "@/lib/services/market-service"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const market = await MarketService.createMarket({
      name: body.name,
      market_type: body.market_type,
      region: body.region,
      unit: body.unit,
      currency: body.currency,
      created_by: body.created_by,
    })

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
          code: "CREATE_MARKET_ERROR",
          message: error.message,
        },
      },
      { status: 400 },
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "20")
    const market_type = searchParams.get("market_type") || undefined
    const region = searchParams.get("region") || undefined

    const result = await MarketService.getMarkets({
      page,
      limit,
      market_type,
      region,
    })

    return NextResponse.json({
      success: true,
      data: result,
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
          code: "GET_MARKETS_ERROR",
          message: error.message,
        },
      },
      { status: 400 },
    )
  }
}
