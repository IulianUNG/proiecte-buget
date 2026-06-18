import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

function getClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) {
    throw new Error("Lipsesc variabilele de mediu Supabase (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_KEY).");
  }
  return createClient(url, key);
}

export async function GET() {
  try {
    const supabase = getClient();
    const { data, error } = await supabase
      .from("proiecte_app")
      .select("date")
      .eq("id", "singleton")
      .single();

    if (error) throw error;
    return NextResponse.json({ proiecte: data?.date ?? [] });
  } catch (e) {
    return NextResponse.json({ error: String(e.message || e) }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const proiecte = body?.proiecte;
    if (!Array.isArray(proiecte)) {
      return NextResponse.json({ error: "Format invalid: 'proiecte' trebuie să fie listă." }, { status: 400 });
    }

    const supabase = getClient();
    const { error } = await supabase
      .from("proiecte_app")
      .upsert({ id: "singleton", date: proiecte, updated_at: new Date().toISOString() });

    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: String(e.message || e) }, { status: 500 });
  }
}
