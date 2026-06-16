import { type NextRequest, NextResponse } from "next/server"
import { ModelService } from "@/lib/services/model-service"

export async function GET(request: NextRequest, { params }: { params: { model_id: string } }) {
  try {
    const model = await ModelService.getModelById(params.model_id)

    if (!model) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "MODEL_NOT_FOUND",
            message: "Model not found",
          },
        },
        { status: 404 },
      )
    }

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
          code: "GET_MODEL_ERROR",
          message: error.message,
        },
      },
      { status: 400 },
    )
  }
}

export async function PUT(request: NextRequest, { params }: { params: { model_id: string } }) {
  try {
    const body = await request.json()

    const model = await ModelService.updateModel({
      model_id: params.model_id,
      parameters: body.parameters,
      calibration: body.calibration,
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
          code: "UPDATE_MODEL_ERROR",
          message: error.message,
        },
      },
      { status: 400 },
    )
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { model_id: string } }) {
  try {
    await ModelService.deleteModel(params.model_id)

    return NextResponse.json({
      success: true,
      data: {
        model_id: params.model_id,
        deleted_at: new Date().toISOString(),
      },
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
          code: "DELETE_MODEL_ERROR",
          message: error.message,
        },
      },
      { status: 400 },
    )
  }
}
