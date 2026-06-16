import { type NextRequest, NextResponse } from "next/server"
import { ForwardCurveService } from "@/lib/services/forward-curve-service"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params
    const searchParams = request.nextUrl.searchParams
    const limit = searchParams.get("limit") ? Number.parseInt(searchParams.get("limit")!) : undefined

    const points = await ForwardCurveService.getCurvePoints(id, limit)

    return NextResponse.json({
      success: true,
      data: points,
    })
  } catch (error) {
    console.error("[v0] Error fetching curve points:", error)
    return NextResponse.json({ error: "Failed to fetch curve points" }, { status: 500 })
  }
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params
    const body = await request.json()

    const result = await ForwardCurveService.importCurvePoints(id, body.reference_date, body.points)

    return NextResponse.json({
      success: true,
      data: result,
    })
  } catch (error) {
    console.error("[v0] Error importing curve points:", error)
    return NextResponse.json({ error: "Failed to import curve points" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params

    await ForwardCurveService.deleteCurvePoints(id)

    return NextResponse.json({
      success: true,
      message: "Curve points deleted successfully",
    })
  } catch (error) {
    console.error("[v0] Error deleting curve points:", error)
    return NextResponse.json({ error: "Failed to delete curve points" }, { status: 500 })
  }
}
