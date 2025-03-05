import { prisma } from "../prisma";
import { SignUpData } from "@/types/auth";
import { hash } from "bcryptjs";
import { PrismaClient } from "@prisma/client";

export class AuthService {
  static async createUser(data: SignUpData) {
    const hashedPassword = await hash(data.password, 12);

    const user = await prisma.$transaction(async (tx: PrismaClient) => {
      // Create user
      const newUser = await tx.users.create({
        data: {
          name: data.name,
          email: data.email,
          password_hash: hashedPassword,
          role: data.role,
        },
      });

      // Create role-specific profile
      if (data.role === "job_seeker") {
        await tx.jobseekerprofile.create({
          data: {
            user_id: newUser.user_id,
          },
        });
      } else {
        await tx.vendorprofile.create({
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
}
