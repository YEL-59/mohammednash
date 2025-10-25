import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";

const ShippingAddress = ({
  formData,
  formErrors,
  saveDetails,
  onInputChange,
  onSaveDetailsChange
}) => {
  return (
    <div className="p-3 md:p-[30px] border shadow-md max-h-max md:w-[899px]">
      <div className="bg-white p-6 rounded-lg space-y-[34px]">
        <h2 className="text-heading font-inter text-[22px] font-semibold mb-5">
          Shipping Address
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            label="Full Name"
            id="fullName"
            value={formData.fullName}
            error={formErrors.fullName}
            onChange={(value) => onInputChange("fullName", value)}
            placeholder="Enter your full name"
            required
          />
          <FormField
            label="Last Name"
            id="lastName"
            value={formData.lastName}
            error={formErrors.lastName}
            onChange={(value) => onInputChange("lastName", value)}
            placeholder="Enter your last name"
            required
          />
          <FormField
            label="Email Address"
            id="emailAddress"
            type="email"
            value={formData.email}
            error={formErrors.email}
            onChange={(value) => onInputChange("email", value)}
            placeholder="Enter your email"
            required
          />
          <FormField
            label="Phone Number"
            id="phoneNumber"
            type="tel"
            value={formData.phone}
            error={formErrors.phone}
            onChange={(value) => onInputChange("phone", value)}
            placeholder="e.g. +96551234567 or 51234567"
            required
          />
          <FormField
            label="Address"
            id="address"
            value={formData.address}
            error={formErrors.address}
            onChange={(value) => onInputChange("address", value)}
            placeholder="Enter your address"
            required
          />
          <FormField
            label="Town/City"
            id="townCity"
            value={formData.townCity}
            error={formErrors.townCity}
            onChange={(value) => onInputChange("townCity", value)}
            placeholder="Enter your town/city"
            required
          />
          <FormField
            label="State"
            id="state"
            value={formData.state}
            error={formErrors.state}
            onChange={(value) => onInputChange("state", value)}
            placeholder="Enter your state"
            required
          />
          <FormField
            label="Zip Code"
            id="zipCode"
            value={formData.zipCode}
            error={formErrors.zipCode}
            onChange={(value) => onInputChange("zipCode", value)}
            placeholder="Enter your zip code"
            required
          />
        </div>
        <div className="flex items-center space-x-2 mt-4 mb-[34px]">
          <Checkbox
            id="saveDetails"
            checked={saveDetails}
            onCheckedChange={onSaveDetailsChange}
          />
          <label
            htmlFor="saveDetails"
            className="text-[18px] leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-secondary"
          >
            Save your details for future order purpose
          </label>
        </div>
      </div>
    </div>
  );
};

const FormField = ({ label, id, type = "text", value, error, onChange, placeholder, required }) => (
  <div>
    <label
      htmlFor={id}
      className="block text-sm font-medium text-heading mb-1"
    >
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <Input
      id={id}
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`w-full h-[50px] border rounded-[8px] ${error ? 'border-red-500' : 'border-[#E5E5E5]'}`}
    />
    {error && (
      <p className="text-red-500 text-xs mt-1">{error}</p>
    )}
  </div>
);

export default ShippingAddress;