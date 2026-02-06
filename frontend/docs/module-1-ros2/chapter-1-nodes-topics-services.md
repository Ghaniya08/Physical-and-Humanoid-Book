---
sidebar_position: 2
sidebar_label: "Nodes & Topics"
title: "Chapter 1: ROS 2 Nodes, Topics, and Services"
description: "Learn the fundamental communication patterns in ROS 2 including publish-subscribe and request-response models."
---

import Citation from '@site/src/components/Citation';
import { Bibliography } from '@site/src/components/Citation';

# Chapter 1: ROS 2 Nodes, Topics, and Services

## Introduction

Robot Operating System 2 (ROS 2) is a middleware framework that provides communication infrastructure for robotic applications<Citation id="1" />. Unlike its predecessor ROS 1, ROS 2 uses the Data Distribution Service (DDS) standard for inter-process communication<Citation id="2" />, enabling improved real-time performance and security.

At the heart of ROS 2 are three fundamental concepts: nodes, topics, and services. Nodes are independent processes that perform computation. Topics enable nodes to exchange messages using a publish-subscribe pattern. Services provide synchronous request-response communication between nodes. Understanding these patterns is essential for building any ROS 2 application.

This chapter introduces these core concepts through explanations, diagrams, and practical code examples. By the end, you'll be able to create your first ROS 2 nodes and understand how they communicate.

## Learning Objectives

By the end of this chapter, you will be able to:

- Explain the difference between ROS 2 topics and services
- Create a simple publisher node that sends messages
- Create a subscriber node that receives and processes messages
- Visualize ROS 2 communication graphs using command-line tools
- Understand Quality of Service (QoS) settings for message delivery

## Prerequisites

Before starting this chapter, you should:

- Have ROS 2 Humble (or later) installed on Ubuntu 22.04 or compatible system
- Be comfortable with basic Python programming (functions, classes, imports)
- Understand basic command-line operations (cd, ls, running scripts)

## ROS 2 Nodes

A **node** is an independent process that performs a specific task in a robotic system<Citation id="3" />. Nodes are the building blocks of ROS 2 applications. Each node should have a single, well-defined purpose, such as:

- Reading sensor data from a camera
- Processing images to detect objects
- Controlling motor speeds
- Planning navigation paths

Nodes communicate with each other through topics and services, forming a distributed system. This modular architecture allows you to:

- Develop and test components independently
- Reuse nodes across different robots
- Replace or upgrade individual nodes without affecting the entire system
- Run nodes on different computers in a network

### Node Lifecycle

Every ROS 2 node goes through a lifecycle:

1. **Initialization**: Node is created and configured
2. **Active**: Node performs its main work (publishing, subscribing, processing)
3. **Shutdown**: Node cleans up resources and exits gracefully

## Topics: Publish-Subscribe Communication

**Topics** implement the publish-subscribe pattern for one-to-many, continuous communication<Citation id="4" />. This pattern is ideal for streaming data like sensor readings, robot state, or camera images.

### How Topics Work

- **Publishers** send messages to a named topic
- **Subscribers** receive messages from topics they're interested in
- Multiple publishers can send to the same topic
- Multiple subscribers can receive from the same topic
- Publishers and subscribers are decoupled—they don't need to know about each other

### When to Use Topics

Use topics for:
- Continuous data streams (sensor readings, video feeds)
- Broadcasting information to multiple nodes
- Asynchronous communication where timing isn't critical
- High-frequency data (100+ Hz)

## Services: Request-Response Communication

**Services** implement the request-response pattern for one-to-one, occasional communication<Citation id="5" />. This pattern is ideal for triggering actions or querying information.

### How Services Work

- **Service servers** provide a service and wait for requests
- **Service clients** send requests and wait for responses
- Communication is synchronous—the client blocks until it receives a response
- Only one client can be served at a time per service call

### When to Use Services

Use services for:
- Triggering actions (start/stop motors, capture image)
- Querying state (get current position, check battery level)
- Infrequent operations (calibration, configuration changes)
- Operations that require confirmation of completion

## Code Examples

### Example 1: Simple Publisher

This example creates a basic ROS 2 publisher that sends string messages every second.

```python title="examples/simple_publisher.py" showLineNumbers
import rclpy
from rclpy.node import Node
from std_msgs.msg import String


class SimplePublisher(Node):
    def __init__(self):
        super().__init__('simple_publisher')
        self.publisher = self.create_publisher(String, 'chatter', 10)
        self.timer = self.create_timer(1.0, self.timer_callback)
        self.counter = 0

    def timer_callback(self):
        msg = String()
        msg.data = f'Hello, ROS 2! Message #{self.counter}'
        self.publisher.publish(msg)
        self.get_logger().info(f'Publishing: "{msg.data}"')
        self.counter += 1


def main(args=None):
    rclpy.init(args=args)
    node = SimplePublisher()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()


if __name__ == '__main__':
    main()
```

**Expected Output**:
```
[INFO] [simple_publisher]: Publishing: "Hello, ROS 2! Message #0"
[INFO] [simple_publisher]: Publishing: "Hello, ROS 2! Message #1"
[INFO] [simple_publisher]: Publishing: "Hello, ROS 2! Message #2"
...
```

**Version Requirements**:
- ROS 2: Humble (22.04) or later
- Python: 3.10+
- rclpy: 3.3.0+

**How to Run**:
```bash
python3 simple_publisher.py
```

