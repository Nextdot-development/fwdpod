/**
 * Four home page sections under the hero (src/components/marketing/HomeSections.tsx).
 * Copy word for word as approved; don't reword to fit a component rule.
 */
import type { Source } from '../components/seo/SourcesList';
import { POD_PAGES } from './pod-table';

export const HOME_STALL = {
  question: 'Why do enterprise AI projects stall?',
  answer:
    'Enterprises spent $37 billion on generative AI in 2025, up from $11.5 billion in 2024. Gartner expected at least 30% of generative AI projects to be abandoned after proof of concept by the end of 2025, and over 40% of agentic AI projects to be canceled by the end of 2027.',
  body: 'The gap is not models or budget. It is engineers who can wire AI into your systems, test it and keep it running.',
  sources: [
    { label: 'Menlo Ventures, 2025', url: 'https://menlovc.com/perspective/2025-the-state-of-generative-AI-in-the-enterprise/' },
    {
      label: 'Gartner, July 2024',
      url: 'https://www.gartner.com/en/newsroom/press-releases/2024-07-29-gartner-predicts-30-percent-of-generative-ai-projects-will-be-abandoned-after-proof-of-concept-by-end-of-2025',
    },
    {
      label: 'Gartner, June 2025',
      url: 'https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027',
    },
  ] satisfies Source[],
};

export const HOME_WHICH_POD = {
  heading: 'Which fwdpod pod should you start with?',
  columns: ['If you already have...', 'Start with'],
  rows: [
    { have: 'Copilot pilots and a use-case backlog, but nothing durable in production', start: 'Agent Development Pod', href: POD_PAGES.agentDevelopment },
    { have: 'AI that gives generic or wrong answers about your business', start: 'RAG and Knowledge Pod', href: POD_PAGES.ragAndKnowledge },
    { have: 'High call volumes and a contact centre to modernise', start: 'Voice AI Pod', href: POD_PAGES.voiceAi },
    { have: 'Risk, legal or audit teams blocking AI sign-off', start: 'Compliance AI Pod', href: POD_PAGES.complianceAi },
    { have: 'AI already live that needs monitoring and on-call support', start: 'LLMOps Pod', href: POD_PAGES.llmops },
    { have: 'One skill gap in an existing team', start: 'An individual specialist, hourly or full-time' },
  ] as { have: string; start: string; href?: string }[],
};

export const HOME_HOW_PODS_WORK = {
  heading: 'How does every fwdpod pod work?',
  points: [
    'Measured against outcomes agreed before day one, not hours logged.',
    'Eval-gated releases: test questions and pass thresholds decide what reaches production.',
    'Monitoring for quality, cost and latency from the first release.',
    'Your code, your cloud, your access rules. Full IP assignment and NDA for every engineer.',
    'A weekly written report to your sponsor.',
  ],
};

export const HOME_COMPARE = {
  heading: 'How does fwdpod compare with IT firms and talent marketplaces?',
  columns: ['Global IT firms', 'Talent marketplaces', 'fwdpod'],
  rows: [
    { label: 'Time to first engineer', values: ['6 to 10 weeks', 'Days', 'Profiles in 48 hours, start in about 2 weeks'] },
    { label: 'Who is accountable', values: ['Account manager', 'You', 'A named forward deployed engineer'] },
    { label: 'Unit of delivery', values: ['Large programme', 'Individual', '1 specialist or a 4 to 6 person pod'] },
    { label: 'Measured on', values: ['Milestones', 'Hours', 'Outcomes agreed up front'] },
    { label: 'Where engineers come from', values: ['Large shared bench', 'Open network', 'Our own AI Capability Center'] },
  ],
};
