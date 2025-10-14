

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useState, useRef, useEffect } from "react";
import { Camera, Upload, X } from "lucide-react";
import { useTranslation } from "react-i18next";

const PersonalInfo = ({ initialData }) => {
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [userProfile, setUserProfile] = useState(null);
  const photoInputRef = useRef(null);

  // Fetch user profile data with caching
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const cacheKey = 'user_profile_cache';
        const cacheExpiryKey = 'user_profile_cache_expiry';
        const CACHE_DURATION = 60 * 60 * 1000;
        const cachedData = localStorage.getItem(cacheKey);
        const cacheExpiry = localStorage.getItem(cacheExpiryKey);
        const now = Date.now();

        if (cachedData && cacheExpiry && now < parseInt(cacheExpiry)) {
          // Use cached data
          const parsedData = JSON.parse(cachedData);
          setUserProfile(parsedData);
          setPhotoPreview(parsedData.profile_photo || null);
          setIsLoading(false);
          return;
        }

        // Fetch fresh data from API
        const token = JSON.parse(localStorage.getItem('auth_user'));
        const response = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/user-profile`,
          {
            method: "GET",
            headers: {
              "Authorization": `Bearer ${token?.token}`,
              "Content-Type": "application/json",
            },
          }
        );

        const result = await response.json();

        if (response.ok && result.status) {
          // Cache the data
          localStorage.setItem(cacheKey, JSON.stringify(result.data));
          localStorage.setItem(cacheExpiryKey, (now + CACHE_DURATION).toString());

          setUserProfile(result.data);
          setPhotoPreview(result.data.profile_photo || null);
        } else {
          // If API fails, use initialData or empty values
          setUserProfile(initialData || {});
          setPhotoPreview(initialData?.profile_photo || null);
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);
        // Use initialData as fallback
        setUserProfile(initialData || {});
        setPhotoPreview(initialData?.profile_photo || null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserProfile();
  }, [initialData]);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
  } = useForm({
    defaultValues: {
      first_name: "",
      last_name: "",
      email: "",
      phone: "",
      address: "",
      town: "",
    },
  });

  // Update form when userProfile is loaded
  useEffect(() => {
    if (userProfile) {
      reset({
        first_name: userProfile.first_name || "",
        last_name: userProfile.last_name || "",
        email: userProfile.email || "",
        phone: userProfile.phone || "",
        address: userProfile.address || "",
        town: userProfile.town || "",
      });
    }
  }, [userProfile, reset]);

  const handlePhotoSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error(t("profile.invalidImageFile"));
        return;
      }

      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        toast.error(t("profile.imageSizeTooLarge"));
        return;
      }

      setSelectedPhoto(file);
      const reader = new FileReader();
      reader.onload = (e) => setPhotoPreview(e.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handlePhotoRemove = () => {
    setSelectedPhoto(null);
    setPhotoPreview(userProfile?.profile_photo || null);
    if (photoInputRef.current) {
      photoInputRef.current.value = "";
    }
  };

  const onSubmit = async (data) => {
    if (!isDirty && !selectedPhoto) {
      toast.info(t("profile.noChangesDetected"));
      return;
    }

    setIsSubmitting(true);
    try {
      const token = JSON.parse(localStorage.getItem('auth_user'));

      // If photo is selected, use FormData, otherwise use JSON
      let response;
      if (selectedPhoto) {
        const formData = new FormData();
        formData.append("first_name", data.first_name);
        formData.append("last_name", data.last_name);
        formData.append("email", data.email);
        formData.append("phone", data.phone);
        formData.append("address", data.address);
        formData.append("town", data.town);
        formData.append("profile_photo", selectedPhoto);

        response = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/update-user`,
          {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${token?.token}`,
            },
            body: formData,
          }
        );
      } else {
        response = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/update-user`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${token?.token}`,
            },
            body: JSON.stringify({
              first_name: data.first_name,
              last_name: data.last_name,
              email: data.email,
              phone: data.phone,
              address: data.address,
              town: data.town,
            }),
          }
        );
      }

      const result = await response.json();

      if (response.ok) {
        toast.success(t("profile.profileUpdated"));
        setSelectedPhoto(null);

        // Clear cache to force fresh data on next load
        localStorage.removeItem('user_profile_cache');
        localStorage.removeItem('user_profile_cache_expiry');

        // Dispatch profile update event for navbar to update
        window.dispatchEvent(new CustomEvent('profileUpdated', {
          detail: {
            updatedData: {
              first_name: data.first_name,
              last_name: data.last_name,
              email: data.email,
              phone: data.phone,
              address: data.address,
              town: data.town,
              profile_photo: selectedPhoto ? photoPreview : userProfile?.profile_photo
            }
          }
        }));
      } else {
        throw new Error(result.message || t("profile.failedToUpdateProfile"));
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      const token = JSON.parse(localStorage.getItem('auth_user'));
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/delete-account`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token?.token}`,
          },
        }
      );

      if (response.ok) {
        toast.success(t("profile.accountDeleted"));
        // Optionally redirect or clear user session
      } else {
        const result = await response.json();
        throw new Error(result.message || t("profile.failedToDeleteAccount"));
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsDeleting(false);
    }

  };

  if (isLoading) {
    return (
      <div className="bg-[#FAF6ED] px-[30px] py-7 font-inter flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-heading text-lg">{t("profile.loadingProfile")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF6ED] px-[30px] py-7 font-inter">
      {/* Profile Photo Section */}
      <div className="mb-8">
        <h3 className="text-[22px] text-heading font-medium mb-4">{t("profile.profilePhoto")}</h3>
        <div className="flex flex-col sm:flex-row items-center gap-6">
          {/* Photo Display */}
          <div className="relative">
            <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-lg">
              {photoPreview ? (
                <img
                  src={photoPreview}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                  <Camera className="w-8 h-8 text-gray-400" />
                </div>
              )}
            </div>
            {selectedPhoto && (
              <button
                onClick={handlePhotoRemove}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Photo Upload Controls */}
          <div className="flex-1 max-w-xs">
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoSelect}
              className="hidden"
              id="profile-photo-input"
            />
            <label
              htmlFor="profile-photo-input"
              className="flex items-center justify-center gap-2 w-full h-10 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors mb-2"
            >
              <Upload className="w-4 h-4 text-gray-500" />
              <span className="text-gray-600 text-sm">
                {selectedPhoto ? selectedPhoto.name : t("profile.choosePhoto")}
              </span>
            </label>
            <p className="text-xs text-gray-500 mb-3">
              {t("profile.maxFileSize")}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-[47.54px]">
          {/* First Name */}
          <div>
            <label htmlFor="first_name" className="text-[22px] text-heading font-medium">
              {t("profile.firstName")}
            </label>
            <Input
              id="first_name"
              {...register("first_name", {
                required: t("profile.firstNameRequired"),
                minLength: { value: 2, message: t("profile.firstNameMinLength") },
                pattern: { value: /^[a-zA-Z\s]+$/, message: t("profile.firstNamePattern") }
              })}
              className="w-full !text-[24.008px] mt-3 bg-white h-[75px] placeholder:text-[24.008px]"
              placeholder={t("profile.enterFirstName")}
            />
            {errors.first_name && (
              <p className="text-red-500 text-sm mt-1">{errors.first_name.message}</p>
            )}
          </div>

          {/* Last Name */}
          <div>
            <label htmlFor="last_name" className="text-[22px] text-heading font-medium">
              {t("profile.lastName")}
            </label>
            <Input
              id="last_name"
              {...register("last_name", {
                required: t("profile.lastNameRequired"),
                minLength: { value: 2, message: t("profile.lastNameMinLength") },
                pattern: { value: /^[a-zA-Z\s]+$/, message: t("profile.lastNamePattern") }
              })}
              className="w-full !text-[24.008px] mt-3 bg-white h-[75px] placeholder:text-[24.008px]"
              placeholder={t("profile.enterLastName")}
            />
            {errors.last_name && (
              <p className="text-red-500 text-sm mt-1">{errors.last_name.message}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label htmlFor="email" className="text-[22px] text-heading font-medium">
              {t("profile.emailAddress")}
            </label>
            <Input
              id="email"
              type="email"
              {...register("email", {
                required: t("profile.emailRequired"),
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: t("profile.invalidEmail"),
                },
              })}
              className="w-full !text-[24.008px] mt-3 bg-white h-[75px] placeholder:text-[24.008px]"
              placeholder={t("profile.enterEmail")}
            />
            {errors.email && (
              <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
            )}
          </div>

          {/* Phone */}
          <div>
            <label htmlFor="phone" className="text-[22px] text-heading font-medium">
              {t("profile.phoneNumber")}
            </label>
            <Input
              id="phone"
              type="tel"
              {...register("phone", {
                required: t("profile.phoneRequired"),
                pattern: {
                  value: /^(\+965)?[569]\d{7}$/,
                  message: t("profile.invalidPhone"),
                },
              })}
              className="w-full !text-[24.008px] mt-3 bg-white h-[75px] placeholder:text-[24.008px]"
              placeholder={t("profile.phonePlaceholder")}
            />
            {errors.phone && (
              <p className="text-red-500 text-sm mt-1">{errors.phone.message}</p>
            )}
          </div>

          {/* Address */}
          <div>
            <label htmlFor="address" className="text-[22px] text-heading font-medium">
              {t("profile.address")}
            </label>
            <Input
              id="address"
              {...register("address", {
                required: t("profile.addressRequired"),
                minLength: { value: 5, message: t("profile.addressMinLength") }
              })}
              className="w-full !text-[24.008px] mt-3 bg-white h-[75px] placeholder:text-[24.008px]"
              placeholder={t("profile.enterAddress")}
            />
            {errors.address && (
              <p className="text-red-500 text-sm mt-1">{errors.address.message}</p>
            )}
          </div>

          {/* Town/City */}
          <div>
            <label htmlFor="town" className="text-[22px] text-heading font-medium">
              {t("profile.townCity")}
            </label>
            <Input
              id="town"
              {...register("town", {
                required: t("profile.townRequired"),
                minLength: { value: 3, message: t("profile.townMinLength") }
              })}
              className="w-full !text-[24.008px] mt-3 bg-white h-[75px] placeholder:text-[24.008px]"
              placeholder={t("profile.enterTownCity")}
            />
            {errors.town && (
              <p className="text-red-500 text-sm mt-1">{errors.town.message}</p>
            )}
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mt-8">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 bg-black hover:bg-gray-800 text-white py-3 text-[22px] font-medium h-[75px]"
          >
            {isSubmitting ? t("profile.updating") : t("profile.updateAccount")}
          </Button>
          <Button
            type="button"
            onClick={() => setShowDeleteModal(true)}
            variant="outline"
            className="flex-1 border-2 border-heading bg-white hover:bg-gray-50 text-heading py-3 text-[22px] font-medium h-[75px]"
          >
            {isDeleting ? t("profile.deleting") : t("profile.deleteAccount")}
          </Button>
        </div>
      </form>

      {/* Delete Account Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 bg-opacity-50">
          <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full mx-4">
            <h2 className="text-xl font-semibold text-heading mb-4">{t("profile.deleteAccountTitle")}</h2>
            <p className="text-gray-700 mb-6">{t("profile.deleteAccountConfirm")}</p>
            <div className="flex gap-4">
              <Button
                onClick={() => setShowDeleteModal(false)}
                variant="outline"
                className="flex-1"
                disabled={isDeleting}
              >
                {t("profile.cancelDelete")}
              </Button>
              <Button
                onClick={async () => {
                  await handleDeleteAccount();
                  setShowDeleteModal(false);
                }}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                disabled={isDeleting}
              >
                {isDeleting ? t("profile.deleting") : t("profile.confirmDelete")}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PersonalInfo;