# Citation Format Contract

**Feature**: 001-robotics-textbook
**Created**: 2026-02-03
**Purpose**: Define standards for citations and bibliographic references

## Overview

All technical claims, algorithms, formulas, and architectural patterns MUST include citations to authoritative sources. This contract defines the citation format, component usage, and bibliography standards.

## Citation Component

### Installation

The Citation component is located at `src/components/Citation.js` and must be imported in MDX files.

### Component Code

```jsx
// src/components/Citation.js
import React from 'react';

export default function Citation({ id }) {
  return (
    <sup>
      <a href={`#ref-${id}`} id={`cite-${id}`} className="citation-link">
        [{id}]
      </a>
    </sup>
  );
}

export function Bibliography({ references }) {
  return (
    <div className="bibliography">
      <h2>References</h2>
      <ol>
        {references.map((ref) => (
          <li key={ref.id} id={`ref-${ref.id}`}>
            <a href={`#cite-${ref.id}`} className="back-ref">↑</a>{' '}
            {formatReference(ref)}
          </li>
        ))}
      </ol>
    </div>
  );
}

function formatReference(ref) {
  const authors = ref.authors.join(', ');
  const year = ref.year;
  const title = ref.title;

  switch (ref.type) {
    case 'paper':
      return (
        <>
          {authors} ({year}). <em>{title}</em>. {ref.publication}.
          {ref.doi && (
            <> DOI: <a href={`https://doi.org/${ref.doi}`}>{ref.doi}</a></>
          )}
          {!ref.doi && ref.url && (
            <> <a href={ref.url}>Link</a></>
          )}
        </>
      );

    case 'documentation':
      return (
        <>
          {authors} ({year}). <em>{title}</em>.
          {ref.url && <> <a href={ref.url}>Link</a></>}
          {ref.accessed_date && <> (accessed {ref.accessed_date})</>}
        </>
      );

    case 'book':
      return (
        <>
          {authors} ({year}). <em>{title}</em>. {ref.publisher}.
          {ref.isbn && <> ISBN: {ref.isbn}</>}
        </>
      );

    case 'website':
      return (
        <>
          {authors} ({year}). <em>{title}</em>.
          {ref.url && <> <a href={ref.url}>{ref.url}</a></>}
          {ref.accessed_date && <> (accessed {ref.accessed_date})</>}
        </>
      );

    default:
      return `${authors} (${year}). ${title}.`;
  }
}
```

### CSS Styling

```css
/* src/css/custom.css */

/* Citation links */
.citation-link {
  text-decoration: none;
  color: var(--ifm-color-primary);
  font-weight: 500;
}

.citation-link:hover {
  text-decoration: underline;
}

/* Bibliography section */
.bibliography {
  margin-top: 3rem;
  padding-top: 2rem;
  border-top: 2px solid var(--ifm-color-emphasis-300);
}

.bibliography h2 {
  font-size: 1.5rem;
  margin-bottom: 1.5rem;
}

.bibliography ol {
  font-size: 0.9rem;
  line-height: 1.8;
  padding-left: 2rem;
}

.bibliography li {
  margin-bottom: 1rem;
}

.back-ref {
  text-decoration: none;
  color: var(--ifm-color-primary);
  margin-right: 0.5rem;
  font-weight: bold;
}

.back-ref:hover {
  text-decoration: underline;
}

/* Dark mode adjustments */
[data-theme='dark'] .bibliography {
  border-top-color: var(--ifm-color-emphasis-200);
}
```

## Usage in Chapters

### Inline Citations

**Import Statement** (at top of MDX file):
```mdx
import Citation from '@site/src/components/Citation';
```

**In-Text Usage**:
```mdx
According to recent research<Citation id="1" />, ROS 2 provides
improved real-time performance<Citation id="2" /> compared to ROS 1.
The publish-subscribe pattern<Citation id="3" /> enables scalable
communication between nodes.
```

**Rendered Output**:
> According to recent research[1], ROS 2 provides improved real-time performance[2] compared to ROS 1. The publish-subscribe pattern[3] enables scalable communication between nodes.

### Bibliography Section

**Import Statement** (at top of MDX file):
```mdx
import { Bibliography } from '@site/src/components/Citation';
```

**Usage** (at end of chapter):
```mdx
## References

