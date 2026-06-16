import { type NextRequest, NextResponse } from "next/server"
import { ModelService } from "@/lib/services/model-service"

export async function GET() {
  try {
    const models = await ModelService.getAllModels()

    return NextResponse.json({
      success: true,
      data: models,
    })
  } catch (error: any) {
    console.error("[v0] Error fetching models:", error)
    return NextResponse.json(
      { error: "Failed to fetch models" },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const model = await ModelService.createModel({
      name: body.name,
      description: body.description,
      status: body.status || "active",
    })

    return NextResponse.json({
      success: true,
      data: model,
    })
  } catch (error: any) {
    console.error("[v0] Error creating model:", error)
    return NextResponse.json(
      { error: "Failed to create model" },
      { status: 500 }
    )
  }
}
