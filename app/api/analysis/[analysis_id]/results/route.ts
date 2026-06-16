import { type NextRequest, NextResponse } from "next/server"
import { AnalysisService } from "@/lib/services/analysis-service"

export async function GET(request: NextRequest, { params }: { params: { analysis_id: string } }) {
  try {
    const results = await AnalysisService.getAnalysisResults(params.analysis_id)

    if (!results) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "RESULTS_NOT_FOUND",
            message: "Analysis results not found",
          },
        },
        { status: 404 },
      )
    }

    return NextResponse.json({
      success: true,
      data: results,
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
          code: "GET_RESULTS_ERROR",
          message: error.message,
        },
      },
      { status: 400 },
    )
  }
}
