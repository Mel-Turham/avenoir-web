import type { Metadata } from "next";
import { GoogleCallback } from "@/features/auth/components/google-callback";

export const metadata: Metadata = { title: "Connexion avec Google" };

export default function GoogleCallbackPage() {
  return <GoogleCallback />;
}
