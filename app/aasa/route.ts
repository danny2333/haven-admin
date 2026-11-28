// apple-app-site-association for Universal Links (served at
// /.well-known/apple-app-site-association via a rewrite in next.config.js).
// Lets havenforwomen.net/join/*, /u/* and /p/* open the Haven app directly
// on 3.2.0+. The Apple Team ID lives in app_settings.apple_team_id.
import { NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

export const dynamic = "force-dynamic"

const BUNDLE_ID = "com.dansuyi.haven"

export async function GET() {
  const { data } = await supabase.from("app_settings").select("value").eq("key", "apple_team_id").maybeSingle()
  const teamId = (data?.value || process.env.APPLE_TEAM_ID || "").trim()
  const appID = `${teamId}.${BUNDLE_ID}`
  const body = {
    applinks: {
      apps: [],
      details: [
        {
          appIDs: [appID],
          appID,
          components: [{ "/": "/join/*" }, { "/": "/u/*" }, { "/": "/p/*" }],
          paths: ["/join/*", "/u/*", "/p/*"],
        },
      ],
    },
  }
  return NextResponse.json(body, {
    headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=3600" },
  })
}
