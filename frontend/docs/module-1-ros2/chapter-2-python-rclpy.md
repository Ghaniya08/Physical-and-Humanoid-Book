---
sidebar_position: 3
sidebar_label: "Python & rclpy"
title: "Chapter 2: Python Programming with rclpy"
description: "Master the rclpy Python library for creating ROS 2 nodes with advanced features like timers, callbacks, and custom messages."
---

import Citation from '@site/src/components/Citation';
import { Bibliography } from '@site/src/components/Citation';

# Chapter 2: Python Programming with rclpy

## Introduction

The rclpy library is the official Python client library for ROS 2<Citation id="1" />. It provides a Pythonic interface for creating nodes, publishers, subscribers, services, and more. While Chapter 1 introduced basic publisher-subscriber patterns, this chapter explores advanced rclpy features that enable you to build robust, production-ready robotic applications.

You'll learn object-oriented patterns for structuring ROS 2 nodes, how to use timers and callbacks for periodic tasks, parameter handling for runtime configuration, and creating custom message types for domain-specific communication. These skills are essential for building maintainable and scalable robotic systems.

By mastering rclpy, you'll be able to leverage Python's extensive ecosystem while building high-performance ROS 2 applications.

## Learning Objectives

By the end of this chapter, you will be able to:

- Write ROS 2 nodes using object-oriented Python patterns
- Implement timers and callbacks for periodic and event-driven tasks
- Handle node parameters for runtime configuration
- Create and use custom message definitions
- Manage node lifecycle and graceful shutdown
- Debug ROS 2 Python nodes effectively

## Prerequisites

Before starting this chapter, you should:

- Have completed [Chapter 1: Nodes, Topics, and Services](./chapter-1-nodes-topics-services.md)
- Understand Python classes, inheritance, and object-oriented programming
- Be familiar with Python type hints and decorators (helpful but not required)

## Object-Oriented Node Design

The recommended pattern for ROS 2 nodes is to create a class that inherits from `rclpy.node.Node`<Citation id="2" />. This approach provides several benefits:

- **Encapsulation**: Node state and behavior are contained in a single class
- **Reusability**: Nodes can be easily instantiated multiple times or subclassed
- **Maintainability**: Clear structure makes code easier to understand and modify
- **Testability**: Classes can be unit tested independently

### Node Class Structure

A well-structured ROS 2 node class typically includes:

```python
class MyNode(Node):
    def __init__(self):
        super().__init__('node_name')
        # Initialize publishers, subscribers, timers
        # Set up parameters
        # Initialize state variables

    def callback_method(self):
        # Handle events (timer, message, service)
        pass

    def helper_method(self):
        # Internal logic
        pass
```

## Timers and Callbacks

Timers enable periodic execution of code without blocking<Citation id="3" />. They're essential for tasks like:

- Publishing sensor data at regular intervals
- Checking system health periodically
- Implementing control loops
- Triggering periodic computations

### Timer Basics

```python
# Create a timer that calls callback every 0.5 seconds
self.timer = self.create_timer(0.5, self.timer_callback)
```

The timer runs in the background, calling your callback function at the specified rate. The callback should complete quickly to avoid blocking other operations.

## Parameters

Parameters allow runtime configuration of nodes without modifying code<Citation id="4" />. They can be set via:

- Command-line arguments
- Launch files
- Parameter files (YAML)
- Runtime using `ros2 param set`

### Declaring and Using Parameters

```python
# Declare parameter with default value
self.declare_parameter('update_rate', 10.0)

# Get parameter value
rate = self.get_parameter('update_rate').value

# Use parameter
self.timer = self.create_timer(1.0 / rate, self.callback)
```

## Code Examples

### Example 1: Advanced Publisher with Timer

This example demonstrates a publisher with configurable rate and custom message formatting.

```python title="examples/advanced_publisher.py" showLineNumbers
import rclpy
from rclpy.node import Node
from std_msgs.msg import String
import random


class AdvancedPublisher(Node):
    def __init__(self):
        super().__init__('advanced_publisher')

        # Declare parameters
        self.declare_parameter('publish_rate', 2.0)
        self.declare_parameter('topic_name', 'sensor_data')

        # Get parameter values
        rate = self.get_parameter('publish_rate').value
        topic = self.get_parameter('topic_name').value

        # Create publisher
        self.publisher = self.create_publisher(String, topic, 10)

        # Create timer with configurable rate
        self.timer = self.create_timer(1.0 / rate, self.timer_callback)

        # Initialize state
        self.message_count = 0

        self.get_logger().info(f'Publishing to {topic} at {rate} Hz')

    def timer_callback(self):
        # Simulate sensor reading
        sensor_value = random.uniform(20.0, 30.0)

        # Create and publish message
        msg = String()
        msg.data = f'Sensor reading: {sensor_value:.2f}°C (msg #{self.message_count})'
        self.publisher.publish(msg)

        self.get_logger().info(f'Published: {msg.data}')
        self.message_count += 1


def main(args=None):
    rclpy.init(args=args)
    node = AdvancedPublisher()

    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    finally:
        node.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
```

