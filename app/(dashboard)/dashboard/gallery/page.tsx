import { redirect } from "next/navigation";

/** Gallery lives on Events now — keep old URL working. */
export default function GalleryDashboardRedirect() {
  redirect("/dashboard/events");
}
