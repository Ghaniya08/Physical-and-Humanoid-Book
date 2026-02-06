---
title: LLM Cognitive Planning
description: Use large language models to convert natural language instructions into structured ROS 2 action graphs with error handling
keywords: [LLM, GPT, Claude, cognitive planning, task planning, action graphs, prompt engineering, chain-of-thought]
sidebar_position: 2
---

# LLM Cognitive Planning

## Introduction

Large Language Models (LLMs) like GPT-4, Claude, and Llama have demonstrated remarkable reasoning capabilities. When applied to robotics, LLMs can serve as **cognitive planners** that convert natural language instructions into structured action sequences. Instead of manually programming every task, you can describe what you want in plain English, and the LLM generates the necessary robot actions.

For example:
- **Input**: "Pick up the red cup and place it on the table"
- **Output**: `[detect_object("red cup"), navigate_to(object), grasp(object), navigate_to("table"), place(object)]`

LLMs bring several advantages to robot planning:
- **Natural language interface**: No programming required
- **Reasoning**: Can break down complex tasks into steps
- **Adaptability**: Handle variations and edge cases
- **Common sense**: Leverage world knowledge
- **Error recovery**: Generate alternative plans when failures occur

In this chapter, you'll learn to design prompts for robot task planning, integrate LLMs with ROS 2, convert LLM outputs to executable action sequences, implement error detection and recovery, and build a complete cognitive planning system for your humanoid robot.

## Learning Objectives

By the end of this chapter, you will be able to:
- Design effective prompts for robot task planning
- Integrate LLM APIs (OpenAI, Anthropic) with ROS 2
- Parse LLM outputs into structured action graphs
- Implement chain-of-thought reasoning for complex tasks
- Handle errors and generate recovery plans
- Validate action sequences before execution
- Optimize LLM inference for real-time robotics

## Prerequisites

- Completion of [Chapter 1: Whisper Voice Commands](./chapter-1-whisper-voice.md)
- Understanding of large language models and prompt engineering
- API access to OpenAI GPT-4 or Anthropic Claude
- Familiarity with JSON and structured data formats
- Knowledge of ROS 2 actions and services

## LLM-Based Planning Architecture

### System Overview

```
Voice Command → Whisper → Text → LLM Planner → Action Graph → Executor → Robot
                                      ↑                           ↓
                                      └─── Error Recovery ────────┘
```

**Components**:
1. **Prompt Designer**: Crafts prompts with robot capabilities and context
2. **LLM Interface**: Calls LLM API and handles responses
3. **Parser**: Converts LLM text output to structured actions
4. **Validator**: Checks action sequences for feasibility
5. **Executor**: Executes actions and monitors for errors
6. **Recovery Planner**: Generates alternative plans on failure

### Why LLMs for Planning?

Traditional planning approaches (PDDL, HTN) require:
- Formal domain definitions
- Explicit action preconditions and effects
- Manual encoding of world knowledge

LLMs offer:
- **Implicit knowledge**: Trained on vast amounts of text
- **Flexibility**: Handle ambiguous or incomplete instructions
- **Generalization**: Work across different domains
- **Natural language**: No formal language required

**Trade-offs**:
- LLMs may generate invalid plans (need validation)
- Inference latency (seconds, not milliseconds)
- Require internet connection (for cloud APIs)
- Cost per API call

## Prompt Engineering for Robot Planning

### Basic Prompt Structure

A well-designed prompt includes:
1. **System role**: Define the LLM's role and capabilities
2. **Robot capabilities**: List available actions and sensors
3. **Current state**: Describe the robot's current situation
4. **Task**: The user's instruction
5. **Output format**: Specify the desired response structure

### Example Prompt Template

```python
SYSTEM_PROMPT = """You are a cognitive planner for a humanoid robot. Your task is to convert natural language instructions into a sequence of robot actions.

Available Actions:
- navigate_to(location: str): Move to a named location (e.g., "kitchen", "table")
- detect_object(object_name: str): Use vision to find an object
- grasp(object_id: str): Pick up an object
- place(location: str): Put down the currently held object
- wave(): Wave hand in greeting
- say(text: str): Speak text using text-to-speech

Current Robot State:
- Location: {current_location}
- Holding: {holding_object}
- Detected objects: {detected_objects}

Instructions:
1. Break down the task into a sequence of actions
2. Consider preconditions (e.g., must navigate before grasping)
3. Output actions as a JSON array
4. Include error handling steps

Output Format:
{{
  "reasoning": "Brief explanation of the plan",
  "actions": [
    {{"action": "action_name", "parameters": {{"param": "value"}}}},
    ...
  ],
  "expected_duration": "estimated time in seconds"
}}

Task: {user_instruction}
"""
```

