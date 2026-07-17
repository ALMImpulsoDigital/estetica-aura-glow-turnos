import { corsHeaders } from "./cors.ts";

export function respuestaJson(
    body: unknown,
    status = 200,
): Response {
    return new Response(JSON.stringify(body), {
        status,
        headers: {
            ...corsHeaders,
            "Content-Type": "application/json; charset=utf-8",
        },
    });
}
