import { type NextRequest, NextResponse } from "next/server"
import { PriceDatasetService } from "@/lib/services/price-dataset-service"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const market_id = searchParams.get("market_id")

    if (!market_id) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "MISSING_MARKET_ID",
            message: "market_id parameter is required",
          },
        },
        { status: 400 },
      )
    }

    const datasets = await PriceDatasetService.getDatasetsByMarket(market_id)

    return NextResponse.json({
      success: true,
      data: datasets,
      metadata: {
        timestamp: new Date().toISOString(),
        request_id: crypto.randomUUID(),
      },
    })
  } catch (error: any) {
    console.error("[v0] Error fetching datasets:", error)
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "GET_DATASETS_ERROR",
          message: error.message,
        },
      },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const dataset = await PriceDatasetService.createDataset(body)

    return NextResponse.json({
      success: true,
      data: dataset,
      metadata: {
        timestamp: new Date().toISOString(),
        request_id: crypto.randomUUID(),
      },
    })
  } catch (error: any) {
    console.error("[v0] Error creating dataset:", error)
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "CREATE_DATASET_ERROR",
          message: error.message,
        },
      },
      { status: 500 },
    )
  }
}
