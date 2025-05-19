import { Fragment, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { FiX, FiMapPin, FiDollarSign, FiBriefcase, FiCalendar, FiFileText, FiLinkedin, FiUser, FiMail, FiEye, FiEyeOff, FiCheckCircle, FiClock } from 'react-icons/fi';
import { formatDistanceToNow } from '@/utils/dateUtils';

interface Application {
  application_id: number;
  job_id: number;
  job_seeker_id: number;
  application_date: string;
  status: 'pending' | 'accepted' | 'rejected';
  cover_letter: string | null;
  linkedin_url: string | null;
  resume_path: string | null;
  viewed_by_recruiter: boolean;
  viewed_at: string | null;
  users: {
    name: string;
    email: string;
  };
  jobpostings: {
    title: string;
    description: string;
    requirements: string | null;
    location: string;
    salary_min: number;
    salary_max: number;
    job_type: string;
    users: {
      vendorprofile: {
        company_name: string;
      };
    };
  };
}

interface ApplicationDetailsModalProps {
  application: Application | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ApplicationDetailsModal({ application, isOpen, onClose }: ApplicationDetailsModalProps) {
  const [isResumePreviewOpen, setIsResumePreviewOpen] = useState(false);
  
  if (!application) return null;

  return (
    <>
      <Transition appear show={isOpen} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={onClose}>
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
            <div className="flex min-h-full items-center justify-center p-4">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel className="w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white p-0 shadow-2xl transition-all">
                  {/* Header */}
                  <div className="flex items-center justify-between px-6 py-4 border-b">
                    <Dialog.Title as="h3" className="text-2xl font-bold text-gray-900">
                      Application Details
                    </Dialog.Title>
                    <button
                      onClick={onClose}
                      className="text-gray-400 hover:text-gray-500"
                    >
                      <FiX className="h-6 w-6" />
                    </button>
                  </div>

                  <div className="p-6 space-y-8">
                    {/* Job Details Card */}
                    <div className="bg-gray-50 rounded-xl p-5 border flex flex-col md:flex-row md:items-center md:space-x-6 space-y-4 md:space-y-0">
                      <div className="flex-1">
                        <h4 className="text-lg font-semibold text-gray-900 mb-1">
                          {application.jobpostings.title}
                        </h4>
                        <p className="text-sm text-gray-600 mb-2">
                          {application.jobpostings.users.vendorprofile.company_name}
                        </p>
                        <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-2">
                          <div className="flex items-center">
                            <FiMapPin className="w-4 h-4 mr-1.5" />
                            <span>{application.jobpostings.location}</span>
                          </div>
                          <div className="flex items-center">
                            <FiDollarSign className="w-4 h-4 mr-1.5" />
                            <span>
                              ${application.jobpostings.salary_min.toLocaleString()} - ${application.jobpostings.salary_max.toLocaleString()}
                            </span>
                          </div>
                          <div className="flex items-center">
                            <FiBriefcase className="w-4 h-4 mr-1.5" />
                            <span>{application.jobpostings.job_type}</span>
                          </div>
                          <div className="flex items-center">
                            <FiCalendar className="w-4 h-4 mr-1.5" />
                            <span>Applied {formatDistanceToNow(new Date(application.application_date))} ago</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Status Card */}
                    <div className="bg-white border rounded-xl p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div>
                        <h4 className="text-sm font-semibold text-gray-900 mb-1">Application Status</h4>
                        <span className={`inline-flex px-3 py-1 text-sm rounded-full font-semibold shadow-sm ${
                          application.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          application.status === 'accepted' ? 'bg-green-100 text-green-800' :
                          application.status === 'rejected' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        {application.viewed_by_recruiter ? (
                          <>
                            <FiEye className="w-5 h-5 text-green-500" />
                            <span className="text-green-700 font-medium">Viewed</span>
                            <span className="text-gray-500">{application.viewed_at ? formatDistanceToNow(new Date(application.viewed_at)) : ''} ago</span>
                          </>
                        ) : (
                          <>
                            <FiEyeOff className="w-5 h-5 text-gray-400" />
                            <span className="text-gray-500">Not viewed yet</span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Application Details Card */}
                    <div className="bg-gray-50 rounded-xl p-5 border">
                      <h4 className="text-base font-semibold text-gray-900 mb-4">Your Application</h4>
                      <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                        <div className="flex items-center">
                          <FiUser className="w-4 h-4 mr-2 text-gray-400" />
                          <div>
                            <dt className="text-xs text-gray-500">Full Name</dt>
                            <dd className="text-sm text-gray-900">{application.users?.name || <span className="italic text-gray-400">Unknown</span>}</dd>
                          </div>
                        </div>
                        <div className="flex items-center">
                          <FiMail className="w-4 h-4 mr-2 text-gray-400" />
                          <div>
                            <dt className="text-xs text-gray-500">Email</dt>
                            <dd className="text-sm text-gray-900">{application.users?.email || <span className="italic text-gray-400">Unknown</span>}</dd>
                          </div>
                        </div>
                        {application.linkedin_url && (
                          <div className="flex items-center">
                            <FiLinkedin className="w-4 h-4 mr-2 text-gray-400" />
                            <div>
                              <dt className="text-xs text-gray-500">LinkedIn</dt>
                              <dd className="text-sm">
                                <a 
                                  href={application.linkedin_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-600 hover:text-blue-800"
                                >
                                  {application.linkedin_url}
                                </a>
                              </dd>
                            </div>
                          </div>
                        )}
                        {application.resume_path && (
                          <div className="flex items-center">
                            <FiFileText className="w-4 h-4 mr-2 text-gray-400" />
                            <div>
                              <dt className="text-xs text-gray-500">Resume</dt>
                              <dd className="text-sm">
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => setIsResumePreviewOpen(true)}
                                    className="text-blue-600 hover:text-blue-800 flex items-center gap-1"
                                  >
                                    <FiFileText className="w-4 h-4" />
                                    <span>Preview Resume</span>
                                  </button>
                                  <span className="text-gray-400">|</span>
                                  <a 
                                    href={application.resume_path || '#'}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 hover:text-blue-800 flex items-center gap-1"
                                  >
                                    <FiFileText className="w-4 h-4" />
                                    <span>Download</span>
                                  </a>
                                </div>
                              </dd>
                            </div>
                          </div>
                        )}
                      </dl>
                      {application.cover_letter && (
                        <div className="mt-6">
                          <dt className="text-xs text-gray-500 mb-1">Cover Letter</dt>
                          <dd className="text-sm text-gray-700 whitespace-pre-wrap bg-white rounded p-3 border">
                            {application.cover_letter}
                          </dd>
                        </div>
                      )}
                    </div>

                    {/* Job Description Card */}
                    <div className="bg-white rounded-xl p-5 border">
                      <h4 className="text-base font-semibold text-gray-900 mb-2">Job Description</h4>
                      <p className="text-sm text-gray-700 whitespace-pre-wrap">
                        {application.jobpostings.description}
                      </p>
                      {application.jobpostings.requirements && (
                        <div className="mt-4">
                          <h5 className="text-sm font-semibold text-gray-900 mb-2">Requirements</h5>
                          <p className="text-sm text-gray-700 whitespace-pre-wrap">
                            {application.jobpostings.requirements}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>

      {/* Add Resume Preview Modal */}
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
                      src={`${application.resume_path || ''}#toolbar=0`}
                      className="w-full h-[80vh] rounded-lg border border-gray-200"
                      title="Resume Preview"
                    />
                  </div>
                  <div className="mt-4 flex justify-end gap-2">
                    <a
                      href={application.resume_path || '#'}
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
    </>
  );
} 