import announcement from './announcement.md?raw';
import basicArticle from './basic-article.md?raw';
import faq from './faq.md?raw';
import howToGuide from './how-to-guide.md?raw';
import meetingNotes from './meeting-notes.md?raw';
import onboarding from './onboarding.md?raw';
import policyProcedure from './policy-procedure.md?raw';
import referenceGlossary from './reference-glossary.md?raw';
import releaseNotes from './release-notes.md?raw';
import troubleshootingGuide from './troubleshooting-guide.md?raw';

export interface ArticleTemplate {
  id: string;
  label: string;
  content: string;
}

export const ARTICLE_TEMPLATES: ArticleTemplate[] = [
  { id: 'basic-article', label: 'Basic Article', content: basicArticle },
  { id: 'how-to-guide', label: 'How-To Guide', content: howToGuide },
  { id: 'troubleshooting-guide', label: 'Troubleshooting Guide', content: troubleshootingGuide },
  { id: 'faq', label: 'FAQ', content: faq },
  { id: 'reference-glossary', label: 'Reference / Glossary', content: referenceGlossary },
  { id: 'policy-procedure', label: 'Policy / Procedure', content: policyProcedure },
  { id: 'release-notes', label: 'Release Notes', content: releaseNotes },
  { id: 'announcement', label: 'Announcement', content: announcement },
  { id: 'onboarding', label: 'Onboarding', content: onboarding },
  { id: 'meeting-notes', label: 'Meeting Notes', content: meetingNotes }
];
