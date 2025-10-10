import NewsLetter from "@/components/home/NewsLetter";
import ProfileTab from "@/components/profile/ProfileTab";
import ProtectedRoute from "@/components/reusable/ProtectedRoute";
import SectionBanner from "@/components/reusable/SectionBanner";

const ProfileInfo = () => {
    return (
        <ProtectedRoute>
            <div>
                <SectionBanner title="Profile onfo" />
                <ProfileTab />
                <NewsLetter />
            </div>
        </ProtectedRoute>
    )
}

export default ProfileInfo;