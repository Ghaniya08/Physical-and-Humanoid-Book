---
sidebar_position: 4
sidebar_label: "URDF Modeling"
title: "Chapter 3: URDF for Humanoid Robots"
description: "Learn to model humanoid robots using URDF with accurate kinematics, geometry, and sensor integration."
---

import Citation from '@site/src/components/Citation';
import { Bibliography } from '@site/src/components/Citation';

# Chapter 3: URDF for Humanoid Robots

## Introduction

The Unified Robot Description Format (URDF) is an XML-based format for representing robot models in ROS<Citation id="1" />. URDF files describe a robot's kinematic structure, visual appearance, collision geometry, and physical properties. For humanoid robots, URDF enables you to define complex kinematic chains for arms, legs, torso, and head.

Understanding URDF is essential for simulation, visualization, and motion planning. Whether you're working with Gazebo, RViz, or MoveIt, URDF serves as the common language for describing robot geometry and kinematics.

This chapter teaches you to create URDF models for humanoid robots, from simple rigid bodies to complex articulated structures with multiple degrees of freedom.

## Learning Objectives

By the end of this chapter, you will be able to:

- Create URDF files with links and joints
- Define kinematic chains for humanoid robot limbs
- Add visual and collision geometry
- Specify joint limits and dynamics
- Integrate sensors into robot models
- Visualize robots in RViz

## Prerequisites

Before starting this chapter, you should:

- Have completed [Chapter 1: Nodes, Topics, and Services](./chapter-1-nodes-topics-services.md)
- Understand basic XML syntax
- Be familiar with 3D coordinate systems and transformations
- Have RViz installed for visualization

## URDF Structure

A URDF file consists of two main elements<Citation id="2" />:

- **Links**: Rigid bodies that represent robot parts (base, limbs, sensors)
- **Joints**: Connections between links that define motion constraints

### Links

Links define the physical and visual properties of robot parts:

```xml
<link name="base_link">
  <visual>
    <geometry>
      <box size="0.5 0.3 0.2"/>
    </geometry>
    <material name="blue">
      <color rgba="0 0 0.8 1"/>
    </material>
  </visual>
  <collision>
    <geometry>
      <box size="0.5 0.3 0.2"/>
    </geometry>
  </collision>
  <inertial>
    <mass value="10.0"/>
    <inertia ixx="0.1" ixy="0" ixz="0" iyy="0.1" iyz="0" izz="0.1"/>
  </inertial>
</link>
```

### Joints

Joints connect links and define how they move relative to each other:

```xml
<joint name="shoulder_joint" type="revolute">
  <parent link="torso"/>
  <child link="upper_arm"/>
  <origin xyz="0.2 0 0.5" rpy="0 0 0"/>
  <axis xyz="0 1 0"/>
  <limit lower="-1.57" upper="1.57" effort="100" velocity="1.0"/>
</joint>
```

## Joint Types

URDF supports several joint types<Citation id="3" />:

- **Fixed**: No motion (rigid connection)
- **Revolute**: Rotation around an axis with limits
- **Continuous**: Unlimited rotation around an axis
- **Prismatic**: Linear motion along an axis with limits
- **Floating**: 6 DOF (rarely used)
- **Planar**: Motion in a plane (rarely used)

For humanoid robots, you'll primarily use revolute joints for limbs and fixed joints for rigid connections.

## Code Examples

### Example 1: Basic Robot Model

This example creates a simple two-link robot with one revolute joint.

