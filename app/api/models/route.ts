import { type NextRequest, NextResponse } from "next/server"
import { ModelService } from "@/lib/services/model-service"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const model = await ModelService.createModel({
      name: body.name,
      model_type: body.model_type || "single_factor",
      framework: body.framework,
      market_id: body.market_id,
      parameters: body.parameters,
      calibration: body.calibration,
      created_by: body.created_by,
    })

    return NextResponse.json({
      success: true,
      data: model,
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
          code: "CREATE_MODEL_ERROR",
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
    const market_id = searchParams.get("market_id") || undefined
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "20")

    const result = await ModelService.getModels({
      market_id,
      page,
      limit,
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
          code: "GET_MODELS_ERROR",
          message: error.message,
        },
      },
      { status: 400 },
    )
  }
}
