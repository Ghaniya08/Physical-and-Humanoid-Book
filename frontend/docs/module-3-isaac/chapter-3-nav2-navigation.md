---
title: Nav2 for Bipedal Navigation
description: Configure Nav2 navigation stack for bipedal humanoid robots with path planning and obstacle avoidance
keywords: [Nav2, navigation, path planning, obstacle avoidance, bipedal locomotion, costmap, behavior trees]
sidebar_position: 3
---

# Nav2 for Bipedal Navigation

## Introduction

Navigation is one of the most challenging tasks for humanoid robots. Unlike wheeled robots that can move in any direction with simple motor commands, bipedal robots must maintain balance while walking, plan footsteps carefully, and coordinate complex joint movements. **Nav2** (Navigation2) is ROS 2's navigation framework that provides path planning, obstacle avoidance, and behavior coordination.

While Nav2 was originally designed for wheeled robots, it can be adapted for bipedal humanoid navigation with proper configuration. The key challenges include:
- **Kinematic constraints**: Humanoids can't turn in place or move sideways easily
- **Stability requirements**: Must maintain balance during motion
- **Slower speeds**: Walking is slower than wheeled locomotion
- **Footstep planning**: Need to plan discrete foot placements
- **Recovery behaviors**: Falling is catastrophic, unlike wheeled robots

In this chapter, you'll learn to configure Nav2 for bipedal robots, implement path planning algorithms suitable for walking, handle dynamic obstacle avoidance, and integrate navigation with balance control and footstep planning.

## Learning Objectives

By the end of this chapter, you will be able to:
- Install and configure Nav2 for ROS 2 Humble
- Adapt Nav2 parameters for bipedal robot kinematics
- Configure costmaps for obstacle representation
- Implement path planning with kinematic constraints
- Handle dynamic obstacle avoidance during walking
- Integrate Nav2 with footstep planners
- Use behavior trees for complex navigation tasks
- Debug navigation issues and tune performance

## Prerequisites

- Completion of [Chapter 2: Isaac ROS Perception](./chapter-2-isaac-ros.md)
- Understanding of ROS 2 transforms (TF2)
- Familiarity with path planning algorithms (A*, Dijkstra)
- Basic knowledge of control theory
- Experience with YAML configuration files

## What is Nav2?

### Nav2 Architecture

Nav2 consists of several key components:

1. **Planner Server**: Computes global paths from start to goal
2. **Controller Server**: Generates velocity commands to follow paths
3. **Behavior Server**: Executes recovery behaviors (backup, spin, wait)
4. **Behavior Tree Navigator**: Coordinates navigation tasks
5. **Costmap 2D**: Represents obstacles and free space
6. **Lifecycle Manager**: Manages node lifecycle states
7. **Waypoint Follower**: Navigates through multiple waypoints

**Data flow**:
```
Sensors → Costmap → Planner → Path → Controller → Velocity Commands → Robot
```

### Nav2 vs. Bipedal Navigation

| Aspect | Wheeled Robots | Bipedal Humanoids |
|--------|----------------|-------------------|
| **Kinematics** | Holonomic or differential drive | Non-holonomic, complex |
| **Speed** | 0.5-2.0 m/s | 0.2-0.8 m/s |
| **Turning** | In-place rotation | Wide turning radius |
| **Stability** | Always stable | Must maintain balance |
| **Recovery** | Simple backup/spin | Risk of falling |
| **Planning** | Continuous motion | Discrete footsteps |

**Adaptations needed**:
- Slower velocity limits
- Larger turning radius
- Conservative obstacle margins
- Integration with balance controller
- Footstep-aware planning

## Installing Nav2

### Installation

Install Nav2 for ROS 2 Humble:

```bash
sudo apt update
sudo apt install ros-humble-navigation2 \
                 ros-humble-nav2-bringup \
                 ros-humble-turtlebot3-gazebo

# Install additional tools
sudo apt install ros-humble-slam-toolbox \
                 ros-humble-robot-localization
```

### Verifying Installation

Test Nav2 with TurtleBot3 simulation:

