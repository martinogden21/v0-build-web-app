import { type NextRequest, NextResponse } from "next/server"
import { PriceDatasetService } from "@/lib/services/price-dataset-service"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = searchParams.get("limit") ? Number.parseInt(searchParams.get("limit")!) : undefined

    const prices = await PriceDatasetService.getDatasetPrices(params.id, limit)

    return NextResponse.json({
      success: true,
      data: prices,
      metadata: {
        timestamp: new Date().toISOString(),
        request_id: crypto.randomUUID(),
      },
    })
  } catch (error: any) {
    console.error("[v0] Error fetching prices:", error)
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "GET_PRICES_ERROR",
          message: error.message,
        },
      },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const result = await PriceDatasetService.importPrices(params.id, body.prices)

    return NextResponse.json({
      success: true,
      data: result,
      metadata: {
        timestamp: new Date().toISOString(),
        request_id: crypto.randomUUID(),
      },
    })
  } catch (error: any) {
    console.error("[v0] Error importing prices:", error)
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "IMPORT_PRICES_ERROR",
          message: error.message,
        },
      },
      { status: 500 },
    )
  }
}
