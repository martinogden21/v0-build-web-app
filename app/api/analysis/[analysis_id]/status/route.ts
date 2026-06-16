import { type NextRequest, NextResponse } from "next/server"
import { AnalysisService } from "@/lib/services/analysis-service"

export async function GET(request: NextRequest, { params }: { params: { analysis_id: string } }) {
  try {
    const status = await AnalysisService.getAnalysisStatus(params.analysis_id)

    if (!status) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "ANALYSIS_NOT_FOUND",
            message: "Analysis not found",
          },
        },
        { status: 404 },
      )
    }

    return NextResponse.json({
      success: true,
      data: status,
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
          code: "GET_STATUS_ERROR",
          message: error.message,
        },
      },
      { status: 400 },
    )
  }
}
