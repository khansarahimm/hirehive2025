import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET() {
  try {
    const jobsJsonPath = path.join(process.cwd(), "jobs.json");
    if (!fs.existsSync(jobsJsonPath)) {
      return NextResponse.json({ success: false, message: "jobs.json file not found" }, { status: 404 });
    }
    const fileContent = fs.readFileSync(jobsJsonPath, "utf-8");
    let jobs;
    try {
      jobs = JSON.parse(fileContent);
    } catch (err) {
      return NextResponse.json({ success: false, message: "Invalid jobs.json format" }, { status: 400 });
    }
    if (!Array.isArray(jobs)) {
      return NextResponse.json({ success: false, message: "jobs.json must be an array" }, { status: 400 });
    }
    return NextResponse.json(jobs);
  } catch (error) {
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
} 