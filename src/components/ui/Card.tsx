import { motion } from "framer-motion";

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className = "" }: CardProps) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      className={`bg-white rounded-lg sm:rounded-xl shadow-sm p-4 sm:p-6 lg:p-8 ${className}`}
    >
      {children}
    </motion.div>
  );
}
