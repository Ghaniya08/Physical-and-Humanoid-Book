# Data Model: Physical AI & Humanoid Robotics Textbook

**Feature**: 001-robotics-textbook
**Created**: 2026-02-03
**Purpose**: Define content entities and their relationships for the educational textbook

## Overview

This data model describes the structure of educational content entities in the textbook. All entities are represented as static files (Markdown, JSON, code files) with no database backend.

## Content Hierarchy

```mermaid
graph TD
    A[Book] --> B[Module]
    B --> C[Chapter]
    C --> D[Section]
    D --> E[Content Block]
    E --> F1[Text Paragraph]
    E --> F2[Code Example]
    E --> F3[Diagram]
    E --> F4[Admonition]
    C --> G[Learning Objective]
    C --> H[Key Takeaway]
```

## Core Entities

### Module

A top-level learning unit covering a specific domain (ROS 2, Digital Twin, Isaac, VLA).

**Attributes**:
- `position` (integer): Sidebar ordering (1-4)
- `label` (string): Display name (e.g., "Module 1: ROS 2 Fundamentals")
- `collapsible` (boolean): Whether module can be collapsed in sidebar
- `collapsed` (boolean): Default collapsed state
- `description` (string): Brief overview for generated index page
- `prerequisites` (array of strings): Required knowledge before starting module
- `learning_objectives` (array of strings): What learners will achieve
- `chapters` (array of Chapter): 3-5 chapters within the module

**File Representation**:
```
docs/module-X-name/
├── _category_.json          # Module metadata
└── index.md                 # Module landing page
```

**Example _category_.json**:
```json
{
  "position": 1,
  "label": "Module 1: ROS 2 Fundamentals",
  "collapsible": true,
  "collapsed": false,
  "link": {
    "type": "generated-index",
    "description": "Learn the foundational concepts of ROS 2 for robotic applications."
  }
}
```

**Relationships**:
- Contains 3-5 Chapters
- References 0+ Glossary Entries (via links)
- Cites 20-30 Citations

**Validation Rules**:
- Position must be unique (1-4)
- Label must start with "Module N:"
- Must have at least 3 chapters
- Prerequisites must be explicit (no assumptions)

---

### Chapter

A focused learning unit within a module covering a specific topic.

**Attributes**:
- `title` (string): Chapter title
- `sidebar_position` (integer): Order within module (1-5)
- `sidebar_label` (string): Short label for sidebar
- `description` (string): Brief summary for SEO/previews
- `learning_objectives` (array of strings): Specific skills/knowledge gained
- `prerequisites` (array of strings): Required prior knowledge
- `estimated_time` (string): Expected completion time (e.g., "2 hours")
- `content_sections` (array): Main content structure
- `code_examples` (array of CodeExample): Executable code demonstrations
- `exercises` (array): Practice problems or activities
- `citations` (array of Citation): References used in chapter

**File Representation**:
```
docs/module-X-name/chapter-N-topic.md
```

**Front Matter Example**:
```yaml
---
sidebar_position: 1
sidebar_label: "Nodes, Topics, Services"
title: "Chapter 1: ROS 2 Nodes, Topics, and Services"
description: "Learn the fundamental communication patterns in ROS 2"
---
```

**Content Structure**:
1. Introduction (motivation, context)
2. Learning Objectives (bulleted list)
3. Prerequisites (links to prior chapters/modules)
4. Concepts (main teaching content)
5. Code Examples (inline or imported)
6. Exercises (practice activities)
7. Summary (key takeaways)
8. References (chapter-specific bibliography)

**Relationships**:
- Belongs to one Module
- Contains 2-5 Code Examples
- Cites 5-10 Citations
- References 3-8 Glossary Entries

**Validation Rules**:
- Title must match filename pattern
- Sidebar position must be unique within module
- Must have at least 2 learning objectives
- Must include at least 1 code example
- All technical claims must have citations

---

### Code Example

An executable code snippet or complete program demonstrating a concept.

**Attributes**:
- `filename` (string): Name of code file
- `language` (string): Programming language (python, javascript, xml, yaml, etc.)
- `type` (enum): "inline" | "external"
- `title` (string): Descriptive title for code block
- `description` (string): What the code demonstrates
- `version_requirements` (object): Required software versions
- `setup_instructions` (string): Environment setup steps
- `expected_output` (string): What running the code should produce
- `validation_status` (enum): "validated" | "pending" | "failed"
- `test_file` (string): Path to corresponding test file (for external files)

