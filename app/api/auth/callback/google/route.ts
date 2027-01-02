import { finishGoogleLogin } from "@/lib/google-oauth";

export async function GET(request: Request) {
  return finishGoogleLogin(request);
}