```xml title="examples/basic_robot.urdf" showLineNumbers
<?xml version="1.0"?>
<robot name="basic_robot">

  <!-- Base link -->
  <link name="base_link">
    <visual>
      <geometry>
        <box size="0.3 0.3 0.1"/>
      </geometry>
      <material name="gray">
        <color rgba="0.5 0.5 0.5 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <box size="0.3 0.3 0.1"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="5.0"/>
      <inertia ixx="0.05" ixy="0" ixz="0" iyy="0.05" iyz="0" izz="0.05"/>
    </inertial>
  </link>

  <!-- Arm link -->
  <link name="arm_link">
    <visual>
      <geometry>
        <cylinder length="0.5" radius="0.05"/>
      </geometry>
      <origin xyz="0 0 0.25" rpy="0 0 0"/>
      <material name="blue">
        <color rgba="0 0 0.8 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <cylinder length="0.5" radius="0.05"/>
      </geometry>
      <origin xyz="0 0 0.25" rpy="0 0 0"/>
    </collision>
    <inertial>
      <mass value="1.0"/>
      <origin xyz="0 0 0.25" rpy="0 0 0"/>
      <inertia ixx="0.02" ixy="0" ixz="0" iyy="0.02" iyz="0" izz="0.001"/>
    </inertial>
  </link>

  <!-- Joint connecting base to arm -->
  <joint name="base_to_arm" type="revolute">
    <parent link="base_link"/>
    <child link="arm_link"/>
    <origin xyz="0 0 0.05" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-1.57" upper="1.57" effort="50" velocity="1.0"/>
  </joint>

</robot>
```

**How to Visualize**:
```bash
# Install urdf_tutorial if needed
sudo apt install ros-humble-urdf-tutorial

# Visualize in RViz
ros2 launch urdf_tutorial display.launch.py model:=basic_robot.urdf
```

### Example 2: Humanoid Arm

This example creates a more complex humanoid arm with shoulder, elbow, and wrist joints.

```xml title="examples/humanoid_arm.urdf" showLineNumbers
<?xml version="1.0"?>
<robot name="humanoid_arm">

  <!-- Torso (fixed base) -->
  <link name="torso">
    <visual>
      <geometry>
        <box size="0.3 0.5 0.6"/>
      </geometry>
      <material name="gray">
        <color rgba="0.7 0.7 0.7 1"/>
      </material>
    </visual>
  </link>

  <!-- Upper arm -->
  <link name="upper_arm">
    <visual>
      <geometry>
        <cylinder length="0.3" radius="0.04"/>
      </geometry>
      <origin xyz="0 0 -0.15" rpy="0 0 0"/>
      <material name="blue">
        <color rgba="0.2 0.2 0.8 1"/>
      </material>
    </visual>
  </link>

  <!-- Forearm -->
  <link name="forearm">
    <visual>
      <geometry>
        <cylinder length="0.25" radius="0.035"/>
      </geometry>
      <origin xyz="0 0 -0.125" rpy="0 0 0"/>
      <material name="blue">
        <color rgba="0.2 0.2 0.8 1"/>
      </material>
    </visual>
  </link>

  <!-- Hand -->
  <link name="hand">
    <visual>
      <geometry>
        <box size="0.08 0.12 0.04"/>
      </geometry>
      <material name="skin">
        <color rgba="0.9 0.7 0.6 1"/>
      </material>
    </visual>
  </link>

  <!-- Shoulder joint (revolute) -->
  <joint name="shoulder_joint" type="revolute">
    <parent link="torso"/>
    <child link="upper_arm"/>
    <origin xyz="0.15 0.25 0.2" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-3.14" upper="3.14" effort="100" velocity="2.0"/>
  </joint>

  <!-- Elbow joint (revolute) -->
  <joint name="elbow_joint" type="revolute">
    <parent link="upper_arm"/>
    <child link="forearm"/>
    <origin xyz="0 0 -0.3" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="0" upper="2.5" effort="50" velocity="2.0"/>
  </joint>

  <!-- Wrist joint (revolute) -->
  <joint name="wrist_joint" type="revolute">
    <parent link="forearm"/>
    <child link="hand"/>
    <origin xyz="0 0 -0.25" rpy="0 0 0"/>
    <axis xyz="1 0 0"/>
    <limit lower="-1.57" upper="1.57" effort="20" velocity="2.0"/>
  </joint>

</robot>
```

