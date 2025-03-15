import { useState, useRef } from "react";
import Image from "next/image";
import { FiUpload, FiTrash2 } from "react-icons/fi";

type LogoUploadProps = {
  currentLogo: string | null | undefined;
  onLogoChange: (logoUrl: string | null) => void;
};

export function LogoUpload({ currentLogo, onLogoChange }: LogoUploadProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    currentLogo || null
  );
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset error state
    setError(null);

    // Validate file type
    if (!file.type.match("image.*")) {
      setError("Please upload an image file (JPEG, PNG, etc.)");
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      setError("Please upload an image smaller than 2MB");
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Upload file
    try {
      setIsUploading(true);

      const formData = new FormData();
      formData.append("logo", file);

      const response = await fetch("/api/vendor/uploadLogo", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to upload logo");
      }

      const data = await response.json();
      onLogoChange(data.logoUrl);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Error uploading logo");
      console.error("Error uploading logo:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const removeLogo = () => {
    setPreviewUrl(null);
    onLogoChange(null);
  };

  return (
    <div className="bg-white p-5 rounded-lg shadow-sm">
      <h3 className="text-lg font-semibold text-center mb-4">Company Logo</h3>

      {previewUrl ? (
        <div className="relative w-40 h-40 mx-auto">
          <Image
            src={previewUrl}
            alt="Company Logo"
            fill
            className="object-contain border border-gray-200 rounded-md"
          />
          <button
            type="button"
            onClick={removeLogo}
            className="absolute bottom-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500"
            aria-label="Remove logo"
          >
            <FiTrash2 size={16} />
          </button>
        </div>
      ) : (
        <div
          className="w-40 h-40 mx-auto border-2 border-dashed border-gray-300 rounded-md bg-gray-50 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100"
          onClick={() => fileInputRef.current?.click()}
        >
          <FiUpload size={32} color="#9CA3AF" />
          <p className="mt-2 text-sm text-gray-500">Upload Logo</p>
        </div>
      )}

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />

      {!previewUrl && (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="mt-4 w-full flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          disabled={isUploading}
        >
          {isUploading ? "Uploading..." : "Select Logo"}
        </button>
      )}

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      <p className="mt-2 text-xs text-gray-500 text-center">
        Recommended: Square image, at least 200x200px (Max 2MB)
      </p>
    </div>
  );
}
