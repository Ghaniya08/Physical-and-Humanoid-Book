---
title: Physics Simulation Fundamentals
description: Learn the foundational concepts of physics simulation including coordinate frames, transforms, time stepping, and numerical integration
keywords: [physics simulation, coordinate frames, transforms, time stepping, numerical integration, rigid body dynamics]
sidebar_position: 1
---

# Physics Simulation Fundamentals

## Introduction

Before you can create realistic digital twins of humanoid robots, you need to understand the mathematical and computational foundations of physics simulation. How do simulators represent the position and orientation of objects? How do they compute motion over time? What trade-offs exist between accuracy and performance?

This chapter introduces the core concepts that underpin all physics engines, from simple 2D games to sophisticated robotics simulators like Gazebo and Isaac Sim. You'll learn about coordinate frames, transformations, time stepping methods, and the numerical techniques that bring virtual robots to life.

Understanding these fundamentals will help you configure simulation parameters correctly, debug unexpected behaviors, and make informed decisions about simulation fidelity versus computational cost.

## Learning Objectives

By the end of this chapter, you will be able to:
- Explain coordinate frames and how transformations relate them
- Describe different time stepping methods and their trade-offs
- Understand numerical integration techniques used in physics simulation
- Configure simulation parameters for stability and accuracy
- Identify common simulation artifacts and how to mitigate them

## Prerequisites

- Completion of [Module 1: ROS 2 Fundamentals](../module-1-ros2/index.md)
- Basic linear algebra (vectors, matrices)
- Understanding of Newton's laws of motion
- Familiarity with calculus concepts (derivatives, integrals)

## Coordinate Frames and Transformations

### What is a Coordinate Frame?

A **coordinate frame** (or reference frame) is a system for describing the position and orientation of objects in space. Every object in a simulation exists relative to some coordinate frame.

In robotics simulation, you'll encounter multiple coordinate frames:
- **World frame**: The global reference frame for the entire simulation
- **Robot base frame**: Attached to the robot's base, moves with the robot
- **Link frames**: One for each rigid body (link) in the robot
- **Sensor frames**: Attached to sensors like cameras or LiDAR

:::tip Key Concept
Everything in simulation is relative. A position like `(1, 2, 3)` is meaningless without knowing which coordinate frame it's measured in.
:::

### Homogeneous Transformations

To convert positions and orientations between coordinate frames, we use **homogeneous transformation matrices**. A transformation matrix combines rotation and translation into a single 4×4 matrix:

```
T = [R  t]
    [0  1]
```

Where:
- `R` is a 3×3 rotation matrix
- `t` is a 3×1 translation vector
- The bottom row `[0 0 0 1]` enables matrix composition

**Example**: If you know a sensor's position in the robot frame and the robot's position in the world frame, you can compute the sensor's position in the world frame by multiplying transformation matrices.

### Rotation Representations

Rotations in 3D can be represented in multiple ways:

1. **Rotation Matrices** (3×3): Mathematically clean but use 9 numbers for 3 degrees of freedom
2. **Euler Angles** (roll, pitch, yaw): Intuitive but suffer from gimbal lock
3. **Quaternions** (w, x, y, z): Compact, no gimbal lock, efficient for interpolation
4. **Axis-Angle**: Rotation axis vector + angle, geometrically intuitive

Most modern simulators use **quaternions** internally because they avoid gimbal lock and interpolate smoothly. However, they often expose Euler angles in configuration files for human readability.

:::warning Gimbal Lock
Euler angles can lose a degree of freedom when two rotation axes align. This is called gimbal lock and can cause unexpected behavior. Quaternions avoid this problem.
:::

### The Transform Tree

In ROS 2 and robotics simulators, coordinate frames are organized into a **transform tree** (or TF tree). Each frame has a parent frame, forming a hierarchy from the world frame down to individual sensor frames.

```mermaid
graph TD
    A[world] --> B[robot_base]
    B --> C[torso]
    C --> D[left_shoulder]
    C --> E[right_shoulder]
    D --> F[left_elbow]
    E --> G[right_elbow]
    F --> H[left_hand]
    G --> I[right_hand]
    C --> J[head]
    J --> K[camera]
```

The transform tree enables:
- **Forward kinematics**: Computing end-effector position from joint angles
- **Sensor data interpretation**: Converting sensor readings to world coordinates
- **Collision detection**: Checking if objects overlap in space

## Time Stepping and Integration

### The Simulation Loop

Physics simulation proceeds in discrete time steps. Each step, the simulator:

1. **Compute forces**: Sum all forces acting on each object (gravity, contacts, actuators)
2. **Integrate motion**: Update velocities and positions based on forces
3. **Detect collisions**: Check for overlapping objects
4. **Resolve constraints**: Apply contact forces and joint limits
5. **Advance time**: Move to the next time step

This loop repeats thousands of times per second to create smooth motion.

### Fixed vs. Variable Time Steps

**Fixed time stepping** uses a constant time step (e.g., 1ms = 0.001s):
- **Pros**: Deterministic, reproducible, easier to debug
- **Cons**: May waste computation if simulation is simple, or miss events if too large

**Variable time stepping** adjusts the time step based on simulation complexity:
- **Pros**: Efficient, adapts to changing conditions
- **Cons**: Non-deterministic, harder to reproduce bugs

For robotics, **fixed time stepping is strongly preferred** because:
- Robot control loops expect consistent timing
- Reproducibility is critical for testing and debugging
- Real-time constraints require predictable performance

:::tip Best Practice
Use fixed time steps that match your robot's control frequency. If your robot controller runs at 100Hz, use a 10ms time step (or smaller for better accuracy).
:::

### Numerical Integration Methods

Integration methods compute how objects move based on their current state and forces. The choice of integrator affects both accuracy and stability.

#### Euler Integration (First-Order)

The simplest method: `velocity += acceleration * dt; position += velocity * dt`

- **Pros**: Fast, easy to implement
- **Cons**: Accumulates error, unstable for stiff systems, adds energy to the system

**Not recommended** for robotics simulation due to instability.

#### Semi-Implicit Euler (Symplectic Euler)

Update velocity first, then use the new velocity to update position:

```python
velocity += acceleration * dt
position += velocity * dt  # Uses updated velocity
```

- **Pros**: More stable than explicit Euler, conserves energy better
- **Cons**: Still first-order accurate

**Commonly used** in game physics and simple simulations.

#### Runge-Kutta Methods (RK4)

Fourth-order method that evaluates derivatives at multiple points:

- **Pros**: Much more accurate, stable for larger time steps
- **Cons**: 4× more expensive per step, complex implementation

**Used in high-fidelity simulations** where accuracy is critical.

#### Implicit Methods

Solve for the next state using equations that involve the future state:

- **Pros**: Very stable, can handle stiff systems
- **Cons**: Requires solving nonlinear equations, computationally expensive

**Used in cloth simulation, soft bodies, and deformable objects**.

### Choosing a Time Step

The time step `dt` must be small enough to:
- Capture the fastest dynamics in your system
- Prevent objects from tunneling through each other
- Maintain numerical stability

**Rule of thumb**: The time step should be at least 10× smaller than the period of the fastest oscillation in your system.

For humanoid robots:
- **Joint control**: 1-10ms (100-1000Hz)
- **Contact dynamics**: 0.1-1ms (1000-10000Hz)
- **Sensor simulation**: 10-100ms (10-100Hz)

Many simulators use **sub-stepping**: running the physics engine at a higher rate than the sensor/control update rate.

## Rigid Body Dynamics

### Newton-Euler Equations

The motion of rigid bodies is governed by Newton's second law extended to rotation:

**Linear motion**: `F = m * a` (force = mass × acceleration)
**Angular motion**: `τ = I * α` (torque = inertia × angular acceleration)

Where:
- `F` is the net force vector
- `m` is mass
- `a` is linear acceleration
- `τ` is the net torque vector
- `I` is the inertia tensor (3×3 matrix)
- `α` is angular acceleration

### Inertia Tensors

Unlike mass (a scalar), rotational inertia depends on the axis of rotation. The **inertia tensor** is a 3×3 matrix that describes how mass is distributed around an object's center of mass.

For simple shapes:
- **Sphere**: `I = (2/5) * m * r²` (same for all axes)
- **Cylinder**: Different inertia around length axis vs. perpendicular axes
- **Box**: Depends on dimensions along each axis

For complex shapes like humanoid robots, inertia tensors are computed from CAD models or measured experimentally.

:::warning Common Mistake
Incorrect inertia tensors cause unrealistic motion. If your simulated robot wobbles unexpectedly or falls over too easily, check the inertia values in your URDF.
:::

## Collision Detection and Response

### Collision Detection

Before the simulator can apply contact forces, it must detect when objects overlap. This involves two phases:

1. **Broad phase**: Quickly eliminate pairs of objects that are far apart (using bounding boxes)
2. **Narrow phase**: Precisely compute contact points for nearby objects

**Collision geometry** is often simplified for performance:
- Visual mesh: High-detail model for rendering
- Collision mesh: Simplified model for physics (boxes, cylinders, convex hulls)

### Contact Models

When objects collide, the simulator must compute contact forces. Common models:

**Penalty method**: Treat contacts as stiff springs
- Simple, fast, but can be unstable
- Objects may interpenetrate slightly

**Constraint-based method**: Solve for forces that prevent interpenetration
- More accurate, no interpenetration
- More expensive, requires solving linear systems

**Hybrid methods**: Combine both approaches for efficiency

### Friction Models

Friction prevents objects from sliding unrealistically. The **Coulomb friction model** is most common:

- **Static friction**: Prevents motion until force exceeds `μ_s * N`
- **Kinetic friction**: Opposes motion with force `μ_k * N`

Where `μ` is the friction coefficient and `N` is the normal force.

For humanoid robots, friction is critical for:
- Foot-ground contact (prevents slipping)
- Hand-object grasping
- Joint friction (models mechanical resistance)

## Simulation Stability and Accuracy

### The Stability-Accuracy Trade-off

Physics simulation involves a fundamental trade-off:
- **Smaller time steps**: More accurate but slower
- **Larger time steps**: Faster but less stable

If the time step is too large:
- Objects may tunnel through each other
- Constraints may be violated
- The simulation may explode (objects fly off to infinity)

### Common Simulation Artifacts

**Jitter**: Objects vibrate or oscillate when they should be at rest
- **Cause**: Numerical errors in contact resolution
- **Fix**: Increase solver iterations, add damping, use smaller time step

**Tunneling**: Fast-moving objects pass through thin obstacles
- **Cause**: Time step too large relative to object velocity
- **Fix**: Use continuous collision detection (CCD), smaller time step

**Energy drift**: System gains or loses energy over time
- **Cause**: Numerical integration errors
- **Fix**: Use symplectic integrators, add damping

**Constraint drift**: Joints slowly separate or violate limits
- **Cause**: Accumulated numerical errors
- **Fix**: Increase solver iterations, use constraint stabilization

### Solver Iterations

Most physics engines use iterative solvers that gradually converge to the correct solution. More iterations = more accurate but slower.

**Typical values**:
- Simple scenes: 10-20 iterations
- Complex robots: 50-100 iterations
- High-precision simulation: 200+ iterations

## Code Example: Transform Composition

Here's a Python example showing how to compose transformations using the `transforms3d` library:

```python
import numpy as np
from transforms3d import euler, affines

# Define a transformation from robot base to camera
# Camera is 0.5m forward, 0.1m up, rotated 30° down (pitch)
camera_translation = np.array([0.5, 0.0, 0.1])
camera_rotation = euler.euler2mat(0, np.radians(-30), 0, 'sxyz')
T_base_to_camera = affines.compose(camera_translation, camera_rotation, np.ones(3))

# Define robot base position in world frame
robot_translation = np.array([2.0, 3.0, 0.0])
robot_rotation = euler.euler2mat(0, 0, np.radians(45), 'sxyz')  # 45° yaw
T_world_to_base = affines.compose(robot_translation, robot_rotation, np.ones(3))

# Compute camera position in world frame
T_world_to_camera = T_world_to_base @ T_base_to_camera

# Extract camera position in world coordinates
camera_world_pos = T_world_to_camera[:3, 3]
print(f"Camera position in world frame: {camera_world_pos}")
```

This pattern is fundamental to robotics: composing transformations to convert between coordinate frames.

## Exercises

### Exercise 1: Transform Chain

Given these transformations:
- World to robot base: translation `(1, 2, 0)`, yaw `90°`
- Robot base to hand: translation `(0.5, 0, 0.3)`, no rotation

Compute the hand's position in world coordinates. Verify your answer using code.

### Exercise 2: Time Step Analysis

A humanoid robot's foot is moving at 2 m/s. The foot is 0.05m thick. What maximum time step ensures the foot doesn't tunnel through a thin floor (0.01m thick)?

### Exercise 3: Inertia Tensor

Calculate the inertia tensor for a solid box with dimensions 0.2m × 0.1m × 0.3m and mass 2kg. Use the formula:

```
I_xx = (1/12) * m * (h² + d²)
I_yy = (1/12) * m * (w² + d²)
I_zz = (1/12) * m * (w² + h²)
```

Where w=width, h=height, d=depth.

## Summary

Physics simulation is the foundation of digital twins. Key takeaways:

- **Coordinate frames** organize spatial relationships; transformations convert between frames
- **Time stepping** advances simulation in discrete steps; fixed steps are preferred for robotics
- **Numerical integration** computes motion from forces; choice affects accuracy and stability
- **Rigid body dynamics** govern how objects move and rotate under forces and torques
- **Collision detection** identifies contacts; contact models compute resulting forces
- **Stability vs. accuracy** is a fundamental trade-off controlled by time step and solver settings

Understanding these concepts enables you to configure simulators correctly, debug unexpected behaviors, and make informed decisions about simulation fidelity.

## References

1. Featherstone, R. (2014). *Rigid Body Dynamics Algorithms*. Springer. DOI: 10.1007/978-1-4899-7560-7
2. Baraff, D. (2001). "Physically Based Modeling: Rigid Body Simulation". SIGGRAPH Course Notes. [PDF](https://www.cs.cmu.edu/~baraff/sigcourse/)
3. Erleben, K., et al. (2005). *Physics-Based Animation*. Charles River Media.
4. Koenig, N., & Howard, A. (2004). "Design and use paradigms for Gazebo, an open-source multi-robot simulator". *IEEE/RSJ International Conference on Intelligent Robots and Systems*. DOI: 10.1109/IROS.2004.1389727
5. ROS 2 TF2 Documentation. [https://docs.ros.org/en/humble/Tutorials/Intermediate/Tf2/Tf2-Main.html](https://docs.ros.org/en/humble/Tutorials/Intermediate/Tf2/Tf2-Main.html)
6. Bullet Physics Documentation. "Time Stepping and Solver Iterations". [https://pybullet.org/Bullet/phpBB3/viewtopic.php?t=12340](https://pybullet.org/Bullet/phpBB3/viewtopic.php?t=12340)
7. Hairer, E., Lubich, C., & Wanner, G. (2006). *Geometric Numerical Integration*. Springer. DOI: 10.1007/3-540-30666-8
