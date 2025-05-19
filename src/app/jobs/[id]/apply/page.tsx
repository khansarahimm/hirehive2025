import { use } from "react";
import JobApplyClient from "./JobApplyClient";

export default function Page({ params }: { params: { id: string } }) {
  return <JobApplyClient id={params.id} />;
} 