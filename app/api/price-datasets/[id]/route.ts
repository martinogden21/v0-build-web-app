import { type NextRequest, NextResponse } from "next/server"
import { PriceDatasetService } from "@/lib/services/price-dataset-service"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const dataset = await PriceDatasetService.getDatasetById(params.id)

    if (!dataset) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "DATASET_NOT_FOUND",
            message: "Price dataset not found",
          },
        },
        { status: 404 },
      )
    }

    return NextResponse.json({
      success: true,
      data: dataset,
      metadata: {
        timestamp: new Date().toISOString(),
        request_id: crypto.randomUUID(),
      },
    })
  } catch (error: any) {
    console.error("[v0] Error fetching dataset:", error)
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "GET_DATASET_ERROR",
          message: error.message,
        },
      },
      { status: 500 },
    )
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const dataset = await PriceDatasetService.updateDataset(params.id, body)

    return NextResponse.json({
      success: true,
      data: dataset,
      metadata: {
        timestamp: new Date().toISOString(),
        request_id: crypto.randomUUID(),
      },
    })
  } catch (error: any) {
    console.error("[v0] Error updating dataset:", error)
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "UPDATE_DATASET_ERROR",
          message: error.message,
        },
      },
      { status: 500 },
    )
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await PriceDatasetService.deleteDataset(params.id)

    return NextResponse.json({
      success: true,
      metadata: {
        timestamp: new Date().toISOString(),
        request_id: crypto.randomUUID(),
      },
    })
  } catch (error: any) {
    console.error("[v0] Error deleting dataset:", error)
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "DELETE_DATASET_ERROR",
          message: error.message,
        },
      },
      { status: 500 },
    )
  }
}
