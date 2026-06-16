import { type NextRequest, NextResponse } from "next/server"
import { MarketService } from "@/lib/services/market-service"

export async function POST(request: NextRequest, { params }: { params: { market_id: string } }) {
  try {
    const body = await request.json()

    const result = await MarketService.buildCurve({
      market_id: params.market_id,
      method: body.method,
      tenor_months: body.tenor_months,
      reference_date: body.reference_date,
      interpolation: body.interpolation,
      created_by: body.created_by,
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
          code: "BUILD_CURVE_ERROR",
          message: error.message,
        },
      },
      { status: 400 },
    )
  }
}

export async function GET(request: NextRequest, { params }: { params: { market_id: string } }) {
  try {
    const curves = await MarketService.getMarketCurves(params.market_id)

    return NextResponse.json({
      success: true,
      data: { curves },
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
          code: "GET_CURVES_ERROR",
          message: error.message,
        },
      },
      { status: 400 },
    )
  }
}
