<span className="flex items-center gap-1">
  <FiDollarSign className="w-4 h-4 text-gray-400" />
  {typeof job.salary_min === 'number' && typeof job.salary_max === 'number'
    ? `$${job.salary_min.toLocaleString()} - $${job.salary_max.toLocaleString()}`
    : 'N/A'}
</span> 