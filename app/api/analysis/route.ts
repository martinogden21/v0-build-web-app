import { type NextRequest, NextResponse } from "next/server"
import { AnalysisService } from "@/lib/services/analysis-service"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const analysis = await AnalysisService.createAnalysis({
      name: body.name,
      model_id: body.model_id,
      start_date: body.start_date,
      end_date: body.end_date,
      num_paths: body.num_paths,
      time_step_days: body.time_step_days,
      random_seed: body.random_seed,
      antithetic: body.antithetic || false,
      created_by: body.created_by,
    })

    return NextResponse.json({
      success: true,
      data: analysis,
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
          code: "CREATE_ANALYSIS_ERROR",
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
    const model_id = searchParams.get("model_id") || undefined
    const status = searchParams.get("status") || undefined
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "20")

    const result = await AnalysisService.getAnalyses({
      model_id,
      status,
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
          code: "GET_ANALYSES_ERROR",
          message: error.message,
        },
      },
      { status: 400 },
    )
  }
}
