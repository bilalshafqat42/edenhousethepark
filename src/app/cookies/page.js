import LegalPage, { legalMetadata } from "@/components/Legal/LegalPage";

export function generateMetadata() {
  return legalMetadata("cookiePolicy", "/cookies");
}

export default function CookiePolicyPage() {
  return (
    <LegalPage slug="cookiePolicy">
      <p className="legal-actions">
        <button type="button" className="btn btn--fill" data-manage-cookies>Manage cookies</button>
      </p>
    </LegalPage>
  );
}
