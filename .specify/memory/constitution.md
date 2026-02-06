# Physical AI & Humanoid Robotics Textbook Constitution

<!--
Sync Impact Report:
Version: 1.0.0 (Initial constitution)
Changes:
  - Initial creation for Docusaurus-based technical textbook project
  - Defined 7 core principles for technical documentation
  - Established content quality and validation standards
  - Set deployment and tooling requirements

Templates Status:
  ✅ spec-template.md - Reviewed, compatible (user stories map to module chapters)
  ✅ plan-template.md - Reviewed, compatible (technical context applies to Docusaurus setup)
  ✅ tasks-template.md - Reviewed, compatible (phases map to content creation workflow)

Follow-up TODOs: None
-->

## Core Principles

### I. Citation-First (NON-NEGOTIABLE)

Every technical claim, algorithm, formula, or architectural pattern MUST include a citation to authoritative sources. Citations must follow academic standards with author, title, publication, year, and URL/DOI where available.

**Rationale**: Technical accuracy is paramount in educational content. Citations enable readers to verify claims, explore topics deeper, and ensure content remains trustworthy and academically rigorous.

**Requirements**:
- Primary sources (research papers, official documentation) preferred over secondary sources
- Each module MUST maintain a references section with full bibliographic entries
- In-text citations use numbered references [1] or author-year format
- No unsourced technical claims in published content

### II. Validation-Required

All code examples, commands, configurations, and technical procedures MUST be validated through execution before publication. Validation includes successful compilation, execution, and expected output verification.

**Rationale**: Broken examples erode trust and waste reader time. Validated content ensures readers can reproduce results and learn effectively.

**Requirements**:
- Code snippets MUST be tested in target environments (ROS 2, Gazebo, Isaac Sim, etc.)
- Installation procedures MUST be verified on clean systems
- Version-specific dependencies MUST be documented
- Validation logs or test outputs MUST be retained in project documentation

### III. Minimal Scope

The project scope is strictly limited to the Docusaurus-based textbook. No backend services, no interactive simulations, no agent frameworks beyond what is required for content generation.

**Rationale**: Scope creep dilutes focus and delays delivery. A well-executed textbook delivers more value than a poorly-executed platform.

**Non-Goals**:
- Interactive simulation environments embedded in the book
- User authentication or personalization features
- Backend APIs or databases
- Custom JavaScript frameworks beyond Docusaurus plugins
- Mobile applications

### IV. Docusaurus-Native

All features, navigation, styling, and content organization MUST use Docusaurus native capabilities. Custom implementations are only permitted when Docusaurus lacks the required functionality AND the feature is essential.

**Rationale**: Docusaurus provides battle-tested documentation patterns. Custom code increases maintenance burden and breaks on upgrades.

**Requirements**:
- Use Docusaurus sidebar configuration for navigation
- Use Docusaurus MDX for content authoring
- Use official Docusaurus plugins for search, versioning, and themes
- Document any custom plugins with justification and maintenance plan
- Consult context7 MCP server for Docusaurus best practices before custom solutions

### V. Module Independence

Each of the four modules (ROS 2, Digital Twin, Isaac, VLA) MUST be independently readable. Readers should be able to start with any module if they have prerequisite knowledge.

**Rationale**: Readers have diverse backgrounds and learning paths. Module independence maximizes accessibility and enables non-linear learning.

**Requirements**:
- Each module MUST include a "Prerequisites" section listing required knowledge
- Cross-module references MUST be explicit links, not assumptions
- Shared concepts (e.g., coordinate frames, transforms) MUST be documented in a common glossary
- Each module MUST be testable independently

### VI. Progressive Complexity

Content within each module MUST progress from fundamental concepts to advanced applications. Each chapter builds on previous chapters within the same module.

**Rationale**: Cognitive load management is essential for learning. Progressive complexity prevents overwhelming readers and ensures solid foundations.

**Requirements**:
- Chapters ordered by dependency (fundamentals → applications)
- Each chapter MUST state learning objectives at the start
- Complex topics MUST be introduced with motivating examples
- Capstone projects MUST integrate concepts from the entire module

### VII. Deployment Simplicity

The textbook MUST deploy to GitHub Pages with a single command. Build and deployment processes MUST be automated, documented, and reproducible.

**Rationale**: Complex deployment processes create barriers to updates and contributions. Simple deployment enables rapid iteration and community contributions.

**Requirements**:
- GitHub Actions workflow for automated deployment
- Local preview with `npm start` or equivalent
- Build process MUST complete in under 5 minutes
- Deployment MUST be idempotent (safe to re-run)
- Rollback procedure MUST be documented

## Content Quality Standards

### Technical Accuracy

- All technical content MUST be reviewed by subject matter experts or validated against official documentation
- Version numbers MUST be specified for all software, libraries, and frameworks
- Deprecated features MUST be clearly marked with migration guidance
- Breaking changes between versions MUST be documented

### Writing Standards

- Use clear, concise technical prose (avoid marketing language)
- Define acronyms on first use in each module
- Use consistent terminology throughout (maintain a glossary)
- Code examples MUST include comments explaining non-obvious logic
- Diagrams MUST include alt text for accessibility