**File Representation**:

**Inline Example**:
````markdown
```python title="simple_publisher.py" showLineNumbers
import rclpy
from rclpy.node import Node

class SimplePublisher(Node):
    def __init__(self):
        super().__init__('simple_publisher')
        # ... implementation
```
````

**External Example**:
```
docs/module-1-ros2/examples/
├── simple_publisher.py
└── simple_publisher.test.py
```

**Usage in MDX**:
```mdx
import CodeBlock from '@theme/CodeBlock';
import PublisherCode from '!!raw-loader!./examples/simple_publisher.py';

<CodeBlock language="python" title="examples/simple_publisher.py" showLineNumbers>
  {PublisherCode}
</CodeBlock>
```

**Relationships**:
- Belongs to one Chapter
- May have one Test File

**Validation Rules**:
- External files must have corresponding test file
- Version requirements must be specified
- Validation status must be "validated" before publication
- Expected output must be documented

---

### Citation

A reference to an authoritative source supporting a technical claim.

**Attributes**:
- `id` (string): Unique identifier (numeric or alphanumeric)
- `type` (enum): "paper" | "documentation" | "book" | "website"
- `authors` (array of strings): Author names
- `year` (integer): Publication year
- `title` (string): Full title
- `publication` (string): Journal, conference, or publisher
- `url` (string): Direct link to resource
- `doi` (string): Digital Object Identifier (preferred for papers)
- `accessed_date` (string): Date accessed (for websites)

**Component Usage**:
```jsx
import Citation from '@site/src/components/Citation';

According to recent research<Citation id="1" />, ROS 2 provides
improved real-time performance<Citation id="2" />.
```

**Bibliography Entry**:
```jsx
import { Bibliography } from '@site/src/components/Citation';

<Bibliography references={[
  {
    id: "1",
    type: "paper",
    authors: ["Macenski, S.", "Foote, T.", "Gerkey, B."],
    year: 2022,
    title: "Robot Operating System 2: Design, Architecture, and Uses In The Wild",
    publication: "Science Robotics",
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
  }
]} />
```

**Relationships**:
- Referenced by one or more Chapters
- Appears in consolidated References page

**Validation Rules**:
- ID must be unique within chapter
- DOI preferred over URL for academic papers
- All fields required except DOI (optional for non-papers)
- URL must be valid and accessible

---

### Glossary Entry

A technical term with definition, context, and links to chapters where explained.

**Attributes**:
- `term` (string): The technical term or acronym
- `acronym_expansion` (string): Full form if term is acronym
- `definition` (string): Clear, concise definition
- `context` (string): Domain or usage context
- `related_terms` (array of strings): Related glossary entries
- `chapter_references` (array of objects): Chapters where term is explained
  - `module` (string): Module name
  - `chapter` (string): Chapter filename
  - `section` (string): Specific section (optional)

**File Representation**:
```markdown
# Glossary

## R

### ROS 2 (Robot Operating System 2)

**Definition**: An open-source middleware framework for robot software development, providing communication infrastructure, device drivers, libraries, and tools.

**Context**: Robotics software architecture

**Related Terms**: DDS, rclpy, URDF

**Learn More**:
- [Module 1, Chapter 1: Nodes, Topics, Services](./module-1-ros2/chapter-1-nodes-topics-services.md)
- [Module 2, Chapter 2: Gazebo Integration](./module-2-digital-twin/chapter-2-gazebo-physics.md)

---

### URDF (Unified Robot Description Format)

**Definition**: An XML format for representing robot models, including kinematic structure, visual appearance, and collision geometry.

**Context**: Robot modeling

**Related Terms**: ROS 2, Gazebo, SDF

**Learn More**:
- [Module 1, Chapter 3: URDF Modeling](./module-1-ros2/chapter-3-urdf-modeling.md)
```

**Relationships**:
- Referenced by multiple Chapters
- Links to related Glossary Entries

**Validation Rules**:
- Term must be unique
- Definition must be under 100 words
- Must link to at least one chapter
- Acronyms must include expansion

---

### Learning Objective

A measurable outcome statement describing what a learner will be able to do.