### Chain-of-Thought Prompting

Encourage step-by-step reasoning:

```python
COT_PROMPT = """Let's think through this step by step:

1. What is the goal?
2. What is the current state?
3. What actions are needed?
4. What could go wrong?
5. How to handle errors?

Now, generate the action plan:
"""
```

## LLM Integration with ROS 2

### OpenAI GPT-4 Integration

Create a ROS 2 node that calls GPT-4:

```python
#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from std_msgs.msg import String
import openai
import json
import os

class LLMPlannerNode(Node):
    def __init__(self):
        super().__init__('llm_planner_node')

        # Declare parameters
        self.declare_parameter('api_key', '')
        self.declare_parameter('model', 'gpt-4')
        self.declare_parameter('temperature', 0.2)

        # Get parameters
        api_key = self.get_parameter('api_key').value
        if not api_key:
            api_key = os.getenv('OPENAI_API_KEY')

        self.model = self.get_parameter('model').value
        self.temperature = self.get_parameter('temperature').value

        # Initialize OpenAI
        openai.api_key = api_key

        # Subscribe to voice commands
        self.command_sub = self.create_subscription(
            String,
            '/voice/command',
            self.command_callback,
            10
        )

        # Publisher for action plans
        self.plan_pub = self.create_publisher(
            String,
            '/planning/action_plan',
            10
        )

        # Robot state (would be updated from other nodes)
        self.robot_state = {
            'location': 'living_room',
            'holding': None,
            'detected_objects': ['red_cup', 'blue_bottle', 'book']
        }

        self.get_logger().info('LLM planner node started')

    def command_callback(self, msg):
        """Process voice command and generate plan"""

        instruction = msg.data
        self.get_logger().info(f'Planning for: "{instruction}"')

        # Generate plan using LLM
        plan = self.generate_plan(instruction)

        if plan:
            # Publish plan
            plan_msg = String()
            plan_msg.data = json.dumps(plan)
            self.plan_pub.publish(plan_msg)

            self.get_logger().info(f'Generated plan with {len(plan["actions"])} actions')
        else:
            self.get_logger().error('Failed to generate plan')

    def generate_plan(self, instruction):
        """Call LLM to generate action plan"""

        # Build prompt
        prompt = self.build_prompt(instruction)

        try:
            # Call OpenAI API
            response = openai.ChatCompletion.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": self.get_system_prompt()},
                    {"role": "user", "content": prompt}
                ],
                temperature=self.temperature,
                max_tokens=1000
            )

            # Extract response
            content = response.choices[0].message.content

            # Parse JSON
            plan = json.loads(content)

            return plan

        except json.JSONDecodeError as e:
            self.get_logger().error(f'Failed to parse LLM response: {e}')
            self.get_logger().error(f'Response: {content}')
            return None

        except Exception as e:
            self.get_logger().error(f'LLM API call failed: {e}')
            return None

    def get_system_prompt(self):
        """Get system prompt defining robot capabilities"""

        return """You are a cognitive planner for a humanoid robot. Convert natural language instructions into action sequences.

Available Actions:
- navigate_to(location): Move to a location
- detect_object(name): Find an object using vision
- grasp(object_id): Pick up an object
- place(location): Put down held object
- wave(): Wave hand
- say(text): Speak text

Output Format (JSON):
{
  "reasoning": "explanation",
  "actions": [
    {"action": "action_name", "parameters": {"param": "value"}}
  ],
  "expected_duration": 30
}
"""

    def build_prompt(self, instruction):
        """Build prompt with current state and instruction"""

        return f"""Current State:
- Location: {self.robot_state['location']}
- Holding: {self.robot_state['holding'] or 'nothing'}
- Detected objects: {', '.join(self.robot_state['detected_objects'])}

Task: {instruction}

Generate the action plan:"""

def main(args=None):
    rclpy.init(args=args)
    node = LLMPlannerNode()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Anthropic Claude Integration

Alternative using Claude API:

```python
import anthropic

