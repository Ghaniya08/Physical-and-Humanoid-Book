# Module Structure Contract

**Feature**: 001-robotics-textbook
**Created**: 2026-02-03
**Purpose**: Define the standard structure and organization for modules

## Module Directory Structure

Each module follows this exact structure:

```
docs/module-N-name/
├── _category_.json          # Module metadata (required)
├── index.md                 # Module landing page (required)
├── chapter-1-topic.md       # Chapter files (3-5 required)
├── chapter-2-topic.md
├── chapter-3-topic.md
├── [chapter-4-topic.md]     # Optional 4th chapter
├── [chapter-5-topic.md]     # Optional 5th chapter
└── examples/                # Code examples directory (required)
    ├── example1.py
    ├── example1.test.py
    ├── example2.yaml
    └── ...
```

## _category_.json Format

**Required Fields**:
```json
{
  "position": 1,
  "label": "Module 1: ROS 2 Fundamentals",
  "collapsible": true,
  "collapsed": false,
  "link": {
    "type": "generated-index",
    "description": "Brief module overview (1-2 sentences)."
  }
}
```

**Field Specifications**:
- `position` (integer): Module order (1-4), must be unique
- `label` (string): Display name, format: "Module N: Title"
- `collapsible` (boolean): Always `true` for modules
- `collapsed` (boolean): `false` for Module 1, `true` for others (recommended)
- `link.type` (string): Always `"generated-index"`
- `link.description` (string): 1-2 sentence overview, ends with period

**Example for Each Module**:

**Module 1**:
```json
{
  "position": 1,
  "label": "Module 1: ROS 2 Fundamentals",
  "collapsible": true,
  "collapsed": false,
  "link": {
    "type": "generated-index",
    "description": "Learn the foundational concepts of ROS 2 for building robotic applications."
  }
}
```

**Module 2**:
```json
{
  "position": 2,
  "label": "Module 2: Digital Twin Simulation",
  "collapsible": true,
  "collapsed": true,
  "link": {
    "type": "generated-index",
    "description": "Master physics simulation and digital twin creation using Gazebo and Unity."
  }
}
```

**Module 3**:
```json
{
  "position": 3,
  "label": "Module 3: NVIDIA Isaac Platform",
  "collapsible": true,
  "collapsed": true,
  "link": {
    "type": "generated-index",
    "description": "Leverage NVIDIA Isaac for photorealistic simulation, perception, and navigation."
  }
}
```

**Module 4**:
```json
{
  "position": 4,
  "label": "Module 4: Vision-Language-Action Systems",
  "collapsible": true,
  "collapsed": true,
  "link": {
    "type": "generated-index",
    "description": "Build end-to-end autonomous systems integrating voice, vision, and action."
  }
}
```

## Module Landing Page (index.md)

**Required Sections**:

```markdown
# Module N: [Title]

## Overview

[2-3 paragraphs describing the module's purpose, scope, and importance]

## Learning Objectives

By completing this module, you will be able to:

- [Objective 1 - action verb + specific skill]
- [Objective 2 - action verb + specific skill]
- [Objective 3 - action verb + specific skill]
- [Objective 4 - action verb + specific skill]

## Prerequisites

### Required Knowledge

- [Prerequisite 1 with link if internal]
- [Prerequisite 2 with link if internal]

### Recommended Background

- [Optional prerequisite 1]
- [Optional prerequisite 2]

## Module Contents

### [Chapter 1: Title](./chapter-1-topic.md)

[1-2 sentence description of chapter content]

**Learning Objectives**:
- [Chapter objective 1]
- [Chapter objective 2]

### [Chapter 2: Title](./chapter-2-topic.md)

[1-2 sentence description of chapter content]

**Learning Objectives**:
- [Chapter objective 1]
- [Chapter objective 2]

### [Chapter 3: Title](./chapter-3-topic.md)

[1-2 sentence description of chapter content]

**Learning Objectives**:
- [Chapter objective 1]
- [Chapter objective 2]

[Repeat for chapters 4-5 if present]

## Estimated Time

Total time to complete this module: [X hours/days]

## What's Next

After completing this module, you can:
- [Next module or application]
- [Alternative learning path]
```

**Example Module Landing Page**:

