import { makeRouteHandler } from "@keystatic/next/route-handler"
import config from "../../../../../keystatic.config"
import { keystaticEnabled } from "@/lib/keystatic"

// Chỉ tạo handler khi đã bật: GitHub mode thiếu biến môi trường thì makeRouteHandler báo lỗi lúc build.
const off = () => new Response(null, { status: 404 })
const handler = keystaticEnabled ? makeRouteHandler({ config }) : { GET: off, POST: off }

export const GET = handler.GET
export const POST = handler.POST
