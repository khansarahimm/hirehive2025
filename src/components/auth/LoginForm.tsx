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
    <div className="w-full max-w-md mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent">
          Welcome Back
        </h2>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3">
            <FiAlertCircle className="text-red-400 flex-shrink-0" />
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        <Input
          label="Email Address"
          type="email"
          placeholder="Enter your email"
          {...register("email")}
          error={errors.email?.message}
        />

        <Input
          label="Password"
          type="password"
          placeholder="Enter your password"
          {...register("password")}
          error={errors.password?.message}
        />

        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <input
              id="remember-me"
              name="remember-me"
              type="checkbox"
              className="h-4 w-4 rounded border-white/10 bg-white/5 text-[#b191fa] focus:ring-[#b191fa]"
            />
            <label htmlFor="remember-me" className="ml-2 block text-sm text-white/60">
              Remember me
            </label>
          </div>

          <div className="text-sm">
            <a href="#" className="text-[#b191fa] hover:text-[#a259e6] transition-colors">
              Forgot password?
            </a>
          </div>
        </div>

        <Button
          type="submit"
          isLoading={isLoading}
          className="w-full py-3 text-base font-semibold rounded-xl mt-2 bg-gradient-to-r from-[#b191fa] to-[#5f6cff] hover:from-[#a259e6] hover:to-[#4f5cff] text-white shadow-lg border-0"
        >
          Sign in
        </Button>

        <p className="text-center text-sm text-white/60">
          Don't have an account?{" "}
          <a href="/signup" className="text-[#b191fa] hover:text-[#a259e6] transition-colors font-medium">
            Create one
          </a>
        </p>
      </form>
    </div>
  );
}
