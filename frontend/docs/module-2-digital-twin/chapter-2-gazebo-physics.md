---
title: Gazebo Physics Engine
description: Master Gazebo's physics engine for simulating humanoid robots with accurate dynamics, collisions, and constraints
keywords: [Gazebo, physics engine, ODE, Bullet, DART, SDF, world files, humanoid simulation]
sidebar_position: 2
---

# Gazebo Physics Engine

## Introduction

Gazebo is the most widely used physics simulator in the ROS ecosystem. It provides a complete simulation environment where you can test robot behaviors, sensor configurations, and control algorithms before deploying to physical hardware. For humanoid robots, Gazebo offers the physics fidelity needed to simulate complex dynamics like bipedal walking, balance control, and whole-body manipulation.

In this chapter, you'll learn how to configure Gazebo's physics engine, set up simulation worlds for humanoid robots, define collision geometry and contact parameters, and tune solver settings for stable, accurate simulation. You'll also learn how to choose between different physics engines (ODE, Bullet, DART) based on your simulation requirements.

By the end of this chapter, you'll be able to create custom Gazebo worlds and configure physics parameters to match your robot's real-world behavior.

## Learning Objectives

By the end of this chapter, you will be able to:
- Install and configure Gazebo for ROS 2 integration
- Create SDF world files with custom physics parameters
- Configure gravity, friction, and contact properties
- Define collision geometry for humanoid robot links
- Choose appropriate physics engines for different simulation scenarios
- Tune solver parameters for stability and performance
- Debug common physics simulation issues

## Prerequisites

- Completion of [Chapter 1: Physics Simulation Fundamentals](./chapter-1-physics-fundamentals.md)
- Understanding of URDF robot models from [Module 1](../module-1-ros2/chapter-4-urdf-modeling.md)
- ROS 2 installed (Humble or later)
- Basic command-line proficiency

## Gazebo Architecture Overview

### Gazebo Components

Gazebo consists of several key components:

1. **Gazebo Server (gzserver)**: Runs the physics simulation and sensor generation
2. **Gazebo Client (gzclient)**: Provides the 3D visualization GUI
3. **Physics Engines**: Pluggable backends (ODE, Bullet, DART, Simbody)
4. **Sensor Plugins**: Simulate cameras, LiDAR, IMUs, etc.
5. **Model Database**: Repository of pre-built robot and object models

:::tip Architecture Benefit
The client-server architecture allows you to run physics simulation on a powerful server while viewing results on a lightweight client, or run headless simulations without GUI overhead.
:::

### SDF (Simulation Description Format)

Gazebo uses **SDF** (Simulation Description Format) to describe worlds, models, and physics parameters. While URDF describes robot kinematics, SDF extends this with:

- Physics engine configuration
- Sensor definitions
- Plugin specifications
- World environment (lighting, terrain, objects)
- Multiple models in a single file

SDF is more expressive than URDF but less widely supported outside Gazebo.

## Installing Gazebo for ROS 2

### Installation

For ROS 2 Humble on Ubuntu 22.04:

```bash
# Install Gazebo Fortress (recommended for ROS 2 Humble)
sudo apt update
sudo apt install ros-humble-ros-gz

# Verify installation
gz sim --version
```

For ROS 2 Jazzy, use Gazebo Harmonic:

```bash
sudo apt install ros-jazzy-ros-gz
```

:::warning Version Compatibility
Gazebo versions are tightly coupled to ROS 2 distributions. Always use the recommended Gazebo version for your ROS 2 release to avoid compatibility issues.
:::

### Testing the Installation

Launch an empty Gazebo world:

```bash
gz sim empty.sdf
```

You should see the Gazebo GUI with an empty world containing only a ground plane.

## Creating Your First World File

### Basic World Structure

Create a file `basic_world.sdf`:

