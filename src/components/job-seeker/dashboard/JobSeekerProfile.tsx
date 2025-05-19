'use client';

import { useEffect, useState, useRef } from 'react';
import { toast } from 'react-hot-toast';
import Image from 'next/image';
import { FiUpload, FiUser, FiFileText, FiEdit2, FiX, FiMail, FiCheckCircle, FiBriefcase, FiPhone, FiMapPin, FiLink, FiGlobe, FiAward, FiInfo, FiBookOpen } from 'react-icons/fi';
import { Dialog, Transition } from '@headlessui/react';
import { Fragment } from 'react';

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
}

export function JobSeekerProfile() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isResumePreviewOpen, setIsResumePreviewOpen] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    education: '',
    experience: '',
    photo: null,
    resume: null,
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

      let updatedProfile;
      try {
        updatedProfile = await response.json();
      } catch {
        updatedProfile = null;
      }
      if (updatedProfile && updatedProfile.profile_id) {
        setProfile(updatedProfile);
        setIsEditing(false);
        toast.success('Your profile has been updated successfully');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        // fallback: refetch profile and exit edit mode
        setIsEditing(false);
        toast.success('Your profile has been updated successfully');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        // refetch profile
        setIsLoading(true);
        fetch('/api/jobseeker/profile', {
          credentials: 'include',
          headers: {
            'Cache-Control': 'no-cache',
            'Pragma': 'no-cache'
          }
        })
          .then(res => res.json())
          .then(data => setProfile(data))
          .finally(() => setIsLoading(false));
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'We couldn\'t save your changes. Please try again.');
    }
  };

  const ResumePreviewModal = () => {
    if (!profile?.resume) return null;

    return (
      <Transition appear show={isResumePreviewOpen} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={() => setIsResumePreviewOpen(false)}>
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black bg-opacity-25" />
          </Transition.Child>

          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4 text-center">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel className="w-full max-w-4xl transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                  <Dialog.Title
                    as="div"
                    className="flex items-center justify-between mb-4"
                  >
                    <h3 className="text-lg font-medium leading-6 text-gray-900 flex items-center gap-2">
                      <FiFileText className="w-5 h-5 text-blue-600" />
                      Resume Preview
                    </h3>
                    <button
                      type="button"
                      className="text-gray-400 hover:text-gray-500"
                      onClick={() => setIsResumePreviewOpen(false)}
                    >
                      <FiX className="w-6 h-6" />
                    </button>
                  </Dialog.Title>
                  <div className="mt-2">
                    <iframe
                      src={`${profile.resume}#toolbar=0`}
                      className="w-full h-[80vh] rounded-lg border border-gray-200"
                      title="Resume Preview"
                    />
                  </div>
                  <div className="mt-4 flex justify-end gap-2">
                    <a
                      href={profile.resume}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex justify-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                    >
                      Download Resume
                    </a>
                    <button
                      type="button"
                      className="inline-flex justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                      onClick={() => setIsResumePreviewOpen(false)}
                    >
                      Close
                    </button>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    );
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

  if (isEditing) {
    return (
      <form onSubmit={handleSubmit} className="w-full">
        <div className="flex flex-col lg:flex-row gap-4 sm:gap-6 items-stretch">
          {/* Profile Photo Card (left) */}
          <div className="flex flex-col items-center min-w-0 max-w-full lg:min-w-[280px] lg:max-w-[340px] w-full bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-4 sm:p-6 shadow-md h-full mb-4 lg:mb-0">
            <div className="relative w-32 h-32 rounded-full overflow-hidden bg-white border-4 border-blue-200 shadow-lg mb-4 mx-auto">
              {previewPhoto ? (
                <Image
                  src={previewPhoto}
                  alt="Profile photo"
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <FiUser className="w-16 h-16 text-gray-300" />
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              className="mt-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center gap-2 shadow-md transition-transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-400"
              title="Upload photo"
            >
              <FiUpload className="w-4 h-4" />
              <span>Change Photo</span>
            </button>
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoChange}
            />
            <div className="font-bold text-lg text-gray-900 mt-4 flex items-center gap-2 tracking-tight text-center w-full justify-center">
              <FiUser className="w-5 h-5 text-blue-500" /> {profile?.users.name}
            </div>
          </div>
          {/* Form Card (right) */}
          <div className="flex-1 bg-white rounded-2xl p-4 sm:p-7 border border-gray-100 flex flex-col h-full shadow-sm min-h-[380px]">
            <h3 className="text-lg font-bold text-blue-700 mb-4 flex items-center gap-2 tracking-tight">
              <FiUser className="w-6 h-6 text-blue-600" />
              Personal Information
            </h3>
            <div className="space-y-4 flex-1">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <div className="text-gray-900 flex items-center gap-2">
                  <FiMail className="w-4 h-4 text-blue-400 flex-shrink-0" />
                  <span className="truncate" title={profile.users.email}>{profile.users.email}</span>
                </div>
              </div>
            </div>
            <h3 className="text-lg font-bold text-blue-700 mt-8 mb-4 flex items-center gap-2 tracking-tight">
              <FiBookOpen className="w-6 h-6 text-blue-600" />
              Education & Experience
            </h3>
            <div className="space-y-4 flex-1">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Education</label>
                <input
                  type="text"
                  value={formData.education}
                  onChange={e => setFormData(prev => ({ ...prev, education: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400 shadow-sm"
                  placeholder="e.g. BSc Computer Science"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Experience</label>
                <input
                  type="text"
                  value={formData.experience}
                  onChange={e => setFormData(prev => ({ ...prev, experience: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400 shadow-sm"
                  placeholder="e.g. 3 years at Google"
                />
              </div>
            </div>
            <h3 className="text-lg font-bold text-blue-700 mt-8 mb-4 flex items-center gap-2 tracking-tight">
              <FiFileText className="w-6 h-6 text-blue-600" />
              Resume
            </h3>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <input
                ref={resumeInputRef}
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={handleResumeChange}
              />
              <button
                type="button"
                onClick={() => resumeInputRef.current?.click()}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none flex items-center gap-2 shadow-sm"
              >
                <FiUpload className="w-4 h-4" /> Upload Resume
              </button>
              {formData.resume ? (
                <span className="text-gray-700 text-sm">{formData.resume.name}</span>
              ) : profile?.resume ? (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsResumePreviewOpen(true)}
                    className="text-blue-600 hover:underline flex items-center gap-1"
                  >
                    <FiFileText className="w-4 h-4" />
                    <span>Preview Resume</span>
                  </button>
                  <span className="text-gray-400">|</span>
                  <a
                    href={profile.resume}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline flex items-center gap-1"
                  >
                    <FiFileText className="w-4 h-4" />
                    <span>Download</span>
                  </a>
                </div>
              ) : (
                <span className="text-gray-400 text-sm">No resume uploaded</span>
              )}
              {formData.resume && (
                <button type="button" onClick={() => setFormData(prev => ({ ...prev, resume: null }))} className="ml-2 text-red-500 hover:underline"><FiX /></button>
              )}
            </div>
          </div>
        </div>
        {/* Save/Cancel Buttons below the form card */}
        <div className="flex flex-col sm:flex-row justify-end gap-2 mt-6 sm:mt-8 w-full">
          <button
            type="button"
            onClick={() => setIsEditing(false)}
            className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 shadow-sm"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-md"
          >
            Save Changes
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="bg-white border border-gray-100 rounded-3xl p-4 sm:p-8 shadow-2xl w-full max-w-full overflow-x-hidden transition-shadow duration-300 hover:shadow-2xl">
      <div className="flex flex-col lg:flex-row gap-6 items-stretch w-full max-w-full">
        {/* Profile Header (left) */}
        <div className="flex flex-col items-center w-full lg:min-w-[280px] lg:max-w-[340px] bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-4 sm:p-6 shadow-md h-full">
          <div className="relative w-32 h-32 rounded-full overflow-hidden bg-white border-4 border-blue-200 shadow-lg mb-4 mx-auto">
            {previewPhoto ? (
              <Image
                src={previewPhoto}
                alt="Profile photo"
                fill
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <FiUser className="w-16 h-16 text-gray-300" />
              </div>
            )}
          </div>
          <div className="font-bold text-lg text-gray-900 mb-1 flex items-center gap-2 tracking-tight text-center w-full justify-center">
            <FiUser className="w-5 h-5 text-blue-500" /> {profile.users.name}
          </div>
          <div className="text-gray-500 text-sm flex items-center gap-2 mb-4 w-full justify-center truncate">
            <FiMail className="w-4 h-4 text-blue-400 flex-shrink-0" />
            <span className="truncate" title={profile.users.email}>{profile.users.email}</span>
          </div>
          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center gap-2 shadow-md transition-transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-400 mt-2"
            >
              <FiEdit2 className="w-4 h-4" />
              <span>Edit Profile</span>
            </button>
          )}
          {completionPercentage < 100 && (
            <div className="mt-8 w-full">
              <div className="mb-2 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 sm:gap-0 w-full">
                <span className="text-xs font-medium text-blue-700 flex items-center gap-1"><FiCheckCircle className="w-4 h-4" /> Profile Completion</span>
                <span className="text-xs font-medium text-blue-700">{completionPercentage}%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${completionPercentage}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-gray-500 break-words w-full">
                Missing: {missingFields.join(', ')}
              </p>
            </div>
          )}
        </div>
        {/* Info Cards (right) */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-full items-stretch">
          {/* Education & Experience */}
          <div className="bg-white rounded-2xl p-7 border border-gray-100 flex flex-col h-full shadow-sm hover:shadow-lg transition-shadow duration-300 min-h-[380px] w-full max-w-full">
            <h3 className="text-lg font-bold text-blue-700 mb-4 flex items-center gap-2 tracking-tight">
              <FiBookOpen className="w-6 h-6 text-blue-600" />
              Education & Experience
            </h3>
            <div className="space-y-4 flex-1">
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-1">Education</h4>
                {profile.education ? (
                  <p className="text-gray-900">{profile.education}</p>
                ) : (
                  <p className="text-gray-400 italic">No education information provided</p>
                )}
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-1">Experience</h4>
                {profile.experience ? (
                  <p className="text-gray-900">{profile.experience}</p>
                ) : (
                  <p className="text-gray-400 italic">No experience information provided</p>
                )}
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-1">Resume</h4>
                {profile.resume ? (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsResumePreviewOpen(true)}
                      className="text-blue-600 hover:underline flex items-center gap-1"
                    >
                      <FiFileText className="w-4 h-4" />
                      <span>Preview Resume</span>
                    </button>
                    <span className="text-gray-400">|</span>
                    <a
                      href={profile.resume}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline flex items-center gap-1"
                    >
                      <FiFileText className="w-4 h-4" />
                      <span>Download</span>
                    </a>
                  </div>
                ) : (
                  <p className="text-gray-400 italic">No resume uploaded</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <ResumePreviewModal />
    </div>
  );
} 