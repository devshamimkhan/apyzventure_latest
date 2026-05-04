import HomePageClient from '@/components/HomePageClient';
import dbConnect from '@/lib/db';
import { normalizeHomePageContent } from '@/lib/home-page-content';
import Blog from '@/models/Blog';
import '@/models/BlogCategory';
import '@/models/BlogTag';
import CMSPage from '@/models/CMSPage';
import InvestorSuccessStory from '@/models/InvestorSuccessStory';
import Project from '@/models/Project';
import '@/models/User';

function toPlain(value) {
  return JSON.parse(JSON.stringify(value));
}

async function getHomeContent() {
  const page = await CMSPage.findOne({ pageKey: 'home' }).lean();
  return normalizeHomePageContent(page?.content);
}

async function getHomeProjects() {
  const projects = await Project.find({ status: 'Active' })
    .sort({ createdAt: -1 })
    .limit(3)
    .lean();

  return toPlain(projects);
}

async function getHomeBlogs() {
  const blogs = await Blog.find({ status: 'published' })
    .sort({ publishDate: -1, createdAt: -1 })
    .limit(3)
    .populate('categories', 'name')
    .populate('author', 'name')
    .lean();

  return toPlain(blogs);
}

async function getInvestorSuccessStories() {
  const stories = await InvestorSuccessStory.find({ status: 'published' })
    .sort({ sortOrder: 1, createdAt: -1 })
    .limit(12)
    .lean();

  return toPlain(stories);
}

export default async function FrontendHomePage() {
  await dbConnect();

  const [content, projects, blogs, successStories] = await Promise.all([
    getHomeContent(),
    getHomeProjects(),
    getHomeBlogs(),
    getInvestorSuccessStories(),
  ]);

  return <HomePageClient content={content} projects={projects} blogs={blogs} successStories={successStories} />;
}