<Bibliography references={[
  {
    id: "1",
    type: "paper",
    authors: ["Macenski, S.", "Foote, T.", "Gerkey, B.", "Lalancette, C.", "Woodall, W."],
    year: 2022,
    title: "Robot Operating System 2: Design, Architecture, and Uses In The Wild",
    publication: "Science Robotics, Vol. 7, Issue 66",
    doi: "10.1126/scirobotics.abm6074",
    url: "https://doi.org/10.1126/scirobotics.abm6074"
  },
  {
    id: "2",
    type: "documentation",
    authors: ["Open Robotics"],
    year: 2024,
    title: "ROS 2 Documentation: Real-Time Programming",
    url: "https://docs.ros.org/en/rolling/Tutorials/Real-Time-Programming.html",
    accessed_date: "2026-02-03"
  },
  {
    id: "3",
    type: "book",
    authors: ["Gamma, E.", "Helm, R.", "Johnson, R.", "Vlissides, J."],
    year: 1994,
    title: "Design Patterns: Elements of Reusable Object-Oriented Software",
    publisher: "Addison-Wesley",
    isbn: "0-201-63361-2"
  }
]} />
```

## Reference Types and Required Fields

### Research Paper

**Type**: `"paper"`

**Required Fields**:
- `id` (string): Unique identifier within chapter
- `type` (string): "paper"
- `authors` (array): Author names in order
- `year` (integer): Publication year
- `title` (string): Full paper title
- `publication` (string): Journal/conference name and details
- `doi` (string): Digital Object Identifier (preferred)
- `url` (string): Direct link (if no DOI)

**Example**:
```javascript
{
  id: "1",
  type: "paper",
  authors: ["Smith, J.", "Doe, A."],
  year: 2023,
  title: "Advances in Humanoid Robot Navigation",
  publication: "IEEE Transactions on Robotics, Vol. 39, No. 2, pp. 123-145",
  doi: "10.1109/TRO.2023.1234567",
  url: "https://doi.org/10.1109/TRO.2023.1234567"
}
```

### Official Documentation

**Type**: `"documentation"`

**Required Fields**:
- `id` (string): Unique identifier
- `type` (string): "documentation"
- `authors` (array): Organization or author names
- `year` (integer): Publication or last updated year
- `title` (string): Document title
- `url` (string): Direct link to documentation
- `accessed_date` (string): Date accessed (YYYY-MM-DD format)

**Example**:
```javascript
{
  id: "2",
  type: "documentation",
  authors: ["NVIDIA Corporation"],
  year: 2024,
  title: "Isaac Sim Documentation: Physics Simulation",
  url: "https://docs.omniverse.nvidia.com/isaacsim/latest/physics.html",
  accessed_date: "2026-02-03"
}
```

### Book

**Type**: `"book"`

**Required Fields**:
- `id` (string): Unique identifier
- `type` (string): "book"
- `authors` (array): Author names
- `year` (integer): Publication year
- `title` (string): Book title
- `publisher` (string): Publisher name
- `isbn` (string): ISBN number (optional but recommended)

**Example**:
```javascript
{
  id: "3",
  type: "book",
  authors: ["Craig, J.J."],
  year: 2017,
  title: "Introduction to Robotics: Mechanics and Control",
  publisher: "Pearson Education",
  isbn: "978-0133489798"
}
```

### Website

**Type**: `"website"`

**Required Fields**:
- `id` (string): Unique identifier
- `type` (string): "website"
- `authors` (array): Author or organization names
- `year` (integer): Publication year
- `title` (string): Page title
- `url` (string): Full URL
- `accessed_date` (string): Date accessed (YYYY-MM-DD)

**Example**:
```javascript
{
  id: "4",
  type: "website",
  authors: ["ROS Discourse Community"],
  year: 2024,
  title: "Best Practices for ROS 2 Node Design",
  url: "https://discourse.ros.org/t/best-practices/12345",
  accessed_date: "2026-02-03"
}
```

## Citation Best Practices

### When to Cite

**MUST cite**:
- Technical claims about performance, capabilities, or behavior
- Algorithms and mathematical formulas
- Architectural patterns and design decisions
- Statistics and quantitative data
- Direct quotes or paraphrased content
- Software version requirements and specifications

**Examples requiring citations**:
- "ROS 2 uses DDS for communication" → cite ROS 2 documentation
- "Nav2 implements the A* path planning algorithm" → cite Nav2 docs or A* paper
- "Gazebo supports ODE, Bullet, and Simbody physics engines" → cite Gazebo docs
- "The transformer model achieved 95% accuracy" → cite research paper

**Does NOT require citation**:
- Common knowledge in the field
- Your own original examples and code
- General explanations of concepts
- Instructions for exercises

### Citation Placement

**Inline citations** should appear:
- Immediately after the claim: "ROS 2 uses DDS<Citation id="1" />."
- Before punctuation: "...improved performance<Citation id="2" />."
- After each distinct claim, not just at paragraph end

**Multiple citations**:
```mdx
ROS 2 supports multiple DDS implementations<Citation id="1" /><Citation id="2" /><Citation id="3" />.
```

### Citation Numbering

- Number citations sequentially within each chapter (1, 2, 3, ...)
- Reset numbering for each chapter (don't continue across chapters)
- Use numeric IDs as strings: `id: "1"`, `id: "2"`, etc.
- Keep numbering consistent with order of first appearance

### Source Quality

**Preferred sources** (in order):
1. Official documentation (ROS 2, Gazebo, NVIDIA, etc.)
2. Peer-reviewed research papers
3. Technical books from reputable publishers
4. Official tutorials and guides
5. Reputable technical blogs and articles

**Avoid**:
- Wikipedia (use primary sources instead)
- Outdated documentation (check publication date)
- Unverified blog posts or forums
- Broken or inaccessible links

### DOI vs URL

- **Always prefer DOI** for academic papers (persistent identifier)
- Use DOI format: `doi: "10.1126/scirobotics.abm6074"`
- Include URL as fallback: `url: "https://doi.org/10.1126/scirobotics.abm6074"`
- For documentation, use direct URL to specific page (not homepage)

### Accessed Dates

- Required for documentation and websites (content may change)
- Format: YYYY-MM-DD (e.g., "2026-02-03")
- Not required for papers with DOI (permanent)
- Update if content is re-verified

## Consolidated References Page

In addition to chapter-specific references, maintain a consolidated references page at `docs/references.md`.

**Structure**:
```markdown
# References