**Kinematic Chain**:
```
torso → shoulder_joint → upper_arm → elbow_joint → forearm → wrist_joint → hand
```

## Exercises

### Exercise 1: Create a Simple Leg

**Objective**: Practice creating a kinematic chain for a humanoid leg.

**Instructions**:
1. Create a URDF file with links for: hip, thigh, shin, foot
2. Add revolute joints for: hip, knee, ankle
3. Set appropriate joint limits (hip: ±90°, knee: 0-150°, ankle: ±45°)
4. Visualize in RViz

**Expected Outcome**:
A 3-DOF leg that can be visualized and moved using the joint_state_publisher GUI.

### Exercise 2: Add Collision Geometry

**Objective**: Learn the difference between visual and collision geometry.

**Instructions**:
1. Take the basic_robot.urdf example
2. Add `<collision>` tags to all links
3. Make collision geometry simpler than visual geometry (use boxes instead of complex shapes)
4. Visualize both in RViz

**Expected Outcome**:
Understanding that collision geometry should be simpler for efficient physics simulation.

### Exercise 3: Add a Camera Sensor

**Objective**: Learn to integrate sensors into URDF models.

**Instructions**:
1. Add a new link called "camera_link" to the humanoid arm
2. Attach it to the hand with a fixed joint
3. Add a small box for visual representation
4. Add a Gazebo camera plugin (research the syntax)

**Expected Outcome**:
A camera mounted on the robot hand that can be used in simulation.

## Summary

In this chapter, you learned to model humanoid robots using URDF. You explored the structure of URDF files with links and joints, created kinematic chains for robot limbs, and visualized models in RViz.

URDF is the foundation for robot simulation and visualization in ROS. Links define the physical structure, while joints define how parts move relative to each other. For humanoid robots, revolute joints enable articulated motion of arms, legs, and other limbs.

Understanding URDF enables you to work with any robot in the ROS ecosystem. Whether you're simulating in Gazebo, planning motions with MoveIt, or visualizing in RViz, URDF provides the common description format.

**Key Takeaways**:
- URDF uses XML to describe robot kinematics and geometry
- Links represent rigid bodies with visual, collision, and inertial properties
- Joints connect links and define motion constraints
- Revolute joints are most common for humanoid robot limbs
- Visual geometry can be more detailed than collision geometry
- RViz is the primary tool for visualizing URDF models
- URDF models can include sensors for simulation

## References

<Bibliography references={[
  {
    id: "1",
    type: "documentation",
    authors: ["Open Robotics"],
    year: 2024,
    title: "ROS 2 Documentation: URDF Overview",
    url: "https://docs.ros.org/en/rolling/Tutorials/Intermediate/URDF/URDF-Main.html",
    accessed_date: "2026-02-03"
  },
  {
    id: "2",
    type: "documentation",
    authors: ["Open Robotics"],
    year: 2024,
    title: "ROS 2 Documentation: Building a Visual Robot Model with URDF",
    url: "https://docs.ros.org/en/rolling/Tutorials/Intermediate/URDF/Building-a-Visual-Robot-Model-with-URDF-from-Scratch.html",
    accessed_date: "2026-02-03"
  },
  {
    id: "3",
    type: "documentation",
    authors: ["Open Robotics"],
    year: 2024,
    title: "URDF XML Specification",
    url: "http://wiki.ros.org/urdf/XML",
    accessed_date: "2026-02-03"
  }
]} />

## What's Next

- Proceed to [Module 2: Digital Twin Simulation](../module-2-digital-twin/index.md) to learn physics simulation with Gazebo
- Explore [xacro](https://docs.ros.org/en/rolling/Tutorials/Intermediate/URDF/Using-Xacro-to-Clean-Up-a-URDF-File.html) for creating modular, reusable URDF files
- Try modeling your own robot design
