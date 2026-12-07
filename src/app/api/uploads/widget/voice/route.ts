import { proxyFaheemlyRequest } from "@/lib/faheemly-proxy";

export const dynamic = "force-dynamic";

const VOICE_UPLOAD_PATH = "/api/uploads/widget/voice";

export function POST(request: Request) {
  return proxyFaheemlyRequest(request, VOICE_UPLOAD_PATH);
}

export function OPTIONS(request: Request) {
  return proxyFaheemlyRequest(request, VOICE_UPLOAD_PATH);
}