This page contains all citations used throughout the textbook, organized by module.

## Module 1: ROS 2 Fundamentals

### Chapter 1: Nodes, Topics, and Services

<Bibliography references={[...]} />

### Chapter 2: Python Programming with rclpy

<Bibliography references={[...]} />

## Module 2: Digital Twin Simulation

[Continue for all modules and chapters]
```

## Validation Checklist

Before committing a chapter with citations:

- [ ] All technical claims have citations
- [ ] Citation IDs are unique within chapter
- [ ] Citation IDs are sequential (1, 2, 3, ...)
- [ ] All citations have required fields for their type
- [ ] DOI used for papers (when available)
- [ ] URLs are valid and accessible
- [ ] Accessed dates provided for documentation/websites
- [ ] Bibliography section at end of chapter
- [ ] Citation component imported at top of file
- [ ] Bibliography component imported at top of file
- [ ] No broken citation links (all IDs match)

## Example Complete Chapter with Citations

```mdx
---
sidebar_position: 1
sidebar_label: "Nodes & Topics"
title: "Chapter 1: ROS 2 Nodes, Topics, and Services"
description: "Learn the fundamental communication patterns in ROS 2"
---

import Citation from '@site/src/components/Citation';
import { Bibliography } from '@site/src/components/Citation';

# Chapter 1: ROS 2 Nodes, Topics, and Services

## Introduction

Robot Operating System 2 (ROS 2) is a middleware framework that provides
communication infrastructure for robotic applications<Citation id="1" />.
Unlike its predecessor ROS 1, ROS 2 uses the Data Distribution Service (DDS)
standard for inter-process communication<Citation id="2" />, enabling
improved real-time performance and security.

[Rest of chapter content...]

## References

<Bibliography references={[
  {
    id: "1",
    type: "paper",
    authors: ["Macenski, S.", "Foote, T.", "Gerkey, B."],
    year: 2022,
    title: "Robot Operating System 2: Design, Architecture, and Uses In The Wild",
    publication: "Science Robotics, Vol. 7, Issue 66",
    doi: "10.1126/scirobotics.abm6074",
    url: "https://doi.org/10.1126/scirobotics.abm6074"
  },
  {
    id: "2",
    type: "documentation",
    authors: ["Open Robotics"],
    year: 2024,
    title: "ROS 2 Documentation: DDS and ROS Middleware Implementations",
    url: "https://docs.ros.org/en/rolling/Concepts/About-Different-Middleware-Vendors.html",
    accessed_date: "2026-02-03"
  }
]} />
```

---

**Contract Version**: 1.0
**Last Updated**: 2026-02-03
**Status**: Active