**Attributes**:
- `statement` (string): Action-oriented objective (starts with verb)
- `level` (enum): "remember" | "understand" | "apply" | "analyze" | "evaluate" | "create" (Bloom's taxonomy)
- `assessment_method` (string): How achievement is verified

**Examples**:
- "Explain the difference between ROS 2 topics and services" (understand)
- "Create a basic ROS 2 publisher node in Python" (create)
- "Configure Gazebo physics parameters for a humanoid robot" (apply)
- "Analyze sensor data from a simulated LiDAR" (analyze)

**Usage in Front Matter**:
```yaml
---
learning_objectives:
  - "Explain the publish-subscribe pattern in ROS 2"
  - "Create a simple publisher node using rclpy"
  - "Visualize topic data using ROS 2 command-line tools"
---
```

**Validation Rules**:
- Must start with action verb (Bloom's taxonomy)
- Must be measurable/verifiable
- Should align with chapter content and exercises

---

### Prerequisite

Required knowledge or prior chapters that must be understood before starting.

**Attributes**:
- `type` (enum): "knowledge" | "chapter" | "module" | "skill"
- `description` (string): What is required
- `link` (string): URL to prerequisite content (if internal)
- `optional` (boolean): Whether prerequisite is recommended vs required

**Examples**:

**Knowledge Prerequisite**:
```markdown
## Prerequisites

Before starting this module, you should have:
- Basic Python programming knowledge (variables, functions, classes)
- Familiarity with command-line interfaces
- Understanding of basic robotics concepts (optional)
```

**Chapter Prerequisite**:
```markdown
## Prerequisites

This chapter builds on:
- [Module 1, Chapter 1: Nodes, Topics, Services](../module-1-ros2/chapter-1-nodes-topics-services.md) (required)
- [Module 1, Chapter 2: Python rclpy](../module-1-ros2/chapter-2-python-rclpy.md) (required)
```

**Validation Rules**:
- Internal links must be valid
- Required prerequisites must be clearly marked
- Prerequisites should form a directed acyclic graph (no circular dependencies)

---

## Entity Relationships Diagram

```
Module (1) ──── (3-5) Chapter
                       │
                       ├── (2-5) Code Example ──── (0-1) Test File
                       │
                       ├── (5-10) Citation
                       │
                       ├── (3-8) Glossary Entry Reference
                       │
                       ├── (2-5) Learning Objective
                       │
                       └── (1-3) Prerequisite

Glossary Entry (1) ──── (1+) Chapter Reference

Citation (1) ──── (1+) Chapter Reference
              └── (1) Bibliography Entry

Module (1) ──── (20-30) Citation (aggregate)
```

## File System Mapping

```
docs/
├── glossary.md                    # All Glossary Entries
├── references.md                  # All Citations (consolidated)
│
└── module-X-name/
    ├── _category_.json            # Module metadata
    ├── index.md                   # Module landing page
    │                              # - Prerequisites
    │                              # - Learning Objectives
    │
    ├── chapter-N-topic.md         # Chapter content
    │                              # - Front matter (Learning Objectives)
    │                              # - Prerequisites section
    │                              # - Code Examples (inline or imported)
    │                              # - Citations (inline references)
    │                              # - References section (Bibliography)
    │
    └── examples/
        ├── example.py             # Code Example
        └── example.test.py        # Test File
```

## Validation Summary

### Module-Level Validation
- ✅ 4 modules total
- ✅ Each module has 3-5 chapters
- ✅ Each module has _category_.json with valid metadata
- ✅ Each module has index.md landing page
- ✅ Prerequisites explicitly stated

### Chapter-Level Validation
- ✅ Front matter includes learning objectives
- ✅ Prerequisites section present
- ✅ At least 2 code examples per chapter
- ✅ All technical claims have citations
- ✅ References section at end

### Code Example Validation
- ✅ External files have test files
- ✅ Version requirements documented
- ✅ Validation status = "validated"
- ✅ Expected output documented

### Citation Validation
- ✅ 100+ total citations across all modules
- ✅ DOI links for academic papers
- ✅ All URLs valid and accessible
- ✅ Full bibliographic information

### Glossary Validation
- ✅ 50+ terms defined
- ✅ Each term links to at least one chapter
- ✅ Acronyms include expansions
- ✅ Definitions under 100 words

---

**Document Version**: 1.0
**Last Updated**: 2026-02-03
**Status**: Complete
