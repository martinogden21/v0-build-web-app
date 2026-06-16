import { type NextRequest, NextResponse } from "next/server"
import { MarketService } from "@/lib/services/market-service"

export async function POST(request: NextRequest, { params }: { params: { market_id: string } }) {
  try {
    const body = await request.json()

    const result = await MarketService.uploadPrices({
      market_id: params.market_id,
      prices: body.prices,
      overwrite: body.overwrite || false,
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
          code: "UPLOAD_PRICES_ERROR",
          message: error.message,
        },
      },
      { status: 400 },
    )
  }
}

export async function GET(request: NextRequest, { params }: { params: { market_id: string } }) {
  try {
    const searchParams = request.nextUrl.searchParams
    const limit = searchParams.get("limit") ? Number.parseInt(searchParams.get("limit")!) : undefined

    const prices = await MarketService.getMarketPrices(params.market_id, limit)

    return NextResponse.json({
      success: true,
      data: prices,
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
          code: "GET_PRICES_ERROR",
          message: error.message,
        },
      },
      { status: 400 },
    )
  }
}