class ClaudePlannerNode(Node):
    def __init__(self):
        super().__init__('claude_planner_node')

        # Initialize Anthropic client
        api_key = os.getenv('ANTHROPIC_API_KEY')
        self.client = anthropic.Anthropic(api_key=api_key)

        # ... (similar setup as OpenAI)

    def generate_plan(self, instruction):
        """Call Claude to generate action plan"""

        prompt = self.build_prompt(instruction)

        try:
            message = self.client.messages.create(
                model="claude-3-5-sonnet-20241022",
                max_tokens=1024,
                system=self.get_system_prompt(),
                messages=[
                    {"role": "user", "content": prompt}
                ]
            )

            content = message.content[0].text
            plan = json.loads(content)

            return plan

        except Exception as e:
            self.get_logger().error(f'Claude API call failed: {e}')
            return None
```

## Action Graph Parsing and Validation

### Action Parser

Parse LLM output into executable actions:

```python
#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from std_msgs.msg import String
import json

class ActionParserNode(Node):
    def __init__(self):
        super().__init__('action_parser_node')

        # Subscribe to action plans
        self.plan_sub = self.create_subscription(
            String,
            '/planning/action_plan',
            self.plan_callback,
            10
        )

        # Publisher for validated actions
        self.action_pub = self.create_publisher(
            String,
            '/execution/actions',
            10
        )

        # Define valid actions and their parameters
        self.valid_actions = {
            'navigate_to': ['location'],
            'detect_object': ['name'],
            'grasp': ['object_id'],
            'place': ['location'],
            'wave': [],
            'say': ['text']
        }

        self.get_logger().info('Action parser node started')

    def plan_callback(self, msg):
        """Parse and validate action plan"""

        try:
            plan = json.loads(msg.data)

            # Validate plan structure
            if not self.validate_plan(plan):
                self.get_logger().error('Invalid plan structure')
                return

            # Extract actions
            actions = plan.get('actions', [])

            # Validate each action
            valid_actions = []
            for action in actions:
                if self.validate_action(action):
                    valid_actions.append(action)
                else:
                    self.get_logger().warn(f'Invalid action: {action}')

            if valid_actions:
                # Publish validated actions
                actions_msg = String()
                actions_msg.data = json.dumps(valid_actions)
                self.action_pub.publish(actions_msg)

                self.get_logger().info(f'Validated {len(valid_actions)} actions')
            else:
                self.get_logger().error('No valid actions in plan')

        except json.JSONDecodeError as e:
            self.get_logger().error(f'Failed to parse plan: {e}')

    def validate_plan(self, plan):
        """Validate plan structure"""

        required_fields = ['reasoning', 'actions', 'expected_duration']

        for field in required_fields:
            if field not in plan:
                self.get_logger().error(f'Missing required field: {field}')
                return False

        if not isinstance(plan['actions'], list):
            self.get_logger().error('Actions must be a list')
            return False

        return True

    def validate_action(self, action):
        """Validate individual action"""

        # Check structure
        if not isinstance(action, dict):
            return False

        if 'action' not in action:
            self.get_logger().error('Action missing "action" field')
            return False

        action_name = action['action']

        # Check if action is valid
        if action_name not in self.valid_actions:
            self.get_logger().error(f'Unknown action: {action_name}')
            return False

        # Check parameters
        parameters = action.get('parameters', {})
        required_params = self.valid_actions[action_name]

        for param in required_params:
            if param not in parameters:
                self.get_logger().error(
                    f'Action {action_name} missing parameter: {param}'
                )
                return False

        return True

def main(args=None):
    rclpy.init(args=args)
    node = ActionParserNode()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Action Execution and Monitoring

### Action Executor

Execute validated actions sequentially:

