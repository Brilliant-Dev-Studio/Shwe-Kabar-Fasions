export function previewAllowed(request: Request) {
  return request.headers.get("x-gw-admin-preview") === "1";
}

export function previewUnauthorized() {
  return Response.json({ error: "Preview login required." }, { status: 401 });
}
