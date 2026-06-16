import { type NextRequest, NextResponse } from "next/server"
import { ForwardCurveService } from "@/lib/services/forward-curve-service"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const marketId = searchParams.get("marketId")

    // If marketId is provided, filter by market; otherwise return all curves
    const curves = marketId 
      ? await ForwardCurveService.getCurvesByMarket(marketId)
      : await ForwardCurveService.getAllCurves()

    return NextResponse.json({
      success: true,
      data: curves,
    })
  } catch (error) {
    console.error("[v0] Error fetching forward curves:", error)
    return NextResponse.json({ error: "Failed to fetch forward curves" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const curve = await ForwardCurveService.createCurve({
      market_id: body.market_id || null,
      name: body.name,
      reference_date: body.reference_date,
      method: body.method,
      tenor_months: body.tenor_months,
      interpolation: body.interpolation,
      status: body.status || "active",
      source_type: body.source_type || "imported",
      generation_method: body.generation_method,
      source_price_dataset_id: body.source_price_dataset_id,
      source_curve_id: body.source_curve_id,
    })

    return NextResponse.json({
      success: true,
      data: curve,
    })
  } catch (error) {
    console.error("[v0] Error creating forward curve:", error)
    return NextResponse.json({ error: "Failed to create forward curve" }, { status: 500 })
  }
}