```python
#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from rclpy.action import ActionClient
from std_msgs.msg import String
from geometry_msgs.msg import PoseStamped
import json
import time

class ActionExecutorNode(Node):
    def __init__(self):
        super().__init__('action_executor_node')

        # Subscribe to validated actions
        self.action_sub = self.create_subscription(
            String,
            '/execution/actions',
            self.actions_callback,
            10
        )

        # Publisher for execution status
        self.status_pub = self.create_publisher(
            String,
            '/execution/status',
            10
        )

        # Action clients (would connect to real action servers)
        # self.nav_client = ActionClient(self, NavigateToPose, 'navigate_to_pose')
        # self.grasp_client = ActionClient(self, Grasp, 'grasp')
        # etc.

        self.current_actions = []
        self.executing = False

        self.get_logger().info('Action executor node started')

    def actions_callback(self, msg):
        """Receive and queue actions for execution"""

        try:
            actions = json.loads(msg.data)
            self.current_actions = actions

            if not self.executing:
                self.execute_actions()

        except json.JSONDecodeError as e:
            self.get_logger().error(f'Failed to parse actions: {e}')

    def execute_actions(self):
        """Execute actions sequentially"""

        self.executing = True

        for i, action in enumerate(self.current_actions):
            action_name = action['action']
            parameters = action.get('parameters', {})

            self.get_logger().info(
                f'Executing action {i+1}/{len(self.current_actions)}: '
                f'{action_name}({parameters})'
            )

            # Publish status
            self.publish_status(f'executing:{action_name}')

            # Execute action
            success = self.execute_single_action(action_name, parameters)

            if not success:
                self.get_logger().error(f'Action {action_name} failed')
                self.publish_status(f'failed:{action_name}')
                break

            self.get_logger().info(f'Action {action_name} completed')

        self.executing = False
        self.publish_status('completed')

    def execute_single_action(self, action_name, parameters):
        """Execute a single action"""

        # Simulate action execution
        # In practice, call appropriate action servers

        if action_name == 'navigate_to':
            return self.navigate_to(parameters['location'])

        elif action_name == 'detect_object':
            return self.detect_object(parameters['name'])

        elif action_name == 'grasp':
            return self.grasp(parameters['object_id'])

        elif action_name == 'place':
            return self.place(parameters['location'])

        elif action_name == 'wave':
            return self.wave()

        elif action_name == 'say':
            return self.say(parameters['text'])

        else:
            self.get_logger().error(f'Unknown action: {action_name}')
            return False

    def navigate_to(self, location):
        """Navigate to location"""
        self.get_logger().info(f'Navigating to {location}...')
        time.sleep(2)  # Simulate navigation
        return True

    def detect_object(self, name):
        """Detect object"""
        self.get_logger().info(f'Detecting {name}...')
        time.sleep(1)  # Simulate detection
        return True

    def grasp(self, object_id):
        """Grasp object"""
        self.get_logger().info(f'Grasping {object_id}...')
        time.sleep(1.5)  # Simulate grasping
        return True

    def place(self, location):
        """Place object"""
        self.get_logger().info(f'Placing at {location}...')
        time.sleep(1.5)  # Simulate placing
        return True

    def wave(self):
        """Wave hand"""
        self.get_logger().info('Waving...')
        time.sleep(1)  # Simulate waving
        return True

    def say(self, text):
        """Speak text"""
        self.get_logger().info(f'Saying: "{text}"')
        time.sleep(0.5)  # Simulate speech
        return True

    def publish_status(self, status):
        """Publish execution status"""
        msg = String()
        msg.data = status
        self.status_pub.publish(msg)

def main(args=None):
    rclpy.init(args=args)
    node = ActionExecutorNode()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Error Handling and Recovery

### Error Detection

Monitor execution and detect failures:

```python
class ErrorMonitor(Node):
    def __init__(self):
        super().__init__('error_monitor')

        # Subscribe to execution status
        self.status_sub = self.create_subscription(
            String,
            '/execution/status',
            self.status_callback,
            10
        )

        # Publisher for recovery requests
        self.recovery_pub = self.create_publisher(
            String,
            '/planning/recovery_request',
            10
        )

        self.failure_count = 0
        self.max_retries = 3

    def status_callback(self, msg):
        """Monitor execution status"""

        status = msg.data

        if status.startswith('failed:'):
            action_name = status.split(':')[1]
            self.handle_failure(action_name)

    def handle_failure(self, action_name):
        """Handle action failure"""

        self.failure_count += 1

        if self.failure_count >= self.max_retries:
            self.get_logger().error('Max retries reached, aborting')
            return

        self.get_logger().warn(f'Action {action_name} failed, requesting recovery')

        # Request recovery plan
        recovery_msg = String()
        recovery_msg.data = json.dumps({
            'failed_action': action_name,
            'failure_count': self.failure_count
        })
        self.recovery_pub.publish(recovery_msg)
```

### Recovery Planning

Generate alternative plans on failure:

```python
def generate_recovery_plan(self, failed_action, original_instruction):
    """Generate recovery plan using LLM"""

    recovery_prompt = f"""The robot attempted to execute the following task:
"{original_instruction}"

However, the action "{failed_action}" failed.

Please generate an alternative plan that:
1. Avoids the failed action if possible
2. Includes error recovery steps
3. Achieves the same goal

Generate the recovery plan:"""

    # Call LLM with recovery prompt
    plan = self.generate_plan_with_prompt(recovery_prompt)

    return plan
