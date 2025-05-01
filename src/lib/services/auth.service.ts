import { prisma } from "../prisma";
import { SignUpData, LoginData } from "@/types/auth";
import { hash, compare } from "bcryptjs";
import { sign, verify, JwtPayload } from "jsonwebtoken";
import { type users, PrismaClient } from "@prisma/client";

// Define the token payload interface
interface TokenPayload extends JwtPayload {
  userId: number;
}

export class AuthService {
  static async createUser(data: SignUpData): Promise<users> {
    const hashedPassword = await hash(data.password, 12);

    const user = await prisma.$transaction(async (prisma) => {
      // Create user
      const newUser = await prisma.users.create({
        data: {
          name: data.name,
          email: data.email,
          password_hash: hashedPassword,
          role: data.role,
        },
      });

      // Create role-specific profile
      if (data.role === "job_seeker") {
        await prisma.jobseekerprofile.create({
          data: {
            user_id: newUser.user_id,
          },
        });
      } else {
        await prisma.vendorprofile.create({
          data: {
            user_id: newUser.user_id,
            company_name: data.name, // Default to user name initially
          },
        });
      }

      return newUser;
    });

    return user;
  }

  static async checkEmailExists(email: string): Promise<boolean> {
    const user = await prisma.users.findUnique({
      where: { email },
    });
    return !!user;
  }

  static async loginUser(data: LoginData) {
    const user = await prisma.users.findUnique({
      where: { email: data.email },
    });

    if (!user) {
      throw new Error("Invalid email or password");
    }

    const isValidPassword = await compare(data.password, user.password_hash);
    if (!isValidPassword) {
      throw new Error("Invalid email or password");
    }

    // Create session token
    const token = sign(
      { userId: user.user_id },
      process.env.JWT_SECRET || "your-secret-key",
      { expiresIn: "7d" }
    );

    // Create user session
    await prisma.usersessions.create({
      data: {
        user_id: user.user_id,
        session_token: token,
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });

    return { user, token };
  }

  static async verifyToken(token: string): Promise<TokenPayload | null> {
    try {
      const decoded = verify(
        token,
        process.env.JWT_SECRET || "your-secret-key"
      ) as TokenPayload;
      return decoded;
    } catch (error) {
      console.error("Token verification failed:", error);
      return null;
    }
  }
}
