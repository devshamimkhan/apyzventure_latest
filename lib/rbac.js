export const ADMIN_MODULE_KEYS = {
  DASHBOARD: 'dashboard',
  PROJECTS: 'projects',
  INVESTMENTS: 'investments',
  INVESTORS: 'investors',
  PROFIT_DISBURSEMENT: 'profit-disbursement',
  INVESTMENT_DISBURSEMENT: 'investment-disbursement',
  REPORTS: 'reports',
  MEDIA: 'media',
  BLOG: 'blog',
  NEWSLETTER_SUBSCRIBERS: 'newsletter-subscribers',
  INVESTOR_SUCCESS_STORIES: 'investor-success-stories',
  JOBS: 'jobs',
  CMS: 'cms',
  SETTINGS: 'settings',
};

const AUTHOR_ALLOWED_MODULES = new Set([
  ADMIN_MODULE_KEYS.PROJECTS,
  ADMIN_MODULE_KEYS.MEDIA,
  ADMIN_MODULE_KEYS.BLOG,
  ADMIN_MODULE_KEYS.NEWSLETTER_SUBSCRIBERS,
  ADMIN_MODULE_KEYS.INVESTOR_SUCCESS_STORIES,
  ADMIN_MODULE_KEYS.JOBS,
  ADMIN_MODULE_KEYS.CMS,
]);

export function canAccessAdminModule(role, moduleKey) {
  if (role === 'Admin') return true;
  if (role === 'Manager') return moduleKey !== ADMIN_MODULE_KEYS.SETTINGS;
  if (role === 'Author') return AUTHOR_ALLOWED_MODULES.has(moduleKey);
  return false;
}

export function getDefaultAdminPath(role) {
  if (role === 'Author') return '/admin/projects';
  return '/admin/dashboard';
}

export function getAdminModuleByPath(pathname) {
  const path = String(pathname || '');
  if (path === '/admin' || path === '/admin/dashboard' || path.startsWith('/admin/dashboard/')) return ADMIN_MODULE_KEYS.DASHBOARD;
  if (path.startsWith('/admin/projects')) return ADMIN_MODULE_KEYS.PROJECTS;
  if (path.startsWith('/admin/investments')) return ADMIN_MODULE_KEYS.INVESTMENTS;
  if (path.startsWith('/admin/investors')) return ADMIN_MODULE_KEYS.INVESTORS;
  if (path.startsWith('/admin/profit-disbursement')) return ADMIN_MODULE_KEYS.PROFIT_DISBURSEMENT;
  if (path.startsWith('/admin/investment-disbursement')) return ADMIN_MODULE_KEYS.INVESTMENT_DISBURSEMENT;
  if (path.startsWith('/admin/reports')) return ADMIN_MODULE_KEYS.REPORTS;
  if (path.startsWith('/admin/media')) return ADMIN_MODULE_KEYS.MEDIA;
  if (path.startsWith('/admin/blog')) return ADMIN_MODULE_KEYS.BLOG;
  if (path.startsWith('/admin/newsletter-subscribers')) return ADMIN_MODULE_KEYS.NEWSLETTER_SUBSCRIBERS;
  if (path.startsWith('/admin/investor-success-stories')) return ADMIN_MODULE_KEYS.INVESTOR_SUCCESS_STORIES;
  if (path.startsWith('/admin/jobs')) return ADMIN_MODULE_KEYS.JOBS;
  if (path.startsWith('/admin/cms')) return ADMIN_MODULE_KEYS.CMS;
  if (path.startsWith('/admin/settings')) return ADMIN_MODULE_KEYS.SETTINGS;
  return ADMIN_MODULE_KEYS.DASHBOARD;
}
