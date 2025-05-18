'use client';

import { useEffect, useState, useRef } from 'react';
import { toast } from 'react-hot-toast';
import Image from 'next/image';
import { FiUpload, FiUser, FiFileText, FiEdit2, FiX } from 'react-icons/fi';

interface User {
  name: string;
  email: string;
}

interface Profile {
  profile_id: number;
  user_id: number;
  education: string | null;
  experience: string | null;
  resume: string | null;
  photo: string | null;
  phone: string | null;
  linkedin: string | null;
  website: string | null;
  skills: string | null;
  location: string | null;
  bio: string | null;
  users: User;
}

interface FormData {
  education: string;
  experience: string;
  photo: File | null;
  resume: File | null;
  phone: string;
  linkedin: string;
  website: string;
  skills: string;
  location: string;
  bio: string;
}

export function JobSeekerProfile() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    education: '',
    experience: '',
    photo: null,
    resume: null,
    phone: '',
    linkedin: '',
    website: '',
    skills: '',
    location: '',
    bio: '',
  });
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const resumeInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch('/api/jobseeker/profile', {
          credentials: 'include',
          headers: {
            'Cache-Control': 'no-cache',
            'Pragma': 'no-cache'
          }
        });
        
        if (!response.ok) {
          if (response.status === 401) {
            throw new Error('Please sign in to view your profile');
          }
          if (response.status === 404) {
            throw new Error('We couldn\'t find your profile. Let\'s set it up!');
          }
          throw new Error('We couldn\'t load your profile data. Please try again.');
        }

        const data = await response.json();
        if (!data || !data.users) {
          throw new Error('We couldn\'t load your profile data. Please try again.');
        }

        setProfile(data);
        setFormData({
          education: data.education || '',
          experience: data.experience || '',
          photo: null,
          resume: null,
          phone: data.phone || '',
          linkedin: data.linkedin || '',
          website: data.website || '',
          skills: data.skills || '',
          location: data.location || '',
          bio: data.bio || '',
        });
        if (data.photo) {
          setPreviewPhoto(data.photo);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'We couldn\'t load your profile data. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const calculateProfileCompletion = () => {
    if (!profile) return 0;
    const fields = [
      profile.education,
      profile.experience,
      profile.resume,
      profile.photo,
    ];
    const completedFields = fields.filter(field => field !== null && field !== '').length;
    return Math.round((completedFields / fields.length) * 100);
  };

  const getMissingFields = () => {
    const missing: string[] = [];
    if (!formData.education) missing.push('Education');
    if (!formData.experience) missing.push('Experience');
    if (!profile?.resume && !formData.resume) missing.push('Resume');
    if (!profile?.photo && !formData.photo) missing.push('Profile Photo');
    return missing;
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please upload an image file');
        return;
      }
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast.error('Image size should be less than 5MB');
        return;
      }
      setFormData(prev => ({ ...prev, photo: file }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleResumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        toast.error('Please upload a PDF file');
        return;
      }
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast.error('File size should be less than 5MB');
        return;
      }
      setFormData(prev => ({ ...prev, resume: file }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const missingFields = getMissingFields();
    
    if (missingFields.length > 0) {
      toast.error(`Please fill in the following fields: ${missingFields.join(', ')}`);
      return;
    }

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('education', formData.education);
      formDataToSend.append('experience', formData.experience);
      formDataToSend.append('phone', formData.phone);
      formDataToSend.append('linkedin', formData.linkedin);
      formDataToSend.append('website', formData.website);
      formDataToSend.append('skills', formData.skills);
      formDataToSend.append('location', formData.location);
      formDataToSend.append('bio', formData.bio);
      if (formData.photo) {
        formDataToSend.append('photo', formData.photo);
      }
      if (formData.resume) {
        formDataToSend.append('resume', formData.resume);
      }

      const response = await fetch('/api/jobseeker/profile', {
        method: 'PUT',
        credentials: 'include',
        body: formDataToSend,
      });

      if (!response.ok) {
        throw new Error('We couldn\'t save your changes. Please try again.');
      }

      const updatedProfile = await response.json();
      setProfile(updatedProfile);
      setIsEditing(false);
      toast.success('Your profile has been updated successfully');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'We couldn\'t save your changes. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white border border-gray-100 rounded-2xl p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-100 rounded w-1/4"></div>
          <div className="h-4 bg-gray-100 rounded w-3/4"></div>
          <div className="h-4 bg-gray-100 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white border border-gray-100 rounded-2xl p-6">
        <div className="text-center">
          <p className="text-gray-600 mb-4">{error}</p>
          {error.includes('find your profile') && (
            <button
              onClick={() => setIsEditing(true)}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md"
            >
              Set Up Your Profile
            </button>
          )}
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="bg-white border border-gray-100 rounded-2xl p-6">
        <div className="text-center">
          <p className="text-gray-600 mb-4">We couldn't find your profile. Let's set it up!</p>
          <button
            onClick={() => setIsEditing(true)}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md"
          >
            Set Up Your Profile
          </button>
        </div>
      </div>
    );
  }

  const completionPercentage = calculateProfileCompletion();
  const missingFields = getMissingFields();

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-8">
      {/* Profile Header */}
      <div className="flex justify-between items-start mb-6">
        <div className="flex items-center space-x-4">
          <div className="relative w-20 h-20 rounded-full overflow-hidden bg-gray-100 border border-gray-200">
            {previewPhoto ? (
              <Image
                src={previewPhoto}
                alt="Profile photo"
                fill
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <FiUser className="w-8 h-8 text-gray-400" />
              </div>
            )}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{profile.users.name}</h2>
            <p className="text-sm text-gray-500">{profile.users.email}</p>
          </div>
        </div>
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md flex items-center space-x-2"
          >
            <FiEdit2 className="w-4 h-4" />
            <span>Edit Profile</span>
          </button>
        )}
      </div>

      {/* Profile Completion Status */}
      {completionPercentage < 100 && (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-100 rounded-md">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-sm font-medium text-blue-700">Profile Completion</h3>
            <span className="text-sm font-medium text-blue-700">{completionPercentage}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
          <p className="mt-2 text-sm text-gray-500">
            Missing fields: {missingFields.join(', ')}
          </p>
        </div>
      )}

      {isEditing ? (
        <form onSubmit={handleSubmit} className="space-y-6 bg-white border border-gray-100 rounded-2xl p-8">
          {/* Photo Upload */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Profile Photo
            </label>
            <div className="flex items-center space-x-4">
              <div className="relative w-24 h-24 rounded-full overflow-hidden bg-white/10 border border-white/20">
                {previewPhoto ? (
                  <>
                    <Image
                      src={previewPhoto}
                      alt="Profile photo"
                      fill
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewPhoto(null);
                        setFormData(prev => ({ ...prev, photo: null }));
                        if (photoInputRef.current) {
                          photoInputRef.current.value = '';
                        }
                      }}
                      className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                    >
                      <FiX className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <FiUser className="w-8 h-8 text-gray-400" />
                  </div>
                )}
              </div>
              <div>
                <input
                  type="file"
                  ref={photoInputRef}
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-md flex items-center space-x-2"
                >
                  <FiUpload className="w-4 h-4" />
                  <span>Upload Photo</span>
                </button>
                <p className="mt-1 text-xs text-gray-400">
                  JPG, PNG or GIF (max. 5MB)
                </p>
              </div>
            </div>
          </div>

          {/* Resume Upload */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Resume
            </label>
            <div className="flex items-center space-x-4">
              <div className="flex items-center justify-center w-24 h-24 rounded-lg border-2 border-dashed border-white/20 bg-white/5">
                <FiFileText className="w-8 h-8 text-gray-400" />
              </div>
              <div>
                <input
                  type="file"
                  ref={resumeInputRef}
                  accept=".pdf"
                  onChange={handleResumeChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => resumeInputRef.current?.click()}
                  className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-md flex items-center space-x-2"
                >
                  <FiUpload className="w-4 h-4" />
                  <span>Upload Resume</span>
                </button>
                <p className="mt-1 text-xs text-gray-400">
                  PDF format (max. 5MB)
                </p>
                {formData.resume && (
                  <p className="mt-1 text-sm text-green-400">
                    {formData.resume.name}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">Phone Number</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={e => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400"
                placeholder="Enter your phone number"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">LinkedIn URL</label>
              <input
                type="url"
                value={formData.linkedin}
                onChange={e => setFormData(prev => ({ ...prev, linkedin: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400"
                placeholder="https://linkedin.com/in/yourprofile"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">Portfolio/Website</label>
              <input
                type="url"
                value={formData.website}
                onChange={e => setFormData(prev => ({ ...prev, website: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400"
                placeholder="https://yourwebsite.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">Skills</label>
              <input
                type="text"
                value={formData.skills}
                onChange={e => setFormData(prev => ({ ...prev, skills: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400"
                placeholder="e.g. React, Python, Project Management"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">Location</label>
              <input
                type="text"
                value={formData.location}
                onChange={e => setFormData(prev => ({ ...prev, location: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400"
                placeholder="City, Country"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-900 mb-2">Short Bio</label>
              <textarea
                value={formData.bio}
                onChange={e => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                rows={3}
                className="w-full px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400"
                placeholder="Tell us a little about yourself..."
              />
            </div>
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-4 py-2 text-sm font-medium text-white hover:bg-white/10 rounded-md"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-md"
            >
              Save Changes
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-6">
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-1">Education</h3>
            {profile.education ? (
              <p className="text-gray-700 whitespace-pre-wrap">{profile.education}</p>
            ) : (
              <p className="text-gray-400 italic">No education information provided</p>
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-1">Experience</h3>
            {profile.experience ? (
              <p className="text-gray-700 whitespace-pre-wrap">{profile.experience}</p>
            ) : (
              <p className="text-gray-400 italic">No experience information provided</p>
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-1">Phone</h3>
            {profile.phone ? (
              <p className="text-gray-700">{profile.phone}</p>
            ) : (
              <p className="text-gray-400 italic">No phone number provided</p>
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-1">Location</h3>
            {profile.location ? (
              <p className="text-gray-700">{profile.location}</p>
            ) : (
              <p className="text-gray-400 italic">No location provided</p>
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-1">LinkedIn</h3>
            {profile.linkedin ? (
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{profile.linkedin}</a>
            ) : (
              <p className="text-gray-400 italic">No LinkedIn provided</p>
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-1">Portfolio/Website</h3>
            {profile.website ? (
              <a href={profile.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{profile.website}</a>
            ) : (
              <p className="text-gray-400 italic">No website provided</p>
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-1">Skills</h3>
            {profile.skills ? (
              <p className="text-gray-700">{profile.skills}</p>
            ) : (
              <p className="text-gray-400 italic">No skills provided</p>
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-1">Short Bio</h3>
            {profile.bio ? (
              <p className="text-gray-700 whitespace-pre-wrap">{profile.bio}</p>
            ) : (
              <p className="text-gray-400 italic">No bio provided</p>
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-1">Resume</h3>
            {profile.resume ? (
              <a
                href={profile.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline flex items-center space-x-2"
              >
                <FiFileText className="w-4 h-4" />
                <span>View Resume</span>
              </a>
            ) : (
              <p className="text-gray-400 italic">No resume uploaded</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
} 