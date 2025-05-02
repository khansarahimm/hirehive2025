import { motion } from "framer-motion";
import { Sidebar } from "./Sidebar";

const pageAnimation = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

export function DashboardLayout({
  children,
  userRole,
}: {
  children: React.ReactNode;
  userRole: "job_seeker" | "vendor";
}) {
  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar userRole={userRole} />
      <motion.main
        variants={pageAnimation}
        initial="initial"
        animate="animate"
        exit="exit"
        className="flex-1 ml-64 p-6"
      >
        <div className="max-w-7xl mx-auto">{children}</div>
      </motion.main>
    </div>
  );
}
