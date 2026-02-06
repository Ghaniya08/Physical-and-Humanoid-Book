# Chapter Template Contract

**Feature**: 001-robotics-textbook
**Created**: 2026-02-03
**Purpose**: Define the standard format and structure for all chapter files

## Chapter File Structure

Every chapter must follow this exact structure:

```markdown
---
sidebar_position: N
sidebar_label: "Short Title"
title: "Chapter N: Full Title"
description: "Brief chapter summary for SEO"
---

# Chapter N: Full Title

## Introduction

[2-3 paragraphs introducing the chapter topic, motivation, and context]

## Learning Objectives

By the end of this chapter, you will be able to:

- [Objective 1 - action verb + specific skill]
- [Objective 2 - action verb + specific skill]
- [Objective 3 - action verb + specific skill]

## Prerequisites

Before starting this chapter, you should:

- [Prerequisite 1 with link if internal]
- [Prerequisite 2 with link if internal]

## [Main Content Section 1]

[Teaching content with explanations, diagrams, and examples]

### [Subsection 1.1]

[Detailed content]

### [Subsection 1.2]

[Detailed content]

## [Main Content Section 2]

[Teaching content]

## Code Examples

### Example 1: [Descriptive Title]

[Explanation of what the example demonstrates]

```python title="examples/example1.py" showLineNumbers
# Code here (for inline examples)
```

Or for external files:

import CodeBlock from '@theme/CodeBlock';
import ExampleCode from '!!raw-loader!./examples/example1.py';

<CodeBlock language="python" title="examples/example1.py" showLineNumbers>
  {ExampleCode}
</CodeBlock>

**Expected Output**:
```
[What running this code should produce]
```

**Version Requirements**:
- ROS 2: Humble (22.04) or later
- Python: 3.10+

## Exercises

### Exercise 1: [Title]

**Objective**: [What the exercise teaches]

**Instructions**:
1. [Step 1]
2. [Step 2]
3. [Step 3]

**Expected Outcome**: [What success looks like]

### Exercise 2: [Title]

[Similar structure]

## Summary

[2-3 paragraphs summarizing key concepts and takeaways]

**Key Takeaways**:
- [Takeaway 1]
- [Takeaway 2]
- [Takeaway 3]

## References

import { Bibliography } from '@site/src/components/Citation';

<Bibliography references={[
  {
    id: "1",
    type: "documentation",
    authors: ["Author Name"],
    year: 2024,
    title: "Document Title",
    url: "https://example.com",
    accessed_date: "2026-02-03"
  }
]} />

## What's Next

- [Link to next chapter or related content]
- [Additional resources or learning paths]
```

## Front Matter Specification

**Required Fields**:

```yaml
---
sidebar_position: 1          # Integer 1-5, unique within module
sidebar_label: "Short Title" # 2-4 words for sidebar display
title: "Chapter N: Full Title" # Full chapter title
description: "Brief summary" # 1 sentence for SEO/previews
---
```

**Field Rules**:
- `sidebar_position`: Must be unique within module, determines chapter order
- `sidebar_label`: Short version for sidebar (max 30 characters)
- `title`: Full chapter title, format: "Chapter N: Descriptive Title"
- `description`: One sentence summary (max 160 characters for SEO)

**Examples**:

```yaml
---
sidebar_position: 1
sidebar_label: "Nodes & Topics"
title: "Chapter 1: ROS 2 Nodes, Topics, and Services"
description: "Learn the fundamental communication patterns in ROS 2 including publish-subscribe and request-response models."
---
```

## Section Requirements

### Introduction (Required)

**Purpose**: Motivate the topic and provide context

**Content**:
- Why this topic matters (1 paragraph)
- How it fits into the broader module (1 paragraph)
- What the chapter will cover (1 paragraph)

**Length**: 200-400 words

### Learning Objectives (Required)

**Purpose**: Set clear expectations for what learners will achieve