**Expected Output**:
```
[INFO] [advanced_publisher]: Publishing to sensor_data at 2.0 Hz
[INFO] [advanced_publisher]: Published: Sensor reading: 25.43°C (msg #0)
[INFO] [advanced_publisher]: Published: Sensor reading: 27.12°C (msg #1)
...
```

**Version Requirements**:
- ROS 2: Humble (22.04) or later
- Python: 3.10+

**How to Run with Parameters**:
```bash
# Default parameters
python3 advanced_publisher.py

# Custom parameters
python3 advanced_publisher.py --ros-args -p publish_rate:=5.0 -p topic_name:=my_topic
```

### Example 2: Subscriber with Message Processing

This example shows a subscriber that processes messages and maintains state.

```python title="examples/message_processor.py" showLineNumbers
import rclpy
from rclpy.node import Node
from std_msgs.msg import String


class MessageProcessor(Node):
    def __init__(self):
        super().__init__('message_processor')

        # Declare parameters
        self.declare_parameter('input_topic', 'sensor_data')
        self.declare_parameter('min_messages', 5)

        topic = self.get_parameter('input_topic').value
        self.min_messages = self.get_parameter('min_messages').value

        # Create subscription
        self.subscription = self.create_subscription(
            String,
            topic,
            self.message_callback,
            10
        )

        # Initialize state
        self.messages_received = 0
        self.message_buffer = []

        self.get_logger().info(f'Listening on {topic}')

    def message_callback(self, msg):
        self.messages_received += 1
        self.message_buffer.append(msg.data)

        # Keep only recent messages
        if len(self.message_buffer) > 10:
            self.message_buffer.pop(0)

        self.get_logger().info(f'Received message #{self.messages_received}: {msg.data}')

        # Process when enough messages collected
        if self.messages_received >= self.min_messages:
            self.process_messages()

    def process_messages(self):
        self.get_logger().info(f'Processing {len(self.message_buffer)} messages...')
        # Add your processing logic here
        self.get_logger().info('Processing complete')

        # Reset counter
        self.messages_received = 0


def main(args=None):
    rclpy.init(args=args)
    node = MessageProcessor()

    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    finally:
        node.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
```

**Expected Output**:
```
[INFO] [message_processor]: Listening on sensor_data
[INFO] [message_processor]: Received message #1: Sensor reading: 25.43°C (msg #0)
[INFO] [message_processor]: Received message #2: Sensor reading: 27.12°C (msg #1)
...
[INFO] [message_processor]: Processing 5 messages...
[INFO] [message_processor]: Processing complete
```

### Example 3: Custom Message Usage

This example demonstrates creating and using a custom message type.

```python title="examples/custom_message_example.py" showLineNumbers
import rclpy
from rclpy.node import Node
from geometry_msgs.msg import Twist
import math


class RobotController(Node):
    def __init__(self):
        super().__init__('robot_controller')

        # Publisher for velocity commands
        self.cmd_vel_pub = self.create_publisher(Twist, 'cmd_vel', 10)

        # Timer for control loop
        self.timer = self.create_timer(0.1, self.control_loop)

        # State variables
        self.time = 0.0

        self.get_logger().info('Robot controller started')

    def control_loop(self):
        # Create Twist message (velocity command)
        cmd = Twist()

        # Generate circular motion pattern
        cmd.linear.x = 0.5  # Forward velocity (m/s)
        cmd.angular.z = 0.5 * math.sin(self.time)  # Angular velocity (rad/s)

        # Publish command
        self.cmd_vel_pub.publish(cmd)

        self.get_logger().info(
            f'Cmd: linear={cmd.linear.x:.2f}, angular={cmd.angular.z:.2f}'
        )

        self.time += 0.1


def main(args=None):
    rclpy.init(args=args)
    node = RobotController()

    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    finally:
        node.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
```

