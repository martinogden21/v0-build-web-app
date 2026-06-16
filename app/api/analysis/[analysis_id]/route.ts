import { type NextRequest, NextResponse } from "next/server"
import { AnalysisService } from "@/lib/services/analysis-service"

export async function DELETE(request: NextRequest, { params }: { params: { analysis_id: string } }) {
  try {
    await AnalysisService.deleteAnalysis(params.analysis_id)

    return NextResponse.json({
      success: true,
      data: {
        analysis_id: params.analysis_id,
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
          code: "DELETE_ANALYSIS_ERROR",
          message: error.message,
        },
      },
      { status: 400 },
    )
  }
}
