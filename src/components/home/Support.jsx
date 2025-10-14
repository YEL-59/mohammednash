

import { useTranslation } from "react-i18next";

const Support = () => {
  const { t } = useTranslation();
  return (
    <div className="bg-heading py-20 mb-20">
      <div className="container mx-auto">
        <div className="flex flex-col md:flex-row justify-center items-center gap-14 md:gap-[116px]">
          <div className="flex flex-col items-center gap-[14px] md:w-[387px] text-center">
            <img
              src="/fastdelivery.svg"
              alt="delivery"
              className="w-[100px] h-[100px]"
            />

            <h3 className="text-white text-[26px] font-inter uppercase font-bold bg-primary px-[14px] py-2">
              {t("home.supportFreeShippingTitle")}
            </h3>
            <p className="text-white text-[18px] font-inter">
              {t("home.supportFreeShippingDesc")}
            </p>
          </div>
          <div className="flex flex-col items-center gap-[14px] md:w-[387px] text-center">
            <img src="/support.svg" alt="support" className="w-[100px] h-[100px]" />
            <h3 className="text-white text-[26px] font-inter uppercase font-bold bg-primary px-[14px] py-2">
              {t("home.support247Title")}
            </h3>
            <p className="text-white text-[18px] font-inter tracking-[0.18px]">
              {t("home.support247Desc")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Support;