```

## Advanced Techniques

### Few-Shot Learning

Provide examples in the prompt:

```python
FEW_SHOT_EXAMPLES = """
Example 1:
Task: "Bring me the red cup"
Plan:
{
  "reasoning": "Need to find cup, navigate to it, grasp it, and bring to user",
  "actions": [
    {"action": "detect_object", "parameters": {"name": "red_cup"}},
    {"action": "navigate_to", "parameters": {"location": "object"}},
    {"action": "grasp", "parameters": {"object_id": "red_cup"}},
    {"action": "navigate_to", "parameters": {"location": "user"}}
  ]
}

Example 2:
Task: "Clean the table"
Plan:
{
  "reasoning": "Detect objects on table, pick each up, place in appropriate location",
  "actions": [
    {"action": "navigate_to", "parameters": {"location": "table"}},
    {"action": "detect_object", "parameters": {"name": "any"}},
    {"action": "grasp", "parameters": {"object_id": "detected_object"}},
    {"action": "place", "parameters": {"location": "storage"}}
  ]
}

Now generate a plan for the following task:
"""
```

### Hierarchical Planning

Break complex tasks into subtasks:

```python
def hierarchical_planning(self, instruction):
    """Generate high-level plan, then detailed plans for each step"""

    # Step 1: Generate high-level plan
    high_level_prompt = f"""Break down this task into high-level steps:
"{instruction}"

Output as JSON array of step descriptions."""

    high_level_plan = self.call_llm(high_level_prompt)

    # Step 2: Generate detailed plans for each step
    detailed_plans = []
    for step in high_level_plan:
        detailed_prompt = f"""Generate detailed actions for this step:
"{step}"

Output as action sequence."""

        detailed_plan = self.call_llm(detailed_prompt)
        detailed_plans.append(detailed_plan)

    # Step 3: Combine into full plan
    full_plan = self.combine_plans(detailed_plans)

    return full_plan
```

## Exercises

### Exercise 1: Basic LLM Planning

Implement basic LLM planning:
- Set up OpenAI or Anthropic API access
- Create an LLM planner node
- Design a prompt with robot capabilities
- Test with simple commands ("go to kitchen", "wave")
- Measure planning latency

### Exercise 2: Action Validation

Implement action validation:
- Create an action parser that validates LLM outputs
- Define valid actions and parameters
- Test with intentionally invalid plans
- Measure validation accuracy (true positives, false positives)

### Exercise 3: Error Recovery

Implement error recovery:
- Simulate action failures
- Generate recovery plans using LLM
- Compare original and recovery plans
- Test with at least 3 different failure scenarios

## Summary

LLMs enable cognitive planning for humanoid robots. Key takeaways:

- **Prompt engineering**: Well-designed prompts are critical for reliable planning
- **Structured output**: Use JSON for parseable action sequences
- **Validation**: Always validate LLM outputs before execution
- **Error handling**: LLMs can generate recovery plans on failure
- **Chain-of-thought**: Encourage reasoning for complex tasks
- **Latency**: LLM inference takes seconds, plan accordingly

With LLM-based planning, humanoid robots can understand complex instructions and autonomously generate action plans, bringing us closer to truly intelligent robots.

## References

1. Ahn, M., et al. (2022). "Do As I Can, Not As I Say: Grounding Language in Robotic Affordances". *Conference on Robot Learning*. [arXiv:2204.01691](https://arxiv.org/abs/2204.01691)
2. Huang, W., et al. (2022). "Inner Monologue: Embodied Reasoning through Planning with Language Models". *Conference on Robot Learning*. [arXiv:2207.05608](https://arxiv.org/abs/2207.05608)
3. Liang, J., et al. (2023). "Code as Policies: Language Model Programs for Embodied Control". *IEEE International Conference on Robotics and Automation*. [arXiv:2209.07753](https://arxiv.org/abs/2209.07753)
4. Brohan, A., et al. (2023). "RT-2: Vision-Language-Action Models Transfer Web Knowledge to Robotic Control". *arXiv:2307.15818*. [https://arxiv.org/abs/2307.15818](https://arxiv.org/abs/2307.15818)
5. Wei, J., et al. (2022). "Chain-of-Thought Prompting Elicits Reasoning in Large Language Models". *NeurIPS*. [arXiv:2201.11903](https://arxiv.org/abs/2201.11903)
6. OpenAI API Documentation. [https://platform.openai.com/docs/](https://platform.openai.com/docs/)
7. Anthropic Claude API Documentation. [https://docs.anthropic.com/](https://docs.anthropic.com/)
8. Vemprala, S., et al. (2023). "ChatGPT for Robotics: Design Principles and Model Abilities". *Microsoft Technical Report*. [arXiv:2306.17582](https://arxiv.org/abs/2306.17582)
