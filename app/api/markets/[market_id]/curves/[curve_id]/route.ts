import { type NextRequest, NextResponse } from "next/server"
import { MarketService } from "@/lib/services/market-service"

export async function GET(request: NextRequest, { params }: { params: { market_id: string; curve_id: string } }) {
  try {
    const curve = await MarketService.getCurveById(params.curve_id)

    if (!curve) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "CURVE_NOT_FOUND",
            message: "Curve not found",
          },
        },
        { status: 404 },
      )
    }

    return NextResponse.json({
      success: true,
      data: curve,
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
          code: "GET_CURVE_ERROR",
          message: error.message,
        },
      },
      { status: 400 },
    )
  }
}
