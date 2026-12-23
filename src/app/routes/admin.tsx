import { AdminPage } from "~/features/admin/admin-page";
import { seo } from "~/lib/seo";

export function meta() {
  return seo({
    title: "Staff dashboard",
    description: "SAHAS staff dashboard for volunteer drives.",
    path: "/admin",
    noindex: true,
  });
}

export default function Page() {
  return <AdminPage />;
}