```bash
# Set TurtleBot3 model
export TURTLEBOT3_MODEL=waffle

# Launch Gazebo simulation
ros2 launch turtlebot3_gazebo turtlebot3_world.launch.py

# In another terminal, launch Nav2
ros2 launch nav2_bringup navigation_launch.py use_sim_time:=True

# In another terminal, launch RViz2
ros2 launch nav2_bringup rviz_launch.py
```

You should see the robot in Gazebo and RViz2 with costmaps and navigation tools.

## Configuring Nav2 for Humanoid Robots

### Robot Footprint

Define the robot's footprint (2D projection):

```yaml
# nav2_params.yaml
robot_base_frame: base_link
global_frame: map
robot_radius: 0.3  # Conservative radius for humanoid

# Or use footprint for non-circular shape
footprint: "[[0.3, 0.2], [0.3, -0.2], [-0.3, -0.2], [-0.3, 0.2]]"
```

For humanoids, use a rectangular footprint that accounts for:
- Body width (shoulders)
- Arm swing during walking
- Safety margin for balance corrections

### Velocity Limits

Configure velocity limits for bipedal walking:

```yaml
# Controller parameters
controller_server:
  ros__parameters:
    controller_frequency: 20.0
    min_x_velocity_threshold: 0.001
    min_y_velocity_threshold: 0.001
    min_theta_velocity_threshold: 0.001

    # DWB (Dynamic Window Approach) controller
    FollowPath:
      plugin: "dwb_core::DWBLocalPlanner"

      # Velocity limits (much slower than wheeled robots)
      max_vel_x: 0.5        # Forward: 0.5 m/s (slow walk)
      min_vel_x: -0.2       # Backward: 0.2 m/s
      max_vel_y: 0.0        # No lateral movement
      max_vel_theta: 0.5    # Rotation: 0.5 rad/s (~30°/s)
      min_speed_xy: 0.0
      max_speed_xy: 0.5
      min_speed_theta: 0.0

      # Acceleration limits (smooth motion)
      acc_lim_x: 0.3        # 0.3 m/s² (gentle acceleration)
      acc_lim_y: 0.0
      acc_lim_theta: 0.5    # 0.5 rad/s²
      decel_lim_x: -0.3
      decel_lim_y: 0.0
      decel_lim_theta: -0.5

      # Trajectory simulation
      vx_samples: 20
      vy_samples: 0         # No lateral motion
      vtheta_samples: 20
      sim_time: 2.0         # Look ahead 2 seconds

      # Path following
      path_distance_bias: 32.0
      goal_distance_bias: 24.0
      occdist_scale: 0.01

      # Trajectory scoring
      critics: ["RotateToGoal", "Oscillation", "BaseObstacle", "GoalAlign", "PathAlign", "PathDist", "GoalDist"]
```

### Costmap Configuration

Configure global and local costmaps:

```yaml
# Global costmap (for long-term planning)
global_costmap:
  global_costmap:
    ros__parameters:
      update_frequency: 1.0
      publish_frequency: 1.0
      global_frame: map
      robot_base_frame: base_link
      use_sim_time: True
      robot_radius: 0.35  # Larger margin for safety
      resolution: 0.05
      track_unknown_space: true

      plugins: ["static_layer", "obstacle_layer", "inflation_layer"]

      static_layer:
        plugin: "nav2_costmap_2d::StaticLayer"
        map_subscribe_transient_local: True

      obstacle_layer:
        plugin: "nav2_costmap_2d::ObstacleLayer"
        enabled: True
        observation_sources: scan lidar

        scan:
          topic: /scan
          max_obstacle_height: 2.0
          clearing: True
          marking: True
          data_type: "LaserScan"

        lidar:
          topic: /lidar/points
          max_obstacle_height: 2.0
          clearing: True
          marking: True
          data_type: "PointCloud2"

      inflation_layer:
        plugin: "nav2_costmap_2d::InflationLayer"
        cost_scaling_factor: 3.0
        inflation_radius: 0.8  # Large inflation for humanoid safety

# Local costmap (for reactive obstacle avoidance)
local_costmap:
  local_costmap:
    ros__parameters:
      update_frequency: 5.0
      publish_frequency: 2.0
      global_frame: odom
      robot_base_frame: base_link
      use_sim_time: True
      rolling_window: true
      width: 3
      height: 3
      resolution: 0.05
      robot_radius: 0.35

      plugins: ["voxel_layer", "inflation_layer"]

      voxel_layer:
        plugin: "nav2_costmap_2d::VoxelLayer"
        enabled: True
        publish_voxel_map: True
        origin_z: 0.0
        z_resolution: 0.05
        z_voxels: 16
        max_obstacle_height: 2.0
        mark_threshold: 0
        observation_sources: scan lidar

        scan:
          topic: /scan
          max_obstacle_height: 2.0
          clearing: True
          marking: True
          data_type: "LaserScan"

        lidar:
          topic: /lidar/points
          max_obstacle_height: 2.0
          clearing: True
          marking: True
          data_type: "PointCloud2"

      inflation_layer:
        plugin: "nav2_costmap_2d::InflationLayer"
        cost_scaling_factor: 3.0
        inflation_radius: 0.6
```

