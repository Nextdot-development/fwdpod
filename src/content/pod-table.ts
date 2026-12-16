/**
 * The pod comparison table on /our-solutions (src/components/PodTable.tsx).
 * Copy word for word as approved. null marks a missing fact (not "[[...]]": this
 * file is part of the public JavaScript). The build fails if a shown cell has one.
 */

export const POD_TABLE_SETTINGS = {
  /**
   * Show the "First live release" column. Off until every pod has a real
   * number of weeks in place of null. When off, the column is left out of
   * the HTML entirely (not hidden with CSS).
   */
  showFirstLiveRelease: false,
};

/** Each pod's page. The /our-solutions pod table and the home page table both link here. */
export const POD_PAGES = {
  agentDevelopment: '/solutions/ai-agents',
  ragAndKnowledge: '/solutions/rag',
  voiceAi: '/solutions/voice-ai',
  complianceAi: '/solutions/ai-compliance',
  llmops: '/solutions/llmops',
};

export interface PodTableRow {
  pod: string;
  /** The pod's page. No link when absent. */
  href?: string;
  people: string;
  startHereIf: string;
  /** Null while the number of weeks is missing. */
  firstLiveRelease: string | null;
  fullProduction: string;
  measuredAgainst: string;
}

export const POD_TABLE_HEADINGS = {
  pod: 'Pod',
  people: 'People',
  startHereIf: 'Start here if you already have...',
  firstLiveRelease: 'First live release',
  fullProduction: 'Full production',
  measuredAgainst: 'Measured against',
};

export const POD_TABLE_ROWS: PodTableRow[] = [
  {
    pod: 'Agent Development',
    href: POD_PAGES.agentDevelopment,
    people: '5',
    startHereIf: 'Copilot pilots and an approved backlog, nothing in production',
    firstLiveRelease: null,
    fullProduction: '10 to 14 weeks',
    measuredAgainst: 'Tasks completed without hand-off, cycle time',
  },
  {
    pod: 'RAG and Knowledge',
    href: POD_PAGES.ragAndKnowledge,
    people: '4',
    startHereIf: 'AI that answers wrongly about your business',
    firstLiveRelease: null,
    fullProduction: '8 to 12 weeks',
    measuredAgainst: 'Answer accuracy on your test questions, cost per query',
  },
  {
    pod: 'Voice AI',
    href: POD_PAGES.voiceAi,
    people: '5',
    startHereIf: 'High call volumes, a contact centre or booking line',
    firstLiveRelease: null,
    fullProduction: '8 to 12 weeks',
    measuredAgainst: 'Calls resolved end to end, handling time',
  },
  {
    pod: 'Compliance AI',
    href: POD_PAGES.complianceAi,
    people: '6',
    startHereIf: 'Risk, legal or audit blocking AI sign-off',
    firstLiveRelease: null,
    fullProduction: '12 to 16 weeks',
    measuredAgainst: 'Audit findings closed, data-leak tests passed',
  },
  {
    pod: 'LLMOps',
    href: POD_PAGES.llmops,
    people: '3 to 4',
    startHereIf: 'AI already live that needs running',
    firstLiveRelease: 'Week 1 handover',
    fullProduction: 'Ongoing, monthly retainer',
    measuredAgainst: 'Uptime, cost per request',
  },
  {
    pod: 'Custom',
    people: '4 to 6',
    startHereIf: 'A mix of the above',
    firstLiveRelease: 'Scoped together',
    fullProduction: 'Scoped together',
    measuredAgainst: 'Agreed before start',
  },
];
