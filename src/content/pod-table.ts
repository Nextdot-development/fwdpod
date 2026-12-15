/**
 * The pod comparison table on /our-solutions (src/components/PodTable.tsx).
 * Copy word for word as approved. "[[...]]" marks a missing fact: it is never
 * published, and the build fails if a shown cell still contains one.
 */

export const POD_TABLE_SETTINGS = {
  /**
   * Show the "First live release" column. Off until every pod has a real
   * number of weeks in place of [[weeks]]. When off, the column is left out of
   * the HTML entirely (not hidden with CSS).
   */
  showFirstLiveRelease: false,
};

export interface PodTableRow {
  pod: string;
  /** The pod's page. No link when absent. */
  href?: string;
  people: string;
  startHereIf: string;
  firstLiveRelease: string;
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
    href: '/solutions/ai-agents',
    people: '5',
    startHereIf: 'Copilot pilots and an approved backlog, nothing in production',
    firstLiveRelease: '[[weeks]]',
    fullProduction: '10 to 14 weeks',
    measuredAgainst: 'Tasks completed without hand-off, cycle time',
  },
  {
    pod: 'RAG and Knowledge',
    href: '/solutions/rag',
    people: '4',
    startHereIf: 'AI that answers wrongly about your business',
    firstLiveRelease: '[[weeks]]',
    fullProduction: '8 to 12 weeks',
    measuredAgainst: 'Answer accuracy on your test questions, cost per query',
  },
  {
    pod: 'Voice AI',
    href: '/solutions/voice-ai',
    people: '5',
    startHereIf: 'High call volumes, a contact centre or booking line',
    firstLiveRelease: '[[weeks]]',
    fullProduction: '8 to 12 weeks',
    measuredAgainst: 'Calls resolved end to end, handling time',
  },
  {
    pod: 'Compliance AI',
    href: '/solutions/ai-compliance',
    people: '6',
    startHereIf: 'Risk, legal or audit blocking AI sign-off',
    firstLiveRelease: '[[weeks]]',
    fullProduction: '12 to 16 weeks',
    measuredAgainst: 'Audit findings closed, data-leak tests passed',
  },
  {
    pod: 'LLMOps',
    href: '/solutions/llmops',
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