## Path Planning for Bipedal Robots

### Global Planner Configuration

Configure the global planner (NavFn or Smac):

```yaml
planner_server:
  ros__parameters:
    expected_planner_frequency: 20.0

    GridBased:
      plugin: "nav2_navfn_planner/NavfnPlanner"
      tolerance: 0.5
      use_astar: true  # A* is better than Dijkstra for humanoids
      allow_unknown: true

    # Alternative: Smac Planner (better for non-holonomic robots)
    SmacHybrid:
      plugin: "nav2_smac_planner/SmacPlannerHybrid"
      tolerance: 0.5
      downsample_costmap: false
      downsampling_factor: 1
      allow_unknown: true
      max_iterations: 1000000
      max_on_approach_iterations: 1000
      max_planning_time: 5.0
      motion_model_for_search: "REEDS_SHEPP"  # Good for non-holonomic
      angle_quantization_bins: 72
      analytic_expansion_ratio: 3.5
      analytic_expansion_max_length: 3.0
      minimum_turning_radius: 0.8  # Humanoid turning radius
      reverse_penalty: 2.0
      change_penalty: 0.0
      non_straight_penalty: 1.2
      cost_penalty: 2.0
      retrospective_penalty: 0.015
      lookup_table_size: 20.0
      cache_obstacle_heuristic: false
      smooth_path: true
```

### Footstep Planning Integration

Integrate Nav2 with a footstep planner:

```python
#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from nav_msgs.msg import Path
from geometry_msgs.msg import PoseStamped
import numpy as np

class FootstepPlanner(Node):
    def __init__(self):
        super().__init__('footstep_planner')

        # Subscribe to Nav2 global path
        self.path_sub = self.create_subscription(
            Path,
            '/plan',
            self.path_callback,
            10
        )

        # Publisher for footstep plan
        self.footstep_pub = self.create_publisher(
            Path,
            '/footstep_plan',
            10
        )

        # Footstep parameters
        self.step_length = 0.3  # 30cm steps
        self.step_width = 0.2   # 20cm between feet

        self.get_logger().info('Footstep planner started')

    def path_callback(self, msg):
        """Convert Nav2 path to footstep plan"""

        if len(msg.poses) < 2:
            return

        # Generate footsteps along path
        footsteps = self.generate_footsteps(msg.poses)

        # Publish footstep plan
        footstep_msg = Path()
        footstep_msg.header = msg.header
        footstep_msg.poses = footsteps

        self.footstep_pub.publish(footstep_msg)

        self.get_logger().info(f'Generated {len(footsteps)} footsteps')

    def generate_footsteps(self, path_poses):
        """Generate discrete footsteps from continuous path"""

        footsteps = []
        left_foot = True  # Alternate feet

        for i in range(len(path_poses) - 1):
            current = path_poses[i].pose.position
            next_pose = path_poses[i + 1].pose.position

            # Compute direction
            dx = next_pose.x - current.x
            dy = next_pose.y - current.y
            distance = np.sqrt(dx**2 + dy**2)

            if distance < 0.01:
                continue

            # Normalize direction
            dx /= distance
            dy /= distance

            # Generate footstep
            footstep = PoseStamped()
            footstep.header = path_poses[i].header

            # Offset perpendicular to path direction
            offset = self.step_width / 2 if left_foot else -self.step_width / 2
            footstep.pose.position.x = current.x + offset * (-dy)
            footstep.pose.position.y = current.y + offset * dx
            footstep.pose.position.z = 0.0

            # Orientation along path
            footstep.pose.orientation = path_poses[i].pose.orientation

            footsteps.append(footstep)
            left_foot = not left_foot

        return footsteps

def main(args=None):
    rclpy.init(args=args)
    planner = FootstepPlanner()
    rclpy.spin(planner)
    planner.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Dynamic Obstacle Avoidance

### Obstacle Detection and Tracking

Track dynamic obstacles:

```python
#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import LaserScan
from geometry_msgs.msg import Twist
import numpy as np