```xml
<?xml version="1.0" ?>
<sdf version="1.8">
  <world name="basic_world">

    <!-- Physics engine configuration -->
    <physics name="1ms" type="ode">
      <max_step_size>0.001</max_step_size>
      <real_time_factor>1.0</real_time_factor>
      <real_time_update_rate>1000</real_time_update_rate>
    </physics>

    <!-- Lighting -->
    <light type="directional" name="sun">
      <cast_shadows>true</cast_shadows>
      <pose>0 0 10 0 0 0</pose>
      <diffuse>0.8 0.8 0.8 1</diffuse>
      <specular>0.2 0.2 0.2 1</specular>
      <attenuation>
        <range>1000</range>
        <constant>0.9</constant>
        <linear>0.01</linear>
        <quadratic>0.001</quadratic>
      </attenuation>
      <direction>-0.5 0.1 -0.9</direction>
    </light>

    <!-- Ground plane -->
    <model name="ground_plane">
      <static>true</static>
      <link name="link">
        <collision name="collision">
          <geometry>
            <plane>
              <normal>0 0 1</normal>
              <size>100 100</size>
            </plane>
          </geometry>
          <surface>
            <friction>
              <ode>
                <mu>1.0</mu>
                <mu2>1.0</mu2>
              </ode>
            </friction>
          </surface>
        </collision>
        <visual name="visual">
          <geometry>
            <plane>
              <normal>0 0 1</normal>
              <size>100 100</size>
            </plane>
          </geometry>
          <material>
            <ambient>0.8 0.8 0.8 1</ambient>
            <diffuse>0.8 0.8 0.8 1</diffuse>
          </material>
        </visual>
      </link>
    </model>

  </world>
</sdf>
```

Launch this world:

```bash
gz sim basic_world.sdf
```

### Understanding Physics Configuration

The `<physics>` tag controls simulation behavior:

- **max_step_size**: Time step in seconds (0.001 = 1ms)
- **real_time_factor**: Target speed relative to real time (1.0 = real-time)
- **real_time_update_rate**: Physics updates per second (1000 Hz for 1ms steps)

**Rule of thumb**: `real_time_update_rate = 1.0 / max_step_size`

## Physics Engine Selection

### Available Engines

Gazebo supports multiple physics engines, each with different characteristics:

#### ODE (Open Dynamics Engine)

- **Pros**: Fast, stable, well-tested, good for rigid body dynamics
- **Cons**: Less accurate for complex constraints, older codebase
- **Best for**: General-purpose robotics simulation, wheeled robots, simple manipulators

```xml
<physics name="ode_physics" type="ode">
  <max_step_size>0.001</max_step_size>
  <real_time_factor>1.0</real_time_factor>
</physics>
```

#### Bullet

- **Pros**: Fast, good collision detection, widely used in games
- **Cons**: Can be unstable with complex constraint chains
- **Best for**: Multi-robot scenarios, environments with many objects

```xml
<physics name="bullet_physics" type="bullet">
  <max_step_size>0.001</max_step_size>
  <real_time_factor>1.0</real_time_factor>
  <bullet>
    <solver>
      <type>sequential_impulse</type>
      <iters>50</iters>
      <sor>1.3</sor>
    </solver>
  </bullet>
</physics>
```

#### DART (Dynamic Animation and Robotics Toolkit)

- **Pros**: Most accurate, excellent for complex articulated systems, supports soft bodies
- **Cons**: Slower than ODE/Bullet, more complex configuration
- **Best for**: Humanoid robots, complex manipulation, high-fidelity simulation

```xml
<physics name="dart_physics" type="dart">
  <max_step_size>0.001</max_step_size>
  <real_time_factor>1.0</real_time_factor>
  <dart>
    <solver>
      <solver_type>dantzig</solver_type>
    </solver>
    <collision_detector>bullet</collision_detector>
  </dart>
</physics>
```

:::tip Recommendation for Humanoids
Use **DART** for humanoid robot simulation. Its superior constraint handling and accuracy are worth the performance cost for bipedal dynamics.
:::

## Configuring Gravity and Global Physics

### Gravity Settings

Earth's gravity is approximately 9.81 m/s² downward (negative Z):