**Format**:
- Bulleted list
- 3-5 objectives
- Each starts with action verb (Bloom's taxonomy)
- Specific and measurable

**Action Verbs by Level**:
- Remember: Define, List, Identify, Describe
- Understand: Explain, Summarize, Compare, Classify
- Apply: Implement, Execute, Use, Demonstrate
- Analyze: Analyze, Differentiate, Examine, Debug
- Evaluate: Evaluate, Critique, Assess, Justify
- Create: Create, Design, Develop, Build

**Examples**:
- ✅ "Explain the difference between ROS 2 topics and services"
- ✅ "Create a publisher node that sends sensor data"
- ✅ "Debug communication issues using ROS 2 command-line tools"
- ❌ "Learn about topics" (not specific, no action verb)
- ❌ "Understand ROS 2" (too vague, not measurable)

### Prerequisites (Required)

**Purpose**: Ensure learners have necessary background

**Content**:
- Required prior knowledge or chapters
- Recommended background (optional)
- Links to prerequisite content

**Format**:
```markdown
## Prerequisites

Before starting this chapter, you should:

- Have completed [Chapter 1: Nodes and Topics](./chapter-1-nodes-topics.md)
- Understand basic Python classes and inheritance
- Have ROS 2 Humble installed ([installation guide](https://docs.ros.org/))
```

### Main Content Sections (Required, 2-4 sections)

**Purpose**: Teach the core concepts

**Structure**:
- Use H2 (`##`) for main sections
- Use H3 (`###`) for subsections
- Include diagrams, code snippets, and examples
- Break complex topics into digestible chunks

**Best Practices**:
- Start with simple concepts, build to complex
- Use concrete examples before abstractions
- Include diagrams for visual learners
- Highlight important points with admonitions

**Admonition Usage**:
```markdown
:::tip
Use topics for continuous data streams like sensor readings.
:::

:::warning
Services block until they receive a response. Use topics for high-frequency data.
:::

:::info
ROS 2 uses DDS (Data Distribution Service) for communication.
:::

:::danger
Never call a service from within a callback - it can cause deadlocks.
:::
```

### Code Examples (Required, 2-5 examples)

**Purpose**: Demonstrate concepts with executable code

**Structure**:
1. Example title and description
2. Code block (inline or imported)
3. Expected output
4. Version requirements
5. Setup instructions (if needed)

**Inline Example** (for simple snippets <20 lines):
````markdown
### Example 1: Simple Publisher

This example creates a basic ROS 2 publisher that sends string messages.

```python title="examples/simple_publisher.py" showLineNumbers
import rclpy
from rclpy.node import Node
from std_msgs.msg import String

class SimplePublisher(Node):
    def __init__(self):
        super().__init__('simple_publisher')
        self.publisher = self.create_publisher(String, 'topic', 10)
        self.timer = self.create_timer(1.0, self.timer_callback)

    def timer_callback(self):
        msg = String()
        msg.data = 'Hello, ROS 2!'
        self.publisher.publish(msg)
        self.get_logger().info(f'Publishing: {msg.data}')

def main():
    rclpy.init()
    node = SimplePublisher()
    rclpy.spin(node)
    rclpy.shutdown()
```

**Expected Output**:
```
[INFO] [simple_publisher]: Publishing: Hello, ROS 2!
[INFO] [simple_publisher]: Publishing: Hello, ROS 2!
...
```

**Version Requirements**:
- ROS 2: Humble (22.04) or later
- Python: 3.10+
- rclpy: 3.3.0+
````

**External Example** (for complex code >20 lines):
```markdown
### Example 2: Advanced Subscriber with Callbacks

This example demonstrates a subscriber with message filtering and processing.

import CodeBlock from '@theme/CodeBlock';
import SubscriberCode from '!!raw-loader!./examples/advanced_subscriber.py';

<CodeBlock language="python" title="examples/advanced_subscriber.py" showLineNumbers>
  {SubscriberCode}
</CodeBlock>

**Expected Output**:
```
[INFO] [advanced_subscriber]: Received valid message: ...
```

**Version Requirements**:
- ROS 2: Humble (22.04) or later
- Python: 3.10+

**Setup**:
1. Install dependencies: `pip install numpy`
2. Source ROS 2: `source /opt/ros/humble/setup.bash`
3. Run: `python3 examples/advanced_subscriber.py`
```

### Exercises (Required, 2-3 exercises)

**Purpose**: Provide hands-on practice

**Structure**:
1. Exercise title
2. Objective (what it teaches)
3. Step-by-step instructions
4. Expected outcome
5. Hints (optional)

**Example**:
```markdown
### Exercise 1: Create a Temperature Publisher

**Objective**: Practice creating a custom publisher that sends sensor data.

**Instructions**:
1. Create a new Python file `temperature_publisher.py`
2. Define a publisher that sends Float32 messages to the `temperature` topic
3. Use a timer to publish a random temperature value every 2 seconds
4. Add logging to display each published value

**Expected Outcome**:
When you run your node, you should see temperature values being published and logged to the console. You can verify with `ros2 topic echo /temperature`.

**Hints**:
- Use `from std_msgs.msg import Float32`
- Use `random.uniform(20.0, 30.0)` for temperature values
- Set timer period to 2.0 seconds
```

### Summary (Required)

**Purpose**: Reinforce key concepts and provide closure

**Content**:
- 2-3 paragraphs summarizing main points
- Bulleted list of key takeaways (3-5 items)
- Connection to next chapter or broader context

**Example**:
```markdown
## Summary

In this chapter, you learned the fundamental communication patterns in ROS 2: topics for publish-subscribe messaging and services for request-response interactions. You created your first publisher and subscriber nodes using Python and the rclpy library, and explored how to visualize ROS 2 communication graphs.

These communication patterns form the foundation of all ROS 2 applications. Topics are ideal for continuous data streams like sensor readings, while services are better suited for occasional requests like triggering actions or querying state. Understanding when to use each pattern is crucial for designing efficient robotic systems.

**Key Takeaways**:
- Topics use publish-subscribe for one-to-many, continuous communication
- Services use request-response for one-to-one, occasional communication
- The rclpy library provides a Pythonic interface for creating ROS 2 nodes
- ROS 2 command-line tools help visualize and debug communication
- Quality of Service (QoS) settings control message delivery guarantees
```

### References (Required)

**Purpose**: Provide citations for all technical claims

**Format**: Use custom Citation and Bibliography components

**Example**:
```markdown
## References

import { Bibliography } from '@site/src/components/Citation';

<Bibliography references={[
  {
    id: "1",
    type: "documentation",
    authors: ["Open Robotics"],
    year: 2024,
    title: "ROS 2 Documentation: Topics",
    url: "https://docs.ros.org/en/rolling/Tutorials/Topics.html",
    accessed_date: "2026-02-03"
  },
  {
    id: "2",
    type: "paper",
    authors: ["Macenski, S.", "Foote, T.", "Gerkey, B."],
    year: 2022,
    title: "Robot Operating System 2: Design, Architecture, and Uses In The Wild",
    publication: "Science Robotics",
    doi: "10.1126/scirobotics.abm6074",
    url: "https://doi.org/10.1126/scirobotics.abm6074"
  }
]} />
```

### What's Next (Optional but Recommended)

**Purpose**: Guide learners to next steps

**Content**:
- Link to next chapter
- Related resources
- Alternative learning paths

**Example**:
```markdown
## What's Next

- Continue to [Chapter 2: Python Programming with rclpy](./chapter-2-python-rclpy.md) to learn advanced rclpy features
- Explore the [official ROS 2 tutorials](https://docs.ros.org/en/rolling/Tutorials.html) for more examples
- Try building a multi-node system with publishers and subscribers
```

## Validation Checklist

Before committing a chapter, verify:

- [ ] Front matter includes all required fields
- [ ] Title follows "Chapter N: Title" format
- [ ] Introduction provides motivation and context
- [ ] 3-5 learning objectives with action verbs
- [ ] Prerequisites clearly stated with links
- [ ] 2-4 main content sections with clear headings
- [ ] 2-5 code examples with expected output
- [ ] All code examples specify version requirements
- [ ] 2-3 exercises with clear instructions
- [ ] Summary with key takeaways
- [ ] References section with all citations
- [ ] All internal links are valid
- [ ] All technical claims have citations
- [ ] Images have alt text
- [ ] Code blocks have language and title

---

**Contract Version**: 1.0
**Last Updated**: 2026-02-03
**Status**: Active
