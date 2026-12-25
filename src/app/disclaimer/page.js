import LegalPage, { legalMetadata } from "@/components/Legal/LegalPage";

export function generateMetadata() {
  return legalMetadata("disclaimer", "/disclaimer");
}

export default function DisclaimerPage() {
  return <LegalPage slug="disclaimer" />;
}