### Accessibility

- All images MUST have descriptive alt text
- Color MUST NOT be the only means of conveying information
- Code examples MUST be keyboard-navigable
- Heading hierarchy MUST be semantic (no skipped levels)
- Contrast ratios MUST meet WCAG AA standards

## Documentation Architecture

### Required Pages

1. **Home Page**: Project overview, learning path, prerequisites
2. **Module Landing Pages** (4): Module overview, chapter list, learning objectives
3. **Chapter Pages** (variable per module): Content, examples, exercises
4. **References Page**: Consolidated bibliography for all modules
5. **Glossary**: Definitions of technical terms and acronyms
6. **Index**: Searchable topic index (Docusaurus search plugin)

### Sidebar Structure

```
Home
├── Module 1: ROS 2 (The Robotic Nervous System)
│   ├── Chapter 1.1: Nodes, Topics, Services
│   ├── Chapter 1.2: Python Agents with rclpy
│   └── Chapter 1.3: URDF for Humanoid Robots
├── Module 2: Digital Twin (Gazebo & Unity)
│   ├── Chapter 2.1: Physics Simulation Fundamentals
│   ├── Chapter 2.2: Gazebo Physics Engine
│   ├── Chapter 2.3: Unity Rendering & HRI
│   └── Chapter 2.4: Sensor Simulation
├── Module 3: AI-Robot Brain (NVIDIA Isaac)
│   ├── Chapter 3.1: Isaac Sim & Synthetic Data
│   ├── Chapter 3.2: Isaac ROS Perception
│   └── Chapter 3.3: Nav2 for Bipedal Navigation
├── Module 4: Vision-Language-Action (VLA)
│   ├── Chapter 4.1: Voice Commands with Whisper
│   ├── Chapter 4.2: LLM Cognitive Planning
│   └── Chapter 4.3: Capstone Integration Project
├── References
├── Glossary
└── Index
```

### Content Layout Strategy

- **Chapter Structure**: Introduction → Concepts → Examples → Exercises → Summary → References
- **Code Examples**: Inline for short snippets, separate files for complete programs
- **Diagrams**: SVG preferred for scalability, PNG for screenshots
- **Navigation**: Previous/Next chapter links, breadcrumbs, table of contents

## Tooling Requirements

### Minimal Toolchain

- **Node.js**: v18+ (LTS)
- **npm**: v9+ (or yarn/pnpm equivalent)
- **Docusaurus**: v3.x (latest stable)
- **Git**: For version control and GitHub Pages deployment
- **Markdown/MDX**: For content authoring

### Optional Tools

- **Prettier**: For consistent Markdown formatting
- **Vale**: For prose linting (technical writing style)
- **Lighthouse**: For accessibility and performance audits

### Prohibited Tools

- Custom static site generators (use Docusaurus)
- Backend frameworks (Express, Flask, etc.)
- Databases (PostgreSQL, MongoDB, etc.)
- Authentication services (Auth0, Firebase Auth, etc.)

## Build & Deployment

### Local Development

```bash
npm install          # Install dependencies
npm start            # Start development server (localhost:3000)
npm run build        # Production build
npm run serve        # Preview production build
```

### GitHub Pages Deployment

- **Trigger**: Push to `main` branch or manual workflow dispatch
- **Build**: GitHub Actions runs `npm run build`
- **Deploy**: Built artifacts pushed to `gh-pages` branch
- **URL**: `https://github.com/Ghaniya08/Physical-and-Humanoid-Book`
- **Custom Domain**: Optional, configured via CNAME file

### Deployment Checklist

- [ ] All links validated (no 404s)
- [ ] All images load correctly
- [ ] Search functionality works
- [ ] Mobile responsive layout verified
- [ ] Lighthouse score >90 for accessibility
- [ ] Build completes without warnings

## Governance

### Amendment Process

1. Propose amendment via GitHub issue with rationale
2. Discuss tradeoffs and alternatives
3. Update constitution with version bump (see versioning rules below)
4. Update dependent templates (spec, plan, tasks) for consistency
5. Document changes in Sync Impact Report (HTML comment at top of file)
6. Commit with message: `docs: amend constitution to vX.Y.Z (brief description)`

### Versioning Rules

- **MAJOR (X.0.0)**: Backward-incompatible changes (e.g., removing a core principle, changing project scope)
- **MINOR (X.Y.0)**: New principles added, significant expansions to existing principles
- **PATCH (X.Y.Z)**: Clarifications, wording improvements, typo fixes

### Compliance Review

- All feature specifications MUST reference relevant constitution principles
- All implementation plans MUST include a "Constitution Check" section
- All pull requests MUST verify compliance with citation and validation requirements
- Quarterly review of constitution effectiveness and adherence

### Conflict Resolution

- Constitution supersedes all other project documentation
- When principles conflict, prioritize in order: Citation-First → Validation-Required → Minimal Scope → others
- Unresolvable conflicts escalate to project maintainers for amendment consideration

**Version**: 1.0.0 | **Ratified**: 2026-02-03 | **Last Amended**: 2026-02-03
