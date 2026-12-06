import { PageHeader } from "~/components/layout/page-header";
import { AccountView } from "~/features/account/account-view";
import { ROUTES } from "~/lib/routes";
import { seo } from "~/lib/seo";

export function meta() {
  return seo({
    title: "My account",
    description: "Sign in to see the volunteer drives you've registered for.",
    path: ROUTES.account,
    noindex: true,
  });
}

export default function Account() {
  return (
    <>
      <PageHeader
        title="My account"
        intro="Optional: sign in to fill in your details faster and keep track of your drives."
        crumbs={[
          { name: "Home", path: ROUTES.home },
          { name: "My account", path: ROUTES.account },
        ]}
      />
      <section className="section">
        <div className="container-page">
          <AccountView />
        </div>
      </section>
    </>
  );
}