```markdown
# Module 1: ROS 2 Fundamentals

## Overview

Robot Operating System 2 (ROS 2) is the foundational middleware framework for modern robotic applications. This module introduces the core concepts of ROS 2, including its communication patterns, Python programming interface, and robot modeling capabilities.

You'll learn how ROS 2 nodes communicate through topics and services, how to write Python programs using the rclpy library, and how to model humanoid robots using the Unified Robot Description Format (URDF). These skills form the foundation for all subsequent modules on simulation, AI integration, and autonomous systems.

By the end of this module, you'll be able to create functional ROS 2 applications and understand the architectural patterns that power modern robotics software.

## Learning Objectives

By completing this module, you will be able to:

- Explain the publish-subscribe and service-client communication patterns in ROS 2
- Create ROS 2 nodes in Python using the rclpy library
- Design and implement custom message types for robot communication
- Model humanoid robots using URDF with accurate kinematics and geometry
- Visualize and debug ROS 2 systems using command-line tools

## Prerequisites

### Required Knowledge

- Basic Python programming (variables, functions, classes, modules)
- Command-line interface familiarity (navigating directories, running commands)
- Basic understanding of robotics concepts (sensors, actuators, coordinate frames)

### Recommended Background

- Experience with Linux/Ubuntu operating system
- Familiarity with XML syntax (helpful for URDF)
- Basic understanding of networking concepts (helpful for understanding topics)

## Module Contents

### [Chapter 1: Nodes, Topics, and Services](./chapter-1-nodes-topics-services.md)

Learn the fundamental communication patterns in ROS 2, including the publish-subscribe model for topics and the request-response model for services.

**Learning Objectives**:
- Explain the difference between topics and services
- Create a simple publisher and subscriber node
- Visualize ROS 2 communication graphs

### [Chapter 2: Python Programming with rclpy](./chapter-2-python-rclpy.md)

Master the rclpy Python library for creating ROS 2 nodes, including lifecycle management, parameter handling, and custom message types.

**Learning Objectives**:
- Write ROS 2 nodes using object-oriented Python
- Implement timers and callbacks for periodic tasks
- Create and use custom message definitions

### [Chapter 3: URDF for Humanoid Robots](./chapter-3-urdf-modeling.md)

Learn to model humanoid robots using URDF, including kinematic chains, visual meshes, collision geometry, and sensor integration.

**Learning Objectives**:
- Create URDF files with links and joints
- Define kinematic chains for humanoid robot arms and legs
- Add sensors and visualize robots in RViz

## Estimated Time

Total time to complete this module: 8-10 hours

- Chapter 1: 2-3 hours
- Chapter 2: 3-4 hours
- Chapter 3: 3-4 hours

## What's Next

After completing this module, you can:
- Proceed to [Module 2: Digital Twin Simulation](../module-2-digital-twin/index.md) to learn physics simulation
- Explore the [ROS 2 official tutorials](https://docs.ros.org/en/rolling/Tutorials.html) for advanced topics
- Build your own ROS 2 project applying the concepts learned
```

## Naming Conventions

### Module Directory Names

Format: `module-N-shortname`

Examples:
- `module-1-ros2`
- `module-2-digital-twin`
- `module-3-isaac`
- `module-4-vla`

**Rules**:
- Lowercase only
- Hyphens for word separation
- Number prefix (1-4)
- Short, memorable name (1-3 words)

### Chapter File Names

Format: `chapter-N-topic-keywords.md`

Examples:
- `chapter-1-nodes-topics-services.md`
- `chapter-2-python-rclpy.md`
- `chapter-3-urdf-modeling.md`

**Rules**:
- Lowercase only
- Hyphens for word separation
- Number prefix (1-5)
- Descriptive keywords (2-4 words)
- `.md` extension

### Examples Directory

Format: `examples/`

**Rules**:
- Always named `examples` (plural)
- Located directly under module directory
- Contains all code examples for the module
- Includes test files with `.test.py`, `.test.js`, etc. suffix

## Validation Checklist

Before committing a module, verify:

- [ ] `_category_.json` exists with all required fields
- [ ] `index.md` exists with all required sections
- [ ] 3-5 chapter files exist with proper naming
- [ ] `examples/` directory exists
- [ ] Module position is unique (1-4)
- [ ] Module label follows "Module N: Title" format
- [ ] All internal links in index.md are valid
- [ ] Learning objectives use action verbs
- [ ] Prerequisites are clearly stated
- [ ] Estimated time is provided

---

**Contract Version**: 1.0
**Last Updated**: 2026-02-03
**Status**: Active
