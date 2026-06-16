import { type NextRequest, NextResponse } from "next/server"
import { ModelService } from "@/lib/services/model-service"

export async function GET(
  request: NextRequest,
  { params }: { params: { model_id: string } }
) {
  try {
    const model = await ModelService.getModelById(params.model_id)

    if (!model) {
      return NextResponse.json(
        { error: "Model not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: model,
    })
  } catch (error: any) {
    console.error("[v0] Error fetching model:", error)
    return NextResponse.json(
      { error: "Failed to fetch model" },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { model_id: string } }
) {
  try {
    const body = await request.json()

    const model = await ModelService.updateModel(params.model_id, {
      name: body.name,
      description: body.description,
      status: body.status,
    })

    if (!model) {
      return NextResponse.json(
        { error: "Model not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: model,
    })
  } catch (error: any) {
    console.error("[v0] Error updating model:", error)
    return NextResponse.json(
      { error: "Failed to update model" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { model_id: string } }
) {
  try {
    const deleted = await ModelService.deleteModel(params.model_id)

    if (!deleted) {
      return NextResponse.json(
        { error: "Model not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: { model_id: params.model_id },
    })
  } catch (error: any) {
    console.error("[v0] Error deleting model:", error)
    return NextResponse.json(
      { error: "Failed to delete model" },
      { status: 500 }
    )
  }
}