**Expected Output**:
```
[INFO] [robot_controller]: Robot controller started
[INFO] [robot_controller]: Cmd: linear=0.50, angular=0.00
[INFO] [robot_controller]: Cmd: linear=0.50, angular=0.05
[INFO] [robot_controller]: Cmd: linear=0.50, angular=0.10
...
```

## Exercises

### Exercise 1: Configurable Temperature Monitor

**Objective**: Create a node that monitors temperature and alerts when thresholds are exceeded.

**Instructions**:
1. Create a subscriber to the `temperature` topic (Float32 messages)
2. Add parameters for `min_temp` and `max_temp` thresholds
3. Log a warning when temperature is outside the range
4. Keep track of how many warnings have been issued

**Expected Outcome**:
Your node should log warnings like: "WARNING: Temperature 32.5°C exceeds maximum 30.0°C (warning #3)"

### Exercise 2: Multi-Rate Publisher

**Objective**: Practice using multiple timers in a single node.

**Instructions**:
1. Create a node with two publishers: `fast_data` and `slow_data`
2. Use one timer to publish to `fast_data` at 10 Hz
3. Use another timer to publish to `slow_data` at 1 Hz
4. Each message should include a timestamp and counter

**Expected Outcome**:
You should see fast messages 10 times per second and slow messages once per second.

### Exercise 3: Parameter Callback

**Objective**: Learn to handle parameter changes at runtime.

**Instructions**:
1. Create a node with a `message_prefix` parameter
2. Add a parameter callback that detects when the parameter changes
3. Update the published messages to use the new prefix
4. Test by changing the parameter with: `ros2 param set /node_name message_prefix "New prefix:"`

**Expected Outcome**:
Messages should immediately reflect the new prefix when you change the parameter.

## Summary

In this chapter, you learned advanced rclpy features for building robust ROS 2 nodes in Python. You explored object-oriented node design patterns, timers for periodic execution, parameters for runtime configuration, and working with custom message types.

The object-oriented approach to node design provides encapsulation, reusability, and maintainability. Timers enable non-blocking periodic execution, essential for control loops and sensor polling. Parameters allow flexible configuration without code changes, making nodes more reusable across different robots and scenarios.

These patterns form the foundation for professional ROS 2 development. By combining publishers, subscribers, timers, and parameters, you can build complex robotic behaviors from simple, composable components.

**Key Takeaways**:
- Inherit from `rclpy.node.Node` for object-oriented node design
- Use timers for periodic tasks without blocking
- Declare parameters for runtime configuration
- Handle callbacks efficiently to avoid blocking other operations
- Use type hints and proper error handling for robust code
- The `geometry_msgs` package provides common message types for robotics

## References

<Bibliography references={[
  {
    id: "1",
    type: "documentation",
    authors: ["Open Robotics"],
    year: 2024,
    title: "ROS 2 Documentation: rclpy API",
    url: "https://docs.ros2.org/latest/api/rclpy/",
    accessed_date: "2026-02-03"
  },
  {
    id: "2",
    type: "documentation",
    authors: ["Open Robotics"],
    year: 2024,
    title: "ROS 2 Documentation: Writing a Simple Publisher and Subscriber (Python)",
    url: "https://docs.ros.org/en/rolling/Tutorials/Beginner-Client-Libraries/Writing-A-Simple-Py-Publisher-And-Subscriber.html",
    accessed_date: "2026-02-03"
  },
  {
    id: "3",
    type: "documentation",
    authors: ["Open Robotics"],
    year: 2024,
    title: "ROS 2 Documentation: Using Timers",
    url: "https://docs.ros.org/en/rolling/Tutorials/Intermediate/Writing-an-Action-Server-Client/Py.html",
    accessed_date: "2026-02-03"
  },
  {
    id: "4",
    type: "documentation",
    authors: ["Open Robotics"],
    year: 2024,
    title: "ROS 2 Documentation: Understanding Parameters",
    url: "https://docs.ros.org/en/rolling/Tutorials/Beginner-CLI-Tools/Understanding-ROS2-Parameters/Understanding-ROS2-Parameters.html",
    accessed_date: "2026-02-03"
  }
]} />

## What's Next

- Continue to [Chapter 3: URDF for Humanoid Robots](./chapter-3-urdf-modeling.md) to learn robot modeling
- Explore the [rclpy API documentation](https://docs.ros2.org/latest/api/rclpy/) for advanced features
- Try building a state machine using timers and callbacks
