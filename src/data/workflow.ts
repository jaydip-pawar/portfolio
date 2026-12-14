export interface WorkflowStage {
  step: string;
  id: string;
  title: string;
  owner: 'Engineer' | 'AI-Assisted' | 'Engineer Gate';
  summary: string;
  concretePractice: string;
  artifact: string;
}

export const AI_WORKFLOW = {
  eyebrow: 'AI-ASSISTED ENGINEERING',
  heading: 'AI accelerates the draft. Engineering judgement owns the release.',
  subheading:
    'I integrate AI workflows daily for research, scaffolding, and refactoring acceleration — inside strict architectural boundaries, automated tests, and real-device profiling that I direct and sign off myself.',
  confirmedCapabilities: [
    'Workflow automation & validation tooling',
    'Structured scaffolding & refactoring',
    'Cross-checking & edge-case research',
    'Automated testing & device profiling',
  ],
  stages: [
    {
      step: '01',
      id: 'idea',
      title: 'Problem & Constraints',
      owner: 'Engineer',
      summary: 'Define the user need, threat model, frame-time budget, and platform rules before writing a single prompt or line of code.',
      concretePractice: 'Explicitly locking down security boundaries, OS background limits, and data privacy upfront.',
      artifact: 'Invariant Spec',
    },
    {
      step: '02',
      id: 'plan',
      title: 'Architecture & Boundaries',
      owner: 'Engineer',
      summary: 'Design Clean + DDD modules, database schemas, migration paths, and native channel contracts first.',
      concretePractice: 'Keeping pure domain logic decoupled from UI so unit tests run fast without emulators.',
      artifact: 'Architecture Contract',
    },
    {
      step: '03',
      id: 'generate',
      title: 'AI Scaffolding & Research',
      owner: 'AI-Assisted',
      summary: 'Use AI engineering workflows to generate boilerplate, investigate platform edge cases, and speed up repetitive refactors.',
      concretePractice: 'Accelerating mapper generation, test scaffolding, and multi-option feasibility comparisons.',
      artifact: 'Scoped Draft Diff',
    },
    {
      step: '04',
      id: 'review',
      title: 'Line-by-Line Engineering Audit',
      owner: 'Engineer Gate',
      summary: 'Review every generated change critically for race conditions, memory leaks, lifecycle traps, and silent regressions.',
      concretePractice: 'Catching subtle mobile & OS issues that automated generation overlooks.',
      artifact: 'Reviewed PR',
    },
    {
      step: '05',
      id: 'verify',
      title: 'Testing & Device Profiling',
      owner: 'Engineer Gate',
      summary: 'Validate against automated unit/widget suites, architecture linters, and real-device frame-time & memory traces.',
      concretePractice: 'Treating green tests and real hardware behavior as the only acceptable bar.',
      artifact: 'Verified Build',
    },
    {
      step: '06',
      id: 'release',
      title: 'Automated Release Pipeline',
      owner: 'Engineer',
      summary: 'Ship through repeatable CI/CD pipelines with versioned schemas and clean rollback discipline.',
      concretePractice: 'Zero manual unrepeatable release builds across web, Android, and iOS.',
      artifact: 'Production Release',
    },
  ] as WorkflowStage[],
} as const;
