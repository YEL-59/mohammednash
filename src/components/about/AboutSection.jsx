

import { useTranslation } from "react-i18next";

export default function AboutSection() {
  const { t } = useTranslation();
  return (
    <div className="mt-[103px]">
      <div className="container pt-[103px]">
        {/* Welcome Section */}
        <div>
          <span className="inline-block font-prata bg-primary text-white px-3 py-1 text-[16px] font-medium rounded-sm">
            {t("about.welcomeTitle")}
          </span>
          <p className="text-heading text-sm leading-relaxed mt-[14px] mb-[23px] font-inter ">
            {t("about.welcomeDesc")}
          </p>
        </div>

        {/* Our Story Section */}
        <div>
          <span className="inline-block font-prata bg-primary text-white px-3 py-1 text-[16px] font-medium rounded-sm">
            {t("about.storyTitle")}
          </span>
          <p className="text-heading text-sm leading-relaxed mt-[14px] mb-[23px] font-inter ">
            {t("about.storyDesc")}
          </p>
        </div>

        {/* Our Philosophy Section */}
        <div>
          <span className="inline-block font-prata bg-primary text-white px-3 py-1 text-[16px] font-medium rounded-sm">
            {t("about.philosophyTitle")}
          </span>
          <p className="text-heading text-sm leading-relaxed mt-[14px] mb-[23px] font-inter ">
            {t("about.philosophyDesc")}
          </p>
        </div>

        {/* Our Products Section */}
        <div>
          <span className="inline-block font-prata bg-primary text-white px-3 py-1 text-[16px] font-medium rounded-sm">
            {t("about.productsTitle")}
          </span>
          <p className="text-heading text-sm leading-relaxed mt-[14px] mb-[23px] font-inter ">
            {t("about.productsDesc")}
          </p>
        </div>

        {/* Join Our Community Section */}
        <div>
          <span className="inline-block font-prata bg-primary text-white px-3 py-1 text-[16px] font-medium rounded-sm">
            {t("about.communityTitle")}
          </span>
          <p className="text-heading text-sm leading-relaxed mt-[14px] mb-[23px] font-inter ">
            {t("about.communityDesc")}
          </p>
        </div>

        {/* Get in Touch Section */}
        <div>
          <span className="inline-block font-prata bg-primary text-white px-3 py-1 text-[16px] font-medium rounded-sm">
            {t("about.contactTitle")}
          </span>
          <p className="text-heading text-sm leading-relaxed mt-[14px] mb-[23px] font-inter ">
            {t("about.contactDesc")}
          </p>
        </div>
      </div>
    </div>
  );
}
