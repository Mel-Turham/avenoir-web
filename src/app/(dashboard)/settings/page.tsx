import { redirect } from "next/navigation";
import {
  DEFAULT_SETTINGS_SECTION,
  settingsRoute,
} from "@/core/config/app-routes";

export default function Page() {
  redirect(settingsRoute(DEFAULT_SETTINGS_SECTION));
}