```xml
<physics name="default_physics" type="ode">
  <gravity>0 0 -9.81</gravity>
  <max_step_size>0.001</max_step_size>
  <real_time_factor>1.0</real_time_factor>
</physics>
```

For testing, you can modify gravity:
- **Reduced gravity** (e.g., Moon: `0 0 -1.62`): Easier balance, slower falls
- **Zero gravity** (`0 0 0`): Test manipulation without gravity effects
- **Increased gravity** (`0 0 -15`): Stress-test control algorithms

### Solver Configuration

The solver iteratively computes constraint forces. More iterations = more accurate but slower.

```xml
<physics name="high_precision" type="ode">
  <max_step_size>0.001</max_step_size>
  <real_time_factor>1.0</real_time_factor>
  <ode>
    <solver>
      <type>quick</type>
      <iters>100</iters>
      <sor>1.3</sor>
    </solver>
    <constraints>
      <cfm>0.0</cfm>
      <erp>0.2</erp>
      <contact_max_correcting_vel>100.0</contact_max_correcting_vel>
      <contact_surface_layer>0.001</contact_surface_layer>
    </constraints>
  </ode>
</physics>
```

**Key parameters**:
- **iters**: Solver iterations (50-200 for humanoids)
- **sor**: Successive over-relaxation factor (1.0-1.3)
- **cfm**: Constraint force mixing (softness, 0 = hard constraints)
- **erp**: Error reduction parameter (0.1-0.8, higher = faster correction)

## Collision Geometry and Contact Properties

### Defining Collision Shapes

Collision geometry should be simpler than visual geometry for performance:

```xml
<link name="torso">
  <!-- Visual geometry (detailed mesh) -->
  <visual name="visual">
    <geometry>
      <mesh>
        <uri>model://humanoid/meshes/torso.dae</uri>
      </mesh>
    </geometry>
  </visual>

  <!-- Collision geometry (simplified box) -->
  <collision name="collision">
    <geometry>
      <box>
        <size>0.3 0.2 0.5</size>
      </box>
    </geometry>
  </collision>

  <!-- Inertial properties -->
  <inertial>
    <mass>15.0</mass>
    <inertia>
      <ixx>0.5</ixx>
      <iyy>0.6</iyy>
      <izz>0.3</izz>
      <ixy>0</ixy>
      <ixz>0</ixz>
      <iyz>0</iyz>
    </inertia>
  </inertial>
</link>
```

**Common collision shapes**:
- **Box**: Fast, good for rectangular objects
- **Cylinder**: Good for limbs, wheels
- **Sphere**: Fastest, good for joints, end-effectors
- **Mesh**: Most accurate but slowest (use sparingly)

### Contact Surface Properties

Contact properties control friction and bounce:

```xml
<collision name="foot_collision">
  <geometry>
    <box>
      <size>0.15 0.08 0.05</size>
    </box>
  </geometry>
  <surface>
    <friction>
      <ode>
        <mu>1.5</mu>      <!-- Friction coefficient -->
        <mu2>1.5</mu2>    <!-- Friction in perpendicular direction -->
        <fdir1>0 0 0</fdir1>
        <slip1>0.0</slip1>
        <slip2>0.0</slip2>
      </ode>
    </friction>
    <contact>
      <ode>
        <kp>1000000.0</kp>  <!-- Contact stiffness -->
        <kd>100.0</kd>       <!-- Contact damping -->
        <max_vel>0.01</max_vel>
        <min_depth>0.001</min_depth>
      </ode>
    </contact>
    <bounce>
      <restitution_coefficient>0.0</restitution_coefficient>
      <threshold>0.01</threshold>
    </bounce>
  </surface>
</collision>
```

**Friction coefficients** (μ):
- **Rubber on concrete**: 1.0-1.5 (humanoid feet)
- **Metal on metal**: 0.15-0.25 (joints)
- **Ice**: 0.02-0.05 (slippery surfaces)

**Contact stiffness** (kp):
- **Soft materials**: 1000-10000
- **Rigid materials**: 100000-1000000
- **Very rigid**: 10000000+

