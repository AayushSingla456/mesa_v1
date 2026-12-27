// MESA dashboard — Supabase client (browser)
// Env: apps/dashboard/.env.local (NEXT_PUBLIC_SUPABASE_URL / ANON_KEY)
import { createMesaClient } from "mesa-shared";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

let client: ReturnType<typeof createMesaClient> | null = null;

export function mesa() {
  if (!client) {
    client = createMesaClient(url, anonKey);
  }
  return client;
}
