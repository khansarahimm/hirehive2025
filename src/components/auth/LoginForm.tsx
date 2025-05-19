"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Input } from "../common/Input/Input";
import { Button } from "../common/Button/Button";
import { loginSchema } from "@/lib/validations/auth";
import { useAuth } from "@/contexts/AuthContext";
import type { LoginData } from "@/types/auth";
import { FiMail, FiLock, FiAlertCircle } from "react-icons/fi";

export function LoginForm() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginData) => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to login");
      }

      setUser(result.user);
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to login");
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

      <div>
        <label className="block text-sm sm:text-base font-medium text-gray-700 mb-1 sm:mb-2">
          Email Address
        </label>
        <input
          type="email"
          placeholder="Enter your email"
          {...register("email")}
          className={`w-full px-3 sm:px-4 py-2.5 sm:py-3 border rounded-lg sm:rounded-xl text-sm sm:text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.email ? "border-red-400" : "border-gray-300"
          }`}
        />
        {errors.email && (
          <p className="text-red-500 text-xs sm:text-sm mt-1">
            {errors.email.message}
          </p>
        )}
      </div>

      <div>
        <label className="block text-sm sm:text-base font-medium text-gray-700 mb-1 sm:mb-2">
          Password
        </label>
        <input
          type="password"
          placeholder="Enter your password"
          {...register("password")}
          className={`w-full px-3 sm:px-4 py-2.5 sm:py-3 border rounded-lg sm:rounded-xl text-sm sm:text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.password ? "border-red-400" : "border-gray-300"
          }`}
        />
        {errors.password && (
          <p className="text-red-500 text-xs sm:text-sm mt-1">
            {errors.password.message}
          </p>
        )}
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <input
            id="remember-me"
            name="remember-me"
            type="checkbox"
            className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
          <label
            htmlFor="remember-me"
            className="ml-2 block text-xs sm:text-sm text-gray-700"
          >
            Remember me
          </label>
        </div>

        <div className="text-xs sm:text-sm">
          <a
            href="#"
            className="text-blue-600 hover:text-blue-700 transition-colors"
          >
            Forgot password?
          </a>
        </div>
      </div>

      <Button
        type="submit"
        isLoading={isLoading}
        className="w-full py-2.5 sm:py-3 text-sm sm:text-base font-semibold rounded-lg sm:rounded-xl mt-2 bg-gradient-to-r from-[#b191fa] to-[#5f6cff] hover:from-[#a259e6] hover:to-[#4f5cff] text-white shadow-lg border-0"
      >
        Sign in
      </Button>

      <p className="text-center text-xs sm:text-sm text-gray-600">
        Don&apos;t have an account?{" "}
        <a
          href="/signup"
          className="text-blue-600 hover:text-blue-700 transition-colors font-medium"
        >
          Create one
        </a>
      </p>
    </form>
  );
}