:::warning Stability vs. Realism
Very high stiffness values (>10^7) can cause instability. If contacts are jittery, reduce kp and increase solver iterations.
:::

## Humanoid-Specific Configuration

### Foot-Ground Contact

Humanoid feet require careful tuning for stable walking:

```xml
<collision name="left_foot">
  <geometry>
    <box>
      <size>0.18 0.10 0.04</size>
    </box>
  </geometry>
  <surface>
    <friction>
      <ode>
        <mu>1.5</mu>
        <mu2>1.5</mu2>
        <slip1>0.0</slip1>
        <slip2>0.0</slip2>
      </ode>
    </friction>
    <contact>
      <ode>
        <kp>1000000.0</kp>
        <kd>100.0</kd>
        <max_vel>0.01</max_vel>
        <min_depth>0.0005</min_depth>
      </ode>
    </contact>
  </surface>
</collision>
```

**Key considerations**:
- High friction (μ ≥ 1.0) prevents slipping
- Zero slip for realistic foot placement
- Moderate stiffness balances stability and realism
- Small min_depth prevents foot sinking

### Joint Configuration

Humanoid joints need limits, damping, and friction:

```xml
<joint name="left_knee" type="revolute">
  <parent>left_thigh</parent>
  <child>left_shin</child>
  <axis>
    <xyz>0 1 0</xyz>
    <limit>
      <lower>0</lower>        <!-- Knee doesn't bend backward -->
      <upper>2.356</upper>    <!-- ~135 degrees -->
      <effort>150</effort>    <!-- Maximum torque (Nm) -->
      <velocity>6.0</velocity> <!-- Maximum angular velocity (rad/s) -->
    </limit>
    <dynamics>
      <damping>1.0</damping>   <!-- Joint damping -->
      <friction>0.5</friction> <!-- Joint friction -->
      <spring_reference>0</spring_reference>
      <spring_stiffness>0</spring_stiffness>
    </dynamics>
  </axis>
</joint>
```

**Damping** smooths motion and prevents oscillation. Typical values:
- **Small joints** (fingers): 0.1-0.5
- **Medium joints** (elbows, knees): 0.5-2.0
- **Large joints** (hips, shoulders): 1.0-5.0

## Code Example: Spawning a Robot in Gazebo

Create a Python script to spawn a URDF robot in Gazebo:

