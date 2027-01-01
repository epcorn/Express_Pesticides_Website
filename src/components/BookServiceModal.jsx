"use client";

import { useEffect, useState } from "react";
import { ReceiptIndianRupee, X } from "lucide-react";
import Link from "next/link";
import { servicesData } from "../app/services/lib/ServiceData";
import { holidays, mockPincodes } from "@/data/bookservicemodelData";
import { toast } from "@/lib/toast";
import { getCoupons } from "@/app/actions/coupon";
import useCouponStore from "@/store/couponStore";
import { Input, Select } from "@/components/booking/FormField";

const TIME_SLOTS = [
  "9–11 AM",
  "11–12 AM",
  "12–1 PM",
  "1–3 PM",
  "3–5 PM",
  "5–7 PM",
];
const DAYS = [
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const INITIAL_FORM = {
  category: "",
  subcategory: "",
  bhkType: "",
  serviceType: "single",
  name: "",
  email: "",
  phone: "",
  dateOfService: "",
  firstServiceDate: "",
  preferredTime: "",
  preferredDay: "",
  area: "",
  serviceAddress1: "",
  serviceAddress2: "",
  serviceAddress3: "",
  serviceLocation: "",
  servicePincode: "",
  serviceCity: "",
  billName: "",
  billPhone: "",
  billEmail: "",
  billingAddress1: "",
  billingAddress2: "",
  billingAddress3: "",
  billingLocation: "",
  billingPincode: "",
  billingCity: "",
  selectedCoupon: "",
};

let pincodeDataPromise;
const loadPincodeData = () => {
  pincodeDataPromise ||= import("@/data/pincodes.json").then(
    ({ default: data }) => data,
  );
  return pincodeDataPromise;
};

export default function BookServiceModal({ isOpen, onClose }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [acceptCondition, setAcceptCondition] = useState(false);
  const [pincode, setPincode] = useState("");
  const [isPincodeValid, setIsPincodeValid] = useState(false);
  const [pincodeStatus, setPincodeStatus] = useState("idle");
  const [calculatedCost, setCalculatedCost] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [coupons, setCoupons] = useState([]);
  const [selectedCoupon, setSelectedCoupon] = useState(null);
  const { isCouponForUser } = useCouponStore();

  const activeCoupon = coupons.find((coupon) => coupon._id === selectedCoupon);
  const discountAmount = activeCoupon
    ? activeCoupon.discountType === "percentage"
      ? (calculatedCost * activeCoupon.discountValue) / 100
      : Math.min(activeCoupon.discountValue, calculatedCost)
    : 0;
  const discountedCost = Math.max(0, calculatedCost - discountAmount);
  const gstAmount = discountedCost * 0.18;
  const finalTotalCost = discountedCost + gstAmount;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));

    if (name === "servicePincode" && value.length === 6 && value !== pincode) {
      alert(
        `You enquired for ${pincode} and your service pincode is ${value}; are you sure you want to continue with ${value}?`,
      );
    }

    if (name !== "dateOfService" && name !== "firstServiceDate") return;
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowText = tomorrow.toISOString().split("T")[0];

    if (holidays.includes(value.slice(5))) {
      toast.warning("Oops! It's a holiday. Choose another date.");
      setFormData((previous) => ({ ...previous, [name]: "" }));
    } else if (value === tomorrowText && now.getHours() >= 14) {
      toast.warning("After 2 PM, next day appointments are unavailable.");
      setFormData((previous) => ({ ...previous, [name]: "" }));
    } else if (value && new Date(`${value}T00:00:00`).getDay() === 1) {
      toast.warning("Monday is off. Please select another day.");
      setFormData((previous) => ({ ...previous, [name]: "" }));
    }
  };

  const handleCouponChange = (event) => {
    const couponId = event.target.value;
    if (!couponId) return setSelectedCoupon(null);
    const coupon = coupons.find((item) => item._id === couponId);
    if (!coupon) return;
    if (calculatedCost < (coupon.minPurchaseAmount || 0)) {
      toast.warning(
        `Minimum purchase of ₹${coupon.minPurchaseAmount} required for this coupon.`,
      );
      return setSelectedCoupon(null);
    }
    const check = isCouponForUser(coupon, formData.email || formData.phone);
    if (!check.allowed) {
      toast.warning(check.message);
      return setSelectedCoupon(null);
    }
    setSelectedCoupon(couponId);
  };

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    getCoupons()
      .then((response) =>
        setCoupons(
          response?.success
            ? response.coupons.filter((coupon) => coupon.isActive)
            : [],
        ),
      )
      .catch((error) => {
        console.error("Failed to fetch coupons:", error);
        setCoupons([]);
      });
  }, []);

  useEffect(() => {
    const code = formData.servicePincode;
    if (code.length !== 6) return;
    let cancelled = false;
    loadPincodeData()
      .then((pincodeData) => {
        if (cancelled) return;
        const matches = pincodeData.filter((item) => item.pincode === code);
        const info = matches.find(
          (item) => item.delivery_status === "Delivery",
        );
        if (!info) {
          alert("Area is not serviceable");
          setFormData((previous) => ({
            ...previous,
            servicePincode: "",
            serviceLocation: "",
            serviceCity: "",
          }));
          return;
        }
        setFormData((previous) => ({
          ...previous,
          serviceLocation: info.office_name.replace(
            /\s+(S\.O|B\.O|H\.O)$/i,
            "",
          ),
          serviceCity: info.circle,
        }));
      })
      .catch((error) => console.error("Failed to load pincode data:", error));
    return () => {
      cancelled = true;
    };
  }, [formData.servicePincode]);

  useEffect(() => {
    const { category, subcategory, bhkType, serviceType, area } = formData;
    if (!category || !serviceType) return setCalculatedCost(0);
    const categoryData = servicesData[category];
    if (!categoryData) return setCalculatedCost(0);
    if (categoryData.perSqFt)
      return setCalculatedCost((parseFloat(area) || 0) * categoryData.rate);
    const pricing = subcategory
      ? categoryData[subcategory]?.[bhkType]
      : categoryData[bhkType];
    setCalculatedCost(pricing?.[serviceType] || 0);
  }, [formData]);

  useEffect(() => {
    if (!sameAsShipping) return;
    setFormData((previous) => ({
      ...previous,
      billName: previous.name,
      billPhone: previous.phone,
      billEmail: previous.email,
      billingAddress1: previous.serviceAddress1,
      billingAddress2: previous.serviceAddress2,
      billingAddress3: previous.serviceAddress3,
      billingLocation: previous.serviceLocation,
      billingPincode: previous.servicePincode,
      billingCity: previous.serviceCity,
    }));
  }, [
    sameAsShipping,
    formData.name,
    formData.phone,
    formData.email,
    formData.serviceAddress1,
    formData.serviceAddress2,
    formData.serviceAddress3,
    formData.serviceLocation,
    formData.servicePincode,
    formData.serviceCity,
  ]);

  useEffect(() => {
    if (
      activeCoupon &&
      calculatedCost < (activeCoupon.minPurchaseAmount || 0)
    ) {
      setSelectedCoupon(null);
      toast.warning(
        "Coupon removed: order no longer meets the minimum amount.",
      );
    }
  }, [calculatedCost, activeCoupon]);

  const handlePincodeCheck = () => {
    setPincodeStatus("loading");
    setTimeout(() => {
      if (mockPincodes.includes(pincode)) {
        setIsPincodeValid(true);
        setPincodeStatus("idle");
      } else {
        setIsPincodeValid(false);
        setPincodeStatus("invalid");
      }
    }, 800);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!(calculatedCost > 0))
      return setSubmitMessage("Please select valid service options.");
    setIsSubmitting(true);
    setSubmitMessage("");
    try {
      const orderRes = await fetch("/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          formData: { ...formData, sameAsShipping },
          couponCode: activeCoupon?.couponCode,
          userIdentifier: formData.email.trim().toLowerCase(),
        }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok)
        throw new Error(orderData.error || "Failed to create order");

      const rzp = new window.Razorpay({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID_TEST,
        amount: orderData.amount,
        currency: "INR",
        name: "Express Pesticides",
        image:
          "https://res.cloudinary.com/epcorn/image/upload/v1762003702/Express_Pesticides_Website/HOMEPAGE_IMAGES/Express_pestcide_logo_transparent_ra6ld9.png",
        description: `Payment for ${formData.category}`,
        order_id: orderData.id,
        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.phone,
        },
        theme: { color: "#3B82F6" },
        handler: async (response) => {
          setSubmitMessage("Verifying payment...");
          try {
            const verifyRes = await fetch("/api/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...response,
                formData: { ...formData, sameAsShipping },
              }),
            });
            const result = await verifyRes.json().catch(() => ({}));
            if (verifyRes.ok) {
              toast.success("Payment successful! Your service is booked.");
              setSubmitMessage("Success! Service booked.");
              setTimeout(() => {
                onClose();
                setSubmitMessage("");
              }, 2500);
            } else {
              setSubmitMessage(
                `Payment validation failed: ${result.message || "Unknown error"}`,
              );
            }
          } catch (error) {
            setSubmitMessage(`Payment validation failed: ${error.message}`);
          } finally {
            setIsSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            setSubmitMessage("Payment cancelled");
            setIsSubmitting(false);
          },
        },
      });
      rzp.open();
    } catch (error) {
      setSubmitMessage(`Error: ${error.message}`);
      setIsSubmitting(false);
    }
  };

  const categories = Object.keys(servicesData);
  const categoryData = formData.category
    ? servicesData[formData.category]
    : null;
  const bhkOptions =
    categoryData && !categoryData.perSqFt
      ? Object.keys(
        formData.subcategory
          ? categoryData[formData.subcategory] || {}
          : categoryData,
      ).filter((key) => key.includes("BHK") || key.includes("RK"))
      : [];
  const minDate = new Date(Date.now() + 86400000).toISOString().split("T")[0];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div
        data-lenis-prevent
        className=" max-h-[90vh] w-full max-w-2xl touch-pan-y overflow-y-auto overscroll-contain rounded-xl bg-white shadow-2xl"
        style={{ WebkitOverflowScrolling: "touch" }}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white p-4">
          <h2 className="text-xl font-bold">Book Your Service</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border p-1 text-red-600 hover:bg-red-100">
            <X size={22} />
          </button>
        </div>
        <div className="p-6">
          {!isPincodeValid ? (
            <div className="space-y-3 ">
              <Input
                label="Enter Pincode"
                type="number"
                value={pincode}
                onChange={(event) => setPincode(event.target.value)}
                placeholder="Enter 6-digit pincode"
              />
              <button
                type="button"
                onClick={handlePincodeCheck}
                disabled={pincodeStatus === "loading"}
                className="w-full rounded bg-blue-600 py-2 font-medium text-white">
                {pincodeStatus === "loading"
                  ? "Checking..."
                  : "Check Availability"}
              </button>
              {pincodeStatus === "invalid" && (
                <p className="text-center text-sm text-red-600">
                  Sorry, we do not service this pincode yet.
                </p>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              <div className="flex items-center justify-between rounded border border-green-300 bg-green-50 p-2.5">
                <span>
                  Pincode: <strong>{pincode}</strong> (Serviceable)
                </span>
                <button
                  type="button"
                  onClick={() => setIsPincodeValid(false)}
                  className="text-xs text-blue-600 underline">
                  Change
                </button>
              </div>

              <Select
                label="Service Category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required>
                <option value="">-- Select Category --</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </Select>

              {categoryData?.perSqFt ? (
                <Input
                  label="Area (sq.ft)"
                  type="number"
                  name="area"
                  value={formData.area}
                  onChange={handleChange}
                  placeholder="Enter total area"
                  required
                />
              ) : (
                bhkOptions.length > 0 && (
                  <Select
                    label="Property Type"
                    name="bhkType"
                    value={formData.bhkType}
                    onChange={handleChange}
                    required>
                    <option value="">-- Select --</option>
                    {bhkOptions.map((bhk) => (
                      <option key={bhk} value={bhk}>
                        {bhk}
                      </option>
                    ))}
                  </Select>
                )
              )}

              <Select
                label="Service Type"
                name="serviceType"
                value={formData.serviceType}
                onChange={handleChange}>
                <option value="single">Single Contract Service</option>
                <option value="annual">
                  Annual Contract Service (Includes 3 free visits)
                </option>
              </Select>

              {formData.serviceType === "single" ? (
                <Input
                  label="Date of Service"
                  type="date"
                  name="dateOfService"
                  value={formData.dateOfService}
                  min={minDate}
                  onChange={handleChange}
                  required
                />
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="First Service Date"
                    type="date"
                    name="firstServiceDate"
                    min={minDate}
                    value={formData.firstServiceDate}
                    onChange={handleChange}
                    required
                  />
                  <Select
                    label="Preferred Day"
                    name="preferredDay"
                    value={formData.preferredDay}
                    onChange={handleChange}
                    required>
                    <option value="">-- Select Day --</option>
                    {DAYS.map((day) => (
                      <option key={day}>{day}</option>
                    ))}
                  </Select>
                </div>
              )}

              <Select
                label="Preferred Time Slot"
                name="preferredTime"
                value={formData.preferredTime}
                onChange={handleChange}
                required>
                <option value="">-- Select Time Slot --</option>
                {TIME_SLOTS.map((time) => (
                  <option key={time}>{time}</option>
                ))}
              </Select>

              <AddressFields
                prefix="service"
                title="Ship To (Service Address)"
                formData={formData}
                handleChange={handleChange}
              />

              <div className="border-t pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-blue-700">
                    Bill To (Billing Address)
                  </h3>
                  <label className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={sameAsShipping}
                      onChange={(event) =>
                        setSameAsShipping(event.target.checked)
                      }
                    />
                    Same as Service Address
                  </label>
                </div>
                {!sameAsShipping && (
                  <AddressFields
                    prefix="billing"
                    title=""
                    formData={formData}
                    handleChange={handleChange}
                  />
                )}
              </div>

              <div className="space-y-2 rounded-lg border bg-gray-50 p-3">
                <label className="block text-xs font-medium text-gray-700">
                  Apply Coupon
                </label>
                <select
                  value={selectedCoupon || ""}
                  onChange={handleCouponChange}
                  className="w-full rounded border bg-white p-2 text-xs">
                  <option value="">Select Coupon</option>
                  {coupons.map((coupon) => (
                    <option key={coupon._id} value={coupon._id}>
                      {coupon.couponCode} (
                      {coupon.discountType === "percentage"
                        ? `${coupon.discountValue}% OFF`
                        : `₹${coupon.discountValue} OFF`}
                      )
                    </option>
                  ))}
                </select>
                {activeCoupon && (
                  <p className="flex items-center gap-1.5 text-xs font-medium text-green-700">
                    <ReceiptIndianRupee size={14} />
                    <strong>{activeCoupon.couponCode}</strong> applied
                    successfully!
                  </p>
                )}
              </div>

              <CostSummary
                calculatedCost={calculatedCost}
                activeCoupon={activeCoupon}
                discountAmount={discountAmount}
                gstAmount={gstAmount}
                finalTotalCost={finalTotalCost}
              />

              {submitMessage && (
                <p
                  className={`text-center text-xs font-semibold ${/Error|failed|cancelled/i.test(submitMessage) ? "text-red-600" : "text-green-600"}`}>
                  {submitMessage}
                </p>
              )}
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={acceptCondition}
                  onChange={(event) => setAcceptCondition(event.target.checked)}
                />
                <span>
                  I hereby accept all service{" "}
                  <Link
                    href="/privacy-policy"
                    className="font-semibold text-blue-600 underline">
                    Terms and conditions
                  </Link>{" "}
                  and policies.
                </span>
              </label>
              <button
                type="submit"
                disabled={isSubmitting || !acceptCondition}
                className="w-full rounded bg-blue-600 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50">
                {isSubmitting ? "Processing..." : "Proceed to Payment"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

function AddressFields({ prefix, title, formData, handleChange }) {
  const isService = prefix === "service";

  return (
    <div className="space-y-2 border-t pt-4">
      {title && (
        <h3 className="text-base font-semibold text-blue-700">{title}</h3>
      )}
      <Input
        name={isService ? "name" : "billName"}
        value={formData[isService ? "name" : "billName"]}
        onChange={handleChange}
        placeholder="Full Name"
        required
      />
      <div className="grid grid-cols-2 gap-2">
        <Input
          name={isService ? "phone" : "billPhone"}
          type="tel"
          value={formData[isService ? "phone" : "billPhone"]}
          onChange={handleChange}
          placeholder="Phone Number"
          required
        />
        <Input
          name={isService ? "email" : "billEmail"}
          type="email"
          value={formData[isService ? "email" : "billEmail"]}
          onChange={handleChange}
          placeholder="Email Address"
          required
        />
      </div>
      <Input
        name={isService ? "serviceAddress1" : "billingAddress1"}
        value={formData[isService ? "serviceAddress1" : "billingAddress1"]}
        onChange={handleChange}
        placeholder={
          isService ? "Address Line 1 (Building/Office)" : "Address Line 1"
        }
        required
      />
      {isService && (
        <div className="grid grid-cols-2 gap-2">
          <Input
            name="serviceAddress2"
            value={formData.serviceAddress2}
            onChange={handleChange}
            placeholder="Flat/Office No"
          />
          <Input
            name="serviceAddress3"
            value={formData.serviceAddress3}
            onChange={handleChange}
            placeholder="Road/Lane Name"
          />
        </div>
      )}
      <div className="grid grid-cols-3 gap-2">
        <Input
          type="number"
          name={isService ? "servicePincode" : "billingPincode"}
          value={formData[isService ? "servicePincode" : "billingPincode"]}
          onChange={handleChange}
          placeholder="Pincode"
          required
        />
        <Input
          name={isService ? "serviceLocation" : "billingLocation"}
          value={formData[isService ? "serviceLocation" : "billingLocation"]}
          onChange={handleChange}
          placeholder="Location"
          required
        />
        <Input
          name={isService ? "serviceCity" : "billingCity"}
          value={formData[isService ? "serviceCity" : "billingCity"]}
          onChange={handleChange}
          placeholder="City"
          required
        />
      </div>
    </div>
  );
}

function CostSummary({
  calculatedCost,
  activeCoupon,
  discountAmount,
  gstAmount,
  finalTotalCost,
}) {
  return (
    <div className="space-y-1 rounded-lg bg-gray-50 p-3 text-xs">
      <div className="flex justify-between">
        <span>Service Cost:</span>
        <span>₹ {calculatedCost.toFixed(2)}</span>
      </div>
      {activeCoupon && (
        <div className="flex justify-between font-medium text-green-600">
          <span>Discount ({activeCoupon.couponCode}):</span>
          <span>-₹ {discountAmount.toFixed(2)}</span>
        </div>
      )}
      <div className="flex justify-between border-b pb-1">
        <span>GST (18%):</span>
        <span>+₹ {gstAmount.toFixed(2)}</span>
      </div>
      <div className="flex justify-between pt-1 text-sm font-bold text-blue-600">
        <span>Total Estimated Cost:</span>
        <span>
          ₹{" "}
          {finalTotalCost.toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </span>
      </div>
    </div>
  );
}
