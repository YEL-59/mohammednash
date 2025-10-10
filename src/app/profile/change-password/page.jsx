"  ";
import SectionBanner from "@/components/reusable/SectionBanner";
import ChangePassword from "@/components/profile/ChangePassword";
import NewsLetter from "@/components/home/NewsLetter";

const ChangePasswordPage = () => {
  return (
    <div>
      <SectionBanner title="Change Password" />
      <ChangePassword />
      <NewsLetter />
    </div>
  );
};

export default ChangePasswordPage;