```python
#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from gazebo_msgs.srv import SpawnEntity
import os

class RobotSpawner(Node):
    def __init__(self):
        super().__init__('robot_spawner')

        # Create service client
        self.spawn_client = self.create_client(SpawnEntity, '/spawn_entity')
        while not self.spawn_client.wait_for_service(timeout_sec=1.0):
            self.get_logger().info('Waiting for /spawn_entity service...')

        self.spawn_robot()

    def spawn_robot(self):
        # Read URDF file
        urdf_path = os.path.join(
            os.path.expanduser('~'),
            'ros2_ws/src/my_robot/urdf/humanoid.urdf'
        )

        with open(urdf_path, 'r') as f:
            robot_description = f.read()

        # Create spawn request
        request = SpawnEntity.Request()
        request.name = 'my_humanoid'
        request.xml = robot_description
        request.robot_namespace = '/humanoid'
        request.initial_pose.position.x = 0.0
        request.initial_pose.position.y = 0.0
        request.initial_pose.position.z = 1.0  # Spawn 1m above ground

        # Call service
        future = self.spawn_client.call_async(request)
        rclpy.spin_until_future_complete(self, future)

        if future.result() is not None:
            self.get_logger().info(f'Successfully spawned robot: {future.result().status_message}')
        else:
            self.get_logger().error('Failed to spawn robot')

def main(args=None):
    rclpy.init(args=args)
    spawner = RobotSpawner()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

Save this as `spawn_humanoid.py` and run:

```bash
chmod +x spawn_humanoid.py
./spawn_humanoid.py
```

## Debugging Physics Issues

### Common Problems and Solutions

**Problem**: Robot falls through the ground
- **Cause**: Collision geometry missing or incorrect
- **Fix**: Verify collision tags in URDF/SDF, check collision shape sizes

**Problem**: Robot explodes or flies away
- **Cause**: Time step too large, inertia values incorrect, or constraint violations
- **Fix**: Reduce time step, verify inertia tensors, increase solver iterations

**Problem**: Joints are jittery or oscillate
- **Cause**: Contact stiffness too high, insufficient damping
- **Fix**: Reduce kp, increase joint damping, add contact damping

**Problem**: Robot moves too slowly or too fast
- **Cause**: Mass or inertia values incorrect
- **Fix**: Verify mass and inertia match real robot specifications

**Problem**: Simulation runs slower than real-time
- **Cause**: Physics too complex, time step too small, too many solver iterations
- **Fix**: Simplify collision geometry, increase time step, reduce iterations

### Visualization Tools

Enable contact visualization in Gazebo:

```bash
gz sim world.sdf --verbose 3
```

In the GUI:
1. View → Contacts (shows contact points and forces)
2. View → Transparent (see collision geometry)
3. View → Joints (visualize joint axes and limits)

## Exercises

### Exercise 1: Custom World

Create a world file with:
- A flat ground plane with friction μ=1.2
- A ramp at 15° incline
- A box obstacle (0.5m × 0.5m × 1.0m)
- DART physics engine with 1ms time step

### Exercise 2: Contact Tuning

Spawn a simple box robot (1kg mass) and tune contact parameters so it:
- Doesn't bounce when dropped from 0.5m height
- Doesn't sink into the ground
- Slides realistically when pushed

### Exercise 3: Joint Limits

Create a 2-DOF arm (shoulder and elbow) with:
- Shoulder: -90° to +90° range
- Elbow: 0° to 135° range
- Appropriate damping to prevent oscillation
- Test by applying torques and observing motion

## Summary

Gazebo provides a powerful physics simulation environment for humanoid robots. Key takeaways:

- **Physics engines**: Choose DART for humanoids, ODE for general use, Bullet for multi-robot scenarios
- **Time stepping**: Use 1ms steps (or smaller) for stable humanoid simulation
- **Collision geometry**: Simplify for performance while maintaining accuracy
- **Contact properties**: High friction (μ≥1.0) for feet, moderate stiffness for stability
- **Joint configuration**: Set realistic limits, add damping to prevent oscillation
- **Debugging**: Use visualization tools and systematic parameter tuning

With proper configuration, Gazebo can accurately simulate humanoid dynamics for testing control algorithms before hardware deployment.

## References

1. Koenig, N., & Howard, A. (2004). "Design and use paradigms for Gazebo, an open-source multi-robot simulator". *IEEE/RSJ International Conference on Intelligent Robots and Systems*. DOI: 10.1109/IROS.2004.1389727
2. Gazebo Documentation. "SDF Format Specification". [http://sdformat.org/spec](http://sdformat.org/spec)
3. Open Dynamics Engine Documentation. [https://www.ode.org/](https://www.ode.org/)
4. Bullet Physics Documentation. [https://pybullet.org/wordpress/](https://pybullet.org/wordpress/)
5. DART: Dynamic Animation and Robotics Toolkit. [https://dartsim.github.io/](https://dartsim.github.io/)
6. ROS 2 Gazebo Integration. [https://github.com/ros-simulation/gazebo_ros_pkgs](https://github.com/ros-simulation/gazebo_ros_pkgs)
7. Lee, J., et al. (2018). "Learning quadrupedal locomotion over challenging terrain". *Science Robotics*, 3(25). DOI: 10.1126/scirobotics.aau5872
8. Erez, T., Tassa, Y., & Todorov, E. (2015). "Simulation tools for model-based robotics: Comparison of Bullet, Havok, MuJoCo, ODE and PhysX". *IEEE International Conference on Robotics and Automation*. DOI: 10.1109/ICRA.2015.7139807
