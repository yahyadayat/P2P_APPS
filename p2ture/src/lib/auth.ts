import { NextRequest } from "next/server";
import { verifyAccessToken, JWTPayload } from "./jwt";

export function getAuthFromRequest(req: NextRequest): JWTPayload | null {
  try {
    const authHeader = req.headers.get("authorization");
    const cookieToken = req.cookies.get("access_token")?.value;

    let token = cookieToken;
    if (authHeader?.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1];
    }

    if (!token) return null;
    return verifyAccessToken(token);
  } catch {
    return null;
  }
}

export function requireAuth(
  handler: (req: NextRequest, auth: JWTPayload) => Promise<Response>
) {
  return async (req: NextRequest): Promise<Response> => {
    const auth = getAuthFromRequest(req);
    if (!auth) {
      return Response.json(
        { success: false, message: "Tidak terautentikasi. Silakan login." },
        { status: 401 }
      );
    }
    return handler(req, auth);
  };
}

export function successResponse(data: unknown, status = 200): Response {
  return Response.json({ success: true, data }, { status });
}

export function errorResponse(message: string, status = 400): Response {
  return Response.json({ success: false, message }, { status });
}
