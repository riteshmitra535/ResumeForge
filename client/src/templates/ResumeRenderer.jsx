import { getTemplate } from './registry.js';
import SingleColumnLayout from './SingleColumnLayout.jsx';
import SidebarLayout from './SidebarLayout.jsx';
import BannerLayout from './BannerLayout.jsx';

const LAYOUTS = {
  single: SingleColumnLayout,
  sidebar: SidebarLayout,
  banner: BannerLayout,
};

// The one component that turns resume data into a document.
// Phase 5 (PDF) will render this same component on a print-only page.
export default function ResumeRenderer({ resume, templateId = resume.templateId }) {
  const template = getTemplate(templateId);
  const Layout = LAYOUTS[template.layout];
  return <Layout resume={resume} theme={{ ...template.theme, accent: template.accent }} />;
}