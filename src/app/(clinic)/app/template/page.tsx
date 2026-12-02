import { redirect } from "next/navigation";

export default function TemplatePage() {
  redirect("/app/clinic?tab=template");
}
