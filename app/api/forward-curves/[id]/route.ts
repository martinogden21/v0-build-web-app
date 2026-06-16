import { type NextRequest, NextResponse } from "next/server"
import { ForwardCurveService } from "@/lib/services/forward-curve-service"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params

    const curve = await ForwardCurveService.getCurveById(id)

    if (!curve) {
      return NextResponse.json({ error: "Forward curve not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: curve,
    })
  } catch (error) {
    console.error("[v0] Error fetching forward curve:", error)
    return NextResponse.json({ error: "Failed to fetch forward curve" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params
    const body = await request.json()

    const curve = await ForwardCurveService.updateCurve(id, body)

    return NextResponse.json({
      success: true,
      data: curve,
    })
  } catch (error) {
    console.error("[v0] Error updating forward curve:", error)
    return NextResponse.json({ error: "Failed to update forward curve" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params

    await ForwardCurveService.deleteCurve(id)

    return NextResponse.json({
      success: true,
      message: "Forward curve deleted successfully",
    })
  } catch (error) {
    console.error("[v0] Error deleting forward curve:", error)
    return NextResponse.json({ error: "Failed to delete forward curve" }, { status: 500 })
  }
}
