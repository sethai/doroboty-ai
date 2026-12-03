import { CompanyLogoImage } from "@/features/jobs/company-logo-image";
import { companyInitials, companyLogoUrl } from "@/features/jobs/company-logos";
import type { Company } from "@/features/jobs/types";

/** Company mark in the Panel & Piksel `.avatar.avatar-xl` frame: logo image or pixel initials. */
export function CompanyLogo({ company }: { company: Pick<Company, "name" | "slug" | "logoUrl"> }) {
  const src = companyLogoUrl(company);
  const initials = companyInitials(company.name);
  return (
    <span aria-hidden="true" data-company-logo={company.slug} className="avatar avatar-xl pp-logo">
      {src ? <CompanyLogoImage src={src} dimension={56} initials={initials} /> : initials}
    </span>
  );
}
