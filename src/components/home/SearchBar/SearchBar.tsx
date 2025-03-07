"use client";

import { useState } from "react";
import { Button } from "@/components/common/Button/Button";

export function SearchBar() {
  const [jobQuery, setJobQuery] = useState("");
  const [location, setLocation] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle search logic here
  };

  return (
    <form
      onSubmit={handleSearch}
      className="flex flex-col sm:flex-row gap-2 max-w-4xl mx-auto"
    >
      <div className="flex-1 relative">
        <input
          type="text"
          placeholder="Job title, keywords, or company"
          value={jobQuery}
          onChange={(e) => setJobQuery(e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>
      <div className="flex-1 relative">
        <input
          type="text"
          placeholder="City, state, zip code, or 'remote'"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>
      <Button
        type="submit"
        className="px-8 py-3 bg-blue-700 text-white rounded-lg hover:bg-blue-800"
      >
        Find jobs
      </Button>
    </form>
  );
}
