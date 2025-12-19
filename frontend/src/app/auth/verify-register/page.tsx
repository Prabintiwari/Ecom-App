"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import { Button } from "@/src/components/ui/button";
import Link from "next/link";

export default function VerifyRegisterPage() {
  const router = useRouter();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isLoading, setIsLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const API_URL =
    process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:5000/api";

  // Get email from localStorage on mount
  useEffect(() => {
    try {
      const user = localStorage.getItem("tempUser");
      if (user) {
        const parsedUser = JSON.parse(user);
        setEmail(parsedUser.email);
      }
    } catch (err) {
      console.error("Error getting email:", err);
      setError("Failed to load email");
    }
  }, []);

  // Handle OTP input
  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    setError("");
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all digits are filled
    if (newOtp.join("").length === 6) {
      verifyOtp(newOtp.join(""));
    }
  };

  // Handle backspace
  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace") {
      if (otp[index]) {
        const newOtp = [...otp];
        newOtp[index] = "";
        setOtp(newOtp);
      } else if (index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    }
  };

  // Handle paste
  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").slice(0, 6);

    if (!/^\d+$/.test(pastedData)) {
      setError("Only numbers can be pasted");
      return;
    }

    const newOtp = pastedData.split("");
    while (newOtp.length < 6) {
      newOtp.push("");
    }
    setOtp(newOtp);

    if (pastedData.length === 6) {
      verifyOtp(pastedData);
    }
  };

  // Verify OTP
  const verifyOtp = async (otpCode: string) => {
    setError("");

    if (otpCode.length !== 6) {
      setError("Please enter all 6 digits");
      return;
    }

    setIsLoading(true);

    try {
      const res = await axios.post(`${API_URL}/users/verify-register`, {
        otp: parseInt(otpCode),
        email,
      });

      toast.success("Registration successful!");
      localStorage.setItem("authToken", res.data.data.token);
      localStorage.removeItem("tempUser");
      localStorage.setItem(
        "user",
        JSON.stringify({
          email: res.data.data.user,
        })
      );
      router.push("/dashboard");
    } catch (err: any) {
      const errorMsg =
        err.response?.data?.message || "Verification failed. Please try again.";
      setError(errorMsg);
      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  // Resend OTP
  const handleResendOtp = async () => {
    if (resendTimer > 0) return;

    setError("");

    try {
      await axios.post(`${API_URL}/users/resend-otp`, {
        email,
      });

      toast.success("OTP sent to your email");
      setResendTimer(60);
      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } catch (err: any) {
      const errorMsg =
        err.response?.data?.message || "Failed to resend OTP. Please try again.";
      setError(errorMsg);
    }
  };

  // Countdown timer
  useEffect(() => {
    if (resendTimer <= 0) return;
    const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendTimer]);

  return (
    <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full">
      <Button
        variant="ghost"
        className="mb-4 -ml-3"
        onClick={() => router.push("/auth/register")}
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back
      </Button>

      <h2 className="text-2xl font-bold text-gray-900 mb-2">Verify Email</h2>
      {email && (
        <p className="text-gray-600 text-sm mb-6">
          Code sent to <span className="font-medium">{email}</span>
        </p>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          verifyOtp(otp.join(""));
        }}
        className="space-y-6"
      >
        {/* OTP Input Boxes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-4">
            Enter 6-digit OTP
          </label>
          <div className="flex gap-3 justify-center">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={index === 0 ? handlePaste : undefined}
                disabled={isLoading}
                className="w-12 h-12 text-center text-xl font-bold border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none transition-colors disabled:bg-gray-100"
              />
            ))}
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <p className="text-sm text-red-600 text-center bg-red-50 p-3 rounded-lg">
            {error}
          </p>
        )}

        {/* Verify Button */}
        <Button
          type="submit"
          className="w-full"
          disabled={isLoading || otp.join("").length !== 6}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Verifying...
            </>
          ) : (
            "Verify"
          )}
        </Button>
      </form>

      {/* Resend Section */}
      <div className="mt-6 pt-6 border-t border-gray-200 text-center">
        <p className="text-sm text-gray-600 mb-3">Didn't receive code?</p>
        <Button
          variant="outline"
          className="w-full"
          onClick={handleResendOtp}
          disabled={resendTimer > 0}
        >
          {resendTimer > 0 ? `Resend in ${resendTimer}s` : "Resend OTP"}
        </Button>
      </div>

      {/* Help Link */}
      <div className="mt-4 text-center">
        <p className="text-xs text-gray-500">
          Check spam folder.{" "}
          <Link href="/support" className="text-blue-600 hover:underline">
            Need help?
          </Link>
        </p>
      </div>
    </div>
  );
}