class DynamicObstacleAvoidance(Node):
    def __init__(self):
        super().__init__('dynamic_obstacle_avoidance')

        # Subscribe to laser scan
        self.scan_sub = self.create_subscription(
            LaserScan,
            '/scan',
            self.scan_callback,
            10
        )

        # Subscribe to Nav2 velocity commands
        self.cmd_sub = self.create_subscription(
            Twist,
            '/cmd_vel',
            self.cmd_callback,
            10
        )

        # Publisher for modified velocity commands
        self.cmd_pub = self.create_publisher(
            Twist,
            '/cmd_vel_modified',
            10
        )

        self.latest_scan = None
        self.safety_distance = 0.5  # Stop if obstacle within 50cm

        self.get_logger().info('Dynamic obstacle avoidance started')

    def scan_callback(self, msg):
        self.latest_scan = msg

    def cmd_callback(self, msg):
        """Modify velocity commands based on obstacles"""

        if self.latest_scan is None:
            self.cmd_pub.publish(msg)
            return

        # Check for close obstacles
        min_distance = self.get_min_distance_in_direction(msg.linear.x, msg.angular.z)

        if min_distance < self.safety_distance:
            # Emergency stop
            self.get_logger().warn(f'Obstacle at {min_distance:.2f}m - stopping!')

            stop_cmd = Twist()
            stop_cmd.linear.x = 0.0
            stop_cmd.angular.z = 0.0
            self.cmd_pub.publish(stop_cmd)
        else:
            # Reduce speed if obstacle is close
            if min_distance < 1.0:
                scale = min_distance / 1.0
                msg.linear.x *= scale
                msg.angular.z *= scale
                self.get_logger().info(f'Reducing speed to {scale*100:.0f}%')

            self.cmd_pub.publish(msg)

    def get_min_distance_in_direction(self, linear_vel, angular_vel):
        """Get minimum distance to obstacle in movement direction"""

        ranges = np.array(self.latest_scan.ranges)
        angles = np.linspace(
            self.latest_scan.angle_min,
            self.latest_scan.angle_max,
            len(ranges)
        )

        # Filter invalid readings
        valid_mask = np.isfinite(ranges) & (ranges > self.latest_scan.range_min)
        ranges = ranges[valid_mask]
        angles = angles[valid_mask]

        if len(ranges) == 0:
            return float('inf')

        # Check forward cone (±30°)
        if linear_vel > 0:
            forward_mask = np.abs(angles) < np.radians(30)
            if np.any(forward_mask):
                return np.min(ranges[forward_mask])

        return np.min(ranges)

def main(args=None):
    rclpy.init(args=args)
    node = DynamicObstacleAvoidance()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Behavior Trees for Navigation

### Custom Behavior Tree

Create a behavior tree for complex navigation tasks:

```xml
<!-- humanoid_navigation_bt.xml -->
<root main_tree_to_execute="MainTree">
  <BehaviorTree ID="MainTree">
    <RecoveryNode number_of_retries="6" name="NavigateRecovery">
      <PipelineSequence name="NavigateWithReplanning">

        <!-- Check if goal is valid -->
        <RateController hz="1.0">
          <RecoveryNode number_of_retries="1" name="ComputePathToPose">
            <ComputePathToPose goal="{goal}" path="{path}" planner_id="GridBased"/>
            <ClearEntireCostmap name="ClearGlobalCostmap-Context" service_name="global_costmap/clear_entirely_global_costmap"/>
          </RecoveryNode>
        </RateController>

        <!-- Follow path with obstacle avoidance -->
        <RecoveryNode number_of_retries="1" name="FollowPath">
          <FollowPath path="{path}" controller_id="FollowPath"/>
          <ClearEntireCostmap name="ClearLocalCostmap-Context" service_name="local_costmap/clear_entirely_local_costmap"/>
        </RecoveryNode>

      </PipelineSequence>

      <!-- Recovery behaviors (conservative for humanoids) -->
      <ReactiveFallback name="RecoveryFallback">
        <GoalUpdated/>

        <!-- Wait (safest recovery) -->
        <Wait wait_duration="5"/>

        <!-- Slow backup (risky for humanoids) -->
        <BackUp backup_dist="0.3" backup_speed="0.1"/>

        <!-- Clear costmaps -->
        <ClearEntireCostmap name="ClearLocalCostmap-Fallback" service_name="local_costmap/clear_entirely_local_costmap"/>
        <ClearEntireCostmap name="ClearGlobalCostmap-Fallback" service_name="global_costmap/clear_entirely_global_costmap"/>
      </ReactiveFallback>

    </RecoveryNode>
  </BehaviorTree>
</root>
```

Configure Nav2 to use the custom behavior tree:

```yaml
bt_navigator:
  ros__parameters:
    use_sim_time: True
    global_frame: map
    robot_base_frame: base_link
    odom_topic: /odom
    bt_loop_duration: 10
    default_server_timeout: 20

    # Use custom behavior tree
    default_nav_to_pose_bt_xml: /path/to/humanoid_navigation_bt.xml

    plugin_lib_names:
    - nav2_compute_path_to_pose_action_bt_node
    - nav2_follow_path_action_bt_node
    - nav2_back_up_action_bt_node
    - nav2_wait_action_bt_node
    - nav2_clear_costmap_service_bt_node
    - nav2_is_stuck_condition_bt_node
    - nav2_goal_reached_condition_bt_node
    - nav2_goal_updated_condition_bt_node
    - nav2_rate_controller_bt_node
    - nav2_distance_controller_bt_node
    - nav2_speed_controller_bt_node
    - nav2_recovery_node_bt_node
    - nav2_pipeline_sequence_bt_node
    - nav2_round_robin_node_bt_node
    - nav2_transform_available_condition_bt_node
    - nav2_time_expired_condition_bt_node
    - nav2_distance_traveled_condition_bt_node
```

## Launching Nav2 for Humanoid

### Complete Launch File

Create a launch file for humanoid navigation:

```python
# humanoid_nav2_launch.py
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, IncludeLaunchDescription
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node
from launch.launch_description_sources import PythonLaunchDescriptionSource
from ament_index_python.packages import get_package_share_directory
import os

def generate_launch_description():
    # Get package directories
    nav2_bringup_dir = get_package_share_directory('nav2_bringup')

    # Declare arguments
    use_sim_time = LaunchConfiguration('use_sim_time', default='true')
    params_file = LaunchConfiguration('params_file')

    # Nav2 launch
    nav2_launch = IncludeLaunchDescription(
        PythonLaunchDescriptionSource(
            os.path.join(nav2_bringup_dir, 'launch', 'navigation_launch.py')
        ),
        launch_arguments={
            'use_sim_time': use_sim_time,
            'params_file': params_file
        }.items()
    )

    # Footstep planner node
    footstep_planner = Node(
        package='humanoid_navigation',
        executable='footstep_planner',
        name='footstep_planner',
        output='screen'
    )

    # Dynamic obstacle avoidance node
    obstacle_avoidance = Node(
        package='humanoid_navigation',
        executable='dynamic_obstacle_avoidance',
        name='dynamic_obstacle_avoidance',
        output='screen'
    )

    return LaunchDescription([
        DeclareLaunchArgument(
            'use_sim_time',
            default_value='true',
            description='Use simulation time'
        ),
        DeclareLaunchArgument(
            'params_file',
            default_value=os.path.join(
                get_package_share_directory('humanoid_navigation'),
                'config',
                'nav2_params.yaml'
            ),
            description='Full path to Nav2 parameters file'
        ),
        nav2_launch,
        footstep_planner,
        obstacle_avoidance
    ])
```

Launch navigation:

```bash
ros2 launch humanoid_navigation humanoid_nav2_launch.py
```

## Debugging and Tuning

### Common Issues

**Issue 1: Robot oscillates or gets stuck**
- **Cause**: Controller parameters too aggressive
- **Fix**: Reduce velocity limits, increase path_distance_bias

**Issue 2: Robot collides with obstacles**
- **Cause**: Insufficient inflation radius
- **Fix**: Increase inflation_radius in costmap config

**Issue 3: Planner fails to find path**
- **Cause**: Costmap too conservative, robot footprint too large
- **Fix**: Reduce robot_radius, decrease inflation

**Issue 4: Robot moves too slowly**
- **Cause**: Velocity limits too conservative
- **Fix**: Gradually increase max_vel_x while monitoring stability

### Performance Tuning

Monitor navigation performance:

```bash
# Check planner frequency
ros2 topic hz /plan

# Check controller frequency
ros2 topic hz /cmd_vel

# Visualize costmaps in RViz2
ros2 run rviz2 rviz2 -d $(ros2 pkg prefix nav2_bringup)/share/nav2_bringup/rviz/nav2_default_view.rviz
```

## Exercises

### Exercise 1: Basic Navigation

Configure Nav2 for your humanoid robot:
- Create nav2_params.yaml with appropriate velocity limits
- Set robot footprint based on your robot's dimensions
- Launch Nav2 in simulation
- Send a navigation goal and verify the robot reaches it
- Tune parameters for smooth motion

### Exercise 2: Obstacle Avoidance

Test dynamic obstacle avoidance:
- Spawn moving obstacles in simulation
- Navigate the robot through the environment
- Verify the robot stops or slows down near obstacles
- Tune safety_distance and inflation_radius
- Measure success rate over 10 navigation attempts

### Exercise 3: Footstep Planning

Implement footstep planning:
- Create a footstep planner that converts Nav2 paths to discrete footsteps
- Visualize footsteps in RViz2 as markers
- Integrate with a walking controller
- Test on stairs or uneven terrain (if available)

## Summary

Nav2 provides a powerful navigation framework adaptable to bipedal humanoid robots. Key takeaways:

- **Configuration**: Adapt velocity limits, footprint, and costmaps for bipedal kinematics
- **Path planning**: Use A* or Smac planners with appropriate turning radius
- **Obstacle avoidance**: Conservative safety margins and dynamic obstacle handling
- **Footstep planning**: Convert continuous paths to discrete footsteps
- **Behavior trees**: Coordinate complex navigation tasks with recovery behaviors
- **Tuning**: Iterative parameter tuning for smooth, stable navigation

With proper configuration, Nav2 enables humanoid robots to navigate complex environments autonomously while maintaining balance and safety.

## References

1. Nav2 Documentation. [https://navigation.ros.org/](https://navigation.ros.org/)
2. Macenski, S., et al. (2020). "The Marathon 2: A Navigation System". *IEEE/RSJ International Conference on Intelligent Robots and Systems*. DOI: 10.1109/IROS45743.2020.9341207
3. Fox, D., Burgard, W., & Thrun, S. (1997). "The dynamic window approach to collision avoidance". *IEEE Robotics & Automation Magazine*, 4(1), 23-33. DOI: 10.1109/100.580977
4. Kuffner, J., et al. (2001). "Dynamically-stable motion planning for humanoid robots". *Autonomous Robots*, 12(1), 105-118. DOI: 10.1023/A:1013219111657
5. Chestnutt, J., et al. (2005). "Footstep planning for the Honda ASIMO humanoid". *IEEE International Conference on Robotics and Automation*. DOI: 10.1109/ROBOT.2005.1570188
6. Hornung, A., et al. (2013). "Humanoid robot localization in complex indoor environments". *IEEE/RSJ International Conference on Intelligent Robots and Systems*. DOI: 10.1109/IROS.2013.6696719
7. Smac Planner Documentation. [https://navigation.ros.org/configuration/packages/configuring-smac-planner.html](https://navigation.ros.org/configuration/packages/configuring-smac-planner.html)
8. Behavior Trees in Robotics. [https://www.behaviortree.dev/](https://www.behaviortree.dev/)