### Example 2: Simple Subscriber

This example creates a subscriber that receives and displays messages from the publisher.

```python title="examples/simple_subscriber.py" showLineNumbers
import rclpy
from rclpy.node import Node
from std_msgs.msg import String


class SimpleSubscriber(Node):
    def __init__(self):
        super().__init__('simple_subscriber')
        self.subscription = self.create_subscription(
            String,
            'chatter',
            self.listener_callback,
            10
        )

    def listener_callback(self, msg):
        self.get_logger().info(f'Received: "{msg.data}"')


def main(args=None):
    rclpy.init(args=args)
    node = SimpleSubscriber()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()


if __name__ == '__main__':
    main()
```

**Expected Output**:
```
[INFO] [simple_subscriber]: Received: "Hello, ROS 2! Message #0"
[INFO] [simple_subscriber]: Received: "Hello, ROS 2! Message #1"
[INFO] [simple_subscriber]: Received: "Hello, ROS 2! Message #2"
...
```

**How to Run**:
```bash
# In terminal 1:
python3 simple_publisher.py

# In terminal 2:
python3 simple_subscriber.py
```

## Exercises

### Exercise 1: Create a Temperature Publisher

**Objective**: Practice creating a custom publisher that sends sensor data.

**Instructions**:
1. Create a new Python file `temperature_publisher.py`
2. Define a publisher that sends Float32 messages to the `temperature` topic
3. Use a timer to publish a random temperature value (20-30°C) every 2 seconds
4. Add logging to display each published value

**Expected Outcome**:
When you run your node, you should see temperature values being published and logged to the console. You can verify with `ros2 topic echo /temperature`.

**Hints**:
- Use `from std_msgs.msg import Float32`
- Use `random.uniform(20.0, 30.0)` for temperature values
- Set timer period to 2.0 seconds

### Exercise 2: Create a Message Counter

**Objective**: Practice creating a subscriber that processes messages.

**Instructions**:
1. Create a new Python file `message_counter.py`
2. Subscribe to the `chatter` topic
3. Count the number of messages received
4. Log the count every time a message arrives

**Expected Outcome**:
Your subscriber should display: "Received message #1", "Received message #2", etc.

### Exercise 3: Visualize the Communication Graph

**Objective**: Learn to use ROS 2 command-line tools.

**Instructions**:
1. Start the simple_publisher.py and simple_subscriber.py nodes
2. In a new terminal, run: `ros2 node list`
3. Run: `ros2 topic list`
4. Run: `ros2 topic info /chatter`
5. Run: `ros2 topic echo /chatter`

**Expected Outcome**:
You should see both nodes listed, the chatter topic, and be able to view messages in real-time.

## Summary

In this chapter, you learned the fundamental communication patterns in ROS 2: topics for publish-subscribe messaging and services for request-response interactions. You created your first publisher and subscriber nodes using Python and the rclpy library, and explored how to visualize ROS 2 communication graphs.

These communication patterns form the foundation of all ROS 2 applications. Topics are ideal for continuous data streams like sensor readings, while services are better suited for occasional requests like triggering actions or querying state. Understanding when to use each pattern is crucial for designing efficient robotic systems.

The modular node-based architecture allows you to build complex systems from simple, reusable components. Each node has a single responsibility and communicates with others through well-defined interfaces.

**Key Takeaways**:
- Nodes are independent processes that perform specific tasks in ROS 2
- Topics use publish-subscribe for one-to-many, continuous communication
- Services use request-response for one-to-one, occasional communication
- The rclpy library provides a Pythonic interface for creating ROS 2 nodes
- ROS 2 command-line tools help visualize and debug communication
- Quality of Service (QoS) settings control message delivery guarantees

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
    title: "ROS 2 Documentation: DDS and ROS Middleware Implementations",
    url: "https://docs.ros.org/en/rolling/Concepts/About-Different-Middleware-Vendors.html",
    accessed_date: "2026-02-03"
  },
  {
    id: "3",
    type: "documentation",
    authors: ["Open Robotics"],
    year: 2024,
    title: "ROS 2 Documentation: Understanding Nodes",
    url: "https://docs.ros.org/en/rolling/Tutorials/Beginner-CLI-Tools/Understanding-ROS2-Nodes/Understanding-ROS2-Nodes.html",
    accessed_date: "2026-02-03"
  },
  {
    id: "4",
    type: "documentation",
    authors: ["Open Robotics"],
    year: 2024,
    title: "ROS 2 Documentation: Understanding Topics",
    url: "https://docs.ros.org/en/rolling/Tutorials/Beginner-CLI-Tools/Understanding-ROS2-Topics/Understanding-ROS2-Topics.html",
    accessed_date: "2026-02-03"
  },
  {
    id: "5",
    type: "documentation",
    authors: ["Open Robotics"],
    year: 2024,
    title: "ROS 2 Documentation: Understanding Services",
    url: "https://docs.ros.org/en/rolling/Tutorials/Beginner-CLI-Tools/Understanding-ROS2-Services/Understanding-ROS2-Services.html",
    accessed_date: "2026-02-03"
  }
]} />

## What's Next

- Continue to [Chapter 2: Python Programming with rclpy](./chapter-2-python-rclpy.md) to learn advanced rclpy features
- Explore the [official ROS 2 tutorials](https://docs.ros.org/en/rolling/Tutorials.html) for more examples
- Try building a multi-node system with publishers and subscribers
