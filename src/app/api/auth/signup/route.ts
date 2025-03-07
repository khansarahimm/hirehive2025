import { NextResponse } from "next/server";
import { AuthService } from "@/lib/services/auth.service";
import { signUpSchema } from "@/lib/validations/auth";
import { type users } from "@prisma/client";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validatedData = signUpSchema.parse(body);

    // Check if email exists
    const emailExists = await AuthService.checkEmailExists(validatedData.email);
    if (emailExists) {
      return NextResponse.json(
        { success: false, message: "Email already registered" },
        { status: 400 }
      );
    }

    const user = (await AuthService.createUser(validatedData)) as users;

    return NextResponse.json(
      {
        success: true,
        message: "User created successfully",
        user: {
          id: user.user_id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}
