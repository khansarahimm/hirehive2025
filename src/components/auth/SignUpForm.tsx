"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Input } from "../common/Input/Input";
import { Button } from "../common/Button/Button";
import { RoleSelector } from "./RoleSelector";
import { signUpSchema } from "@/lib/validations/auth";
import type { SignUpData } from "@/types/auth";
import { FiAlertCircle } from "react-icons/fi";

export function SignUpForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpData>({
    resolver: zodResolver(signUpSchema),
  });

  const onSubmit = async (data: SignUpData) => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Something went wrong");
      }

      router.push("/login");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 sm:space-y-6">
      {error && (
        <div className="p-3 sm:p-4 bg-red-500/10 border border-red-500/20 rounded-lg sm:rounded-xl flex items-center gap-2 sm:gap-3">
          <FiAlertCircle className="text-red-400 flex-shrink-0 w-4 h-4 sm:w-5 sm:h-5" />
          <p className="text-xs sm:text-sm text-red-400">{error}</p>
        </div>
      )}

      <Input
        label="Full Name"
        placeholder="Enter your full name"
        className="border rounded-lg sm:rounded-xl text-sm sm:text-base text-gray-900"
        {...register("name")}
        error={errors.name?.message}
      />

      <Input
        label="Email Address"
        type="email"
        placeholder="Enter your email"
        className="border rounded-lg sm:rounded-xl text-sm sm:text-base text-gray-900"
        {...register("email")}
        error={errors.email?.message}
      />

      <Input
        label="Password"
        type="password"
        placeholder="Create a password"
        className="border rounded-lg sm:rounded-xl text-sm sm:text-base text-gray-900"
        {...register("password")}
        error={errors.password?.message}
      />

      <Input
        label="Confirm Password"
        type="password"
        placeholder="Confirm your password"
        className="border rounded-lg sm:rounded-xl text-sm sm:text-base text-gray-900"
        {...register("confirmPassword")}
        error={errors.confirmPassword?.message}
      />

      <div className="space-y-2 sm:space-y-3">
        <label
          htmlFor="role"
          className="block text-sm sm:text-base font-medium text-gray-700"
        >
          Sign up as
        </label>
        <RoleSelector {...register("role")} error={errors.role?.message} />
      </div>

      <div className="flex items-start space-x-2 sm:space-x-3">
        <input
          id="terms"
          name="terms"
          type="checkbox"
          required
          className="h-4 w-4 sm:h-5 sm:w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 mt-0.5 sm:mt-1"
        />
        <label
          htmlFor="terms"
          className="text-xs sm:text-sm text-gray-600 leading-relaxed"
        >
          I agree to the{" "}
          <a href="#" className="text-blue-600 hover:text-blue-700 font-medium">
            Terms of Service
          </a>{" "}
          and{" "}
          <a href="#" className="text-blue-600 hover:text-blue-700 font-medium">
            Privacy Policy
          </a>
        </label>
      </div>

      <Button
        type="submit"
        isLoading={isLoading}
        className="w-full py-2.5 sm:py-3 text-sm sm:text-base font-semibold rounded-lg sm:rounded-xl mt-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-md hover:shadow-lg border-0 transition-all duration-200"
      >
        Sign Up
      </Button>
    </form>
  );
}
