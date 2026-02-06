---
title: Sensor Simulation
description: Simulate LiDAR, depth cameras, and IMU sensors for perception and navigation testing
keywords: [sensor simulation, LiDAR, depth camera, RGB-D, IMU, camera simulation, ray tracing]
sidebar_position: 4
---

# Sensor Simulation

## Introduction

Sensors are the eyes and ears of a robot. They provide the data needed for perception, localization, and navigation. Before deploying expensive sensors on physical hardware, you can test perception algorithms using simulated sensors in digital twin environments.

Sensor simulation enables you to:
- **Test perception algorithms** without physical hardware
- **Generate synthetic training data** for machine learning models
- **Validate sensor placement** and field-of-view configurations
- **Simulate edge cases** (poor lighting, occlusions, sensor noise)
- **Accelerate development** by running thousands of scenarios in parallel

This chapter covers the three most important sensor types for humanoid robots: LiDAR for 3D mapping, depth cameras for close-range perception, and IMUs for orientation tracking. You'll learn how to configure these sensors in Gazebo and Unity, understand their simulation models, and process their output data.

## Learning Objectives

By the end of this chapter, you will be able to:
- Configure LiDAR sensors with accurate ray tracing parameters
- Simulate RGB-D (depth) cameras for perception tasks
- Add IMU sensors for orientation and acceleration measurement
- Process simulated sensor data in ROS 2
- Understand sensor noise models and their effects
- Validate sensor configurations before hardware deployment

## Prerequisites

- Completion of [Chapter 2: Gazebo Physics Engine](./chapter-2-gazebo-physics.md)
- Understanding of ROS 2 topics and message types
- Basic knowledge of coordinate frames and transforms
- Familiarity with sensor principles (helpful but not required)

## LiDAR Simulation

### What is LiDAR?

**LiDAR** (Light Detection and Ranging) uses laser pulses to measure distances to objects. A LiDAR sensor emits laser beams in multiple directions and measures the time it takes for reflections to return, creating a 3D point cloud of the environment.

**Common LiDAR types**:
- **2D LiDAR**: Single scanning plane (e.g., SICK, Hokuyo) - used for 2D navigation
- **3D LiDAR**: Multiple scanning planes (e.g., Velodyne, Ouster) - used for 3D mapping
- **Solid-state LiDAR**: No moving parts, limited field of view

For humanoid robots, 3D LiDAR is typically mounted on the head or torso for obstacle detection and environment mapping.

### LiDAR Configuration in Gazebo

Add a 3D LiDAR sensor to your robot's URDF:

```xml
<link name="lidar_link">
  <visual>
    <geometry>
      <cylinder radius="0.05" length="0.07"/>
    </geometry>
    <material name="black"/>
  </visual>
  <collision>
    <geometry>
      <cylinder radius="0.05" length="0.07"/>
    </geometry>
  </collision>
  <inertial>
    <mass value="0.5"/>
    <inertia ixx="0.001" ixy="0" ixz="0" iyy="0.001" iyz="0" izz="0.001"/>
  </inertial>
</link>

<joint name="lidar_joint" type="fixed">
  <parent link="head_link"/>
  <child link="lidar_link"/>
  <origin xyz="0.1 0 0.15" rpy="0 0 0"/>
</joint>

<gazebo reference="lidar_link">
  <sensor name="lidar_sensor" type="gpu_lidar">
    <pose>0 0 0 0 0 0</pose>
    <topic>/lidar/points</topic>
    <update_rate>10</update_rate>
    <lidar>
      <scan>
        <horizontal>
          <samples>1800</samples>
          <resolution>1</resolution>
          <min_angle>-3.14159</min_angle>
          <max_angle>3.14159</max_angle>
        </horizontal>
        <vertical>
          <samples>16</samples>
          <resolution>1</resolution>
          <min_angle>-0.2618</min_angle>
          <max_angle>0.2618</max_angle>
        </vertical>
      </scan>
      <range>
        <min>0.1</min>
        <max>30.0</max>
        <resolution>0.01</resolution>
      </range>
      <noise>
        <type>gaussian</type>
        <mean>0.0</mean>
        <stddev>0.01</stddev>
      </noise>
    </lidar>
    <always_on>true</always_on>
    <visualize>true</visualize>
  </sensor>
</gazebo>
```

**Key parameters**:
- **samples**: Number of rays per scan line (higher = denser point cloud)
- **horizontal/vertical angles**: Field of view in radians
- **range**: Minimum and maximum detection distances
- **update_rate**: Scans per second (10-20 Hz typical)
- **noise**: Gaussian noise model (stddev in meters)

:::tip GPU Acceleration
Use `type="gpu_lidar"` instead of `type="lidar"` for GPU-accelerated ray tracing. This is 10-100× faster for dense point clouds.
:::

### Processing LiDAR Data in ROS 2

Subscribe to LiDAR point clouds:

```python
#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import PointCloud2
import sensor_msgs_py.point_cloud2 as pc2
import numpy as np

class LidarProcessor(Node):
    def __init__(self):
        super().__init__('lidar_processor')
        self.subscription = self.create_subscription(
            PointCloud2,
            '/lidar/points',
            self.lidar_callback,
            10
        )
        self.get_logger().info('LiDAR processor started')

    def lidar_callback(self, msg):
        # Convert PointCloud2 to numpy array
        points = []
        for point in pc2.read_points(msg, field_names=("x", "y", "z"), skip_nans=True):
            points.append([point[0], point[1], point[2]])

        points = np.array(points)

        # Basic processing
        num_points = len(points)
        min_distance = np.min(np.linalg.norm(points, axis=1))
        max_distance = np.max(np.linalg.norm(points, axis=1))

        self.get_logger().info(
            f'Received {num_points} points, '
            f'range: {min_distance:.2f}m to {max_distance:.2f}m'
        )

        # Detect obstacles within 2m
        distances = np.linalg.norm(points, axis=1)
        close_points = points[distances < 2.0]

        if len(close_points) > 0:
            self.get_logger().warn(f'Obstacle detected: {len(close_points)} points within 2m')

def main(args=None):
    rclpy.init(args=args)
    processor = LidarProcessor()
    rclpy.spin(processor)
    processor.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### LiDAR Visualization

Visualize point clouds in RViz2:

```bash
# Launch RViz2
rviz2

# Add PointCloud2 display
# - Click "Add" button
# - Select "PointCloud2"
# - Set Topic to "/lidar/points"
# - Set Fixed Frame to "lidar_link" or "base_link"
# - Adjust Size and Color Transformer as desired
```

## Depth Camera Simulation

### RGB-D Cameras

**RGB-D cameras** (e.g., Intel RealSense, Microsoft Kinect) provide both color images and per-pixel depth information. They're essential for:
- **Object detection and recognition**
- **Grasp planning** (knowing object positions in 3D)
- **Visual servoing** (closed-loop control using vision)
- **Human pose estimation**

Depth cameras typically use:
- **Structured light**: Project pattern and measure distortion
- **Time-of-flight**: Measure light travel time
- **Stereo vision**: Compute depth from two cameras

### Depth Camera Configuration in Gazebo

Add an RGB-D camera to your robot:

```xml
<link name="camera_link">
  <visual>
    <geometry>
      <box size="0.03 0.1 0.03"/>
    </geometry>
    <material name="black"/>
  </visual>
  <collision>
    <geometry>
      <box size="0.03 0.1 0.03"/>
    </geometry>
  </collision>
  <inertial>
    <mass value="0.1"/>
    <inertia ixx="0.0001" ixy="0" ixz="0" iyy="0.0001" iyz="0" izz="0.0001"/>
  </inertial>
</link>

<joint name="camera_joint" type="fixed">
  <parent link="head_link"/>
  <child link="camera_link"/>
  <origin xyz="0.08 0 0.05" rpy="0 0 0"/>
</joint>

<gazebo reference="camera_link">
  <sensor name="rgbd_camera" type="depth">
    <update_rate>30</update_rate>
    <camera>
      <horizontal_fov>1.047</horizontal_fov>
      <image>
        <width>640</width>
        <height>480</height>
        <format>R8G8B8</format>
      </image>
      <clip>
        <near>0.1</near>
        <far>10.0</far>
      </clip>
      <noise>
        <type>gaussian</type>
        <mean>0.0</mean>
        <stddev>0.007</stddev>
      </noise>
    </camera>
    <plugin name="camera_controller" filename="libgazebo_ros_camera.so">
      <ros>
        <namespace>/camera</namespace>
        <remapping>~/image_raw:=rgb/image_raw</remapping>
        <remapping>~/depth/image_raw:=depth/image_raw</remapping>
        <remapping>~/camera_info:=rgb/camera_info</remapping>
        <remapping>~/depth/camera_info:=depth/camera_info</remapping>
        <remapping>~/points:=depth/points</remapping>
      </ros>
      <frame_name>camera_link</frame_name>
      <hack_baseline>0.07</hack_baseline>
      <min_depth>0.1</min_depth>
      <max_depth>10.0</max_depth>
    </plugin>
  </sensor>
</gazebo>
```

**Key parameters**:
- **horizontal_fov**: Field of view in radians (1.047 rad ≈ 60°)
- **image size**: Resolution (640×480 typical, higher = more detail but slower)
- **clip near/far**: Depth range (0.1m to 10m typical for indoor)
- **update_rate**: Frames per second (30 Hz typical)

### Processing Depth Images

Process RGB-D data in ROS 2:

```python
#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import Image, CameraInfo
from cv_bridge import CvBridge
import cv2
import numpy as np

class DepthCameraProcessor(Node):
    def __init__(self):
        super().__init__('depth_camera_processor')
        self.bridge = CvBridge()

        # Subscribe to RGB and depth images
        self.rgb_sub = self.create_subscription(
            Image,
            '/camera/rgb/image_raw',
            self.rgb_callback,
            10
        )
        self.depth_sub = self.create_subscription(
            Image,
            '/camera/depth/image_raw',
            self.depth_callback,
            10
        )

        self.latest_rgb = None
        self.latest_depth = None

    def rgb_callback(self, msg):
        # Convert ROS Image to OpenCV format
        self.latest_rgb = self.bridge.imgmsg_to_cv2(msg, desired_encoding='bgr8')

    def depth_callback(self, msg):
        # Convert depth image (32FC1 format)
        self.latest_depth = self.bridge.imgmsg_to_cv2(msg, desired_encoding='32FC1')

        if self.latest_rgb is not None and self.latest_depth is not None:
            self.process_rgbd()

    def process_rgbd(self):
        # Find closest point
        valid_depths = self.latest_depth[np.isfinite(self.latest_depth)]
        if len(valid_depths) == 0:
            return

        min_depth = np.min(valid_depths)
        max_depth = np.max(valid_depths)
        mean_depth = np.mean(valid_depths)

        self.get_logger().info(
            f'Depth range: {min_depth:.2f}m to {max_depth:.2f}m, '
            f'mean: {mean_depth:.2f}m'
        )

        # Detect objects within 1m
        close_mask = (self.latest_depth < 1.0) & (self.latest_depth > 0.1)
        if np.any(close_mask):
            self.get_logger().warn('Object detected within 1m')

            # Visualize close objects
            vis_image = self.latest_rgb.copy()
            vis_image[close_mask] = [0, 0, 255]  # Highlight in red
            cv2.imshow('Close Objects', vis_image)
            cv2.waitKey(1)

def main(args=None):
    rclpy.init(args=args)
    processor = DepthCameraProcessor()
    rclpy.spin(processor)
    processor.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Depth Camera Calibration

Camera intrinsic parameters are published on the `camera_info` topic:

```python
from sensor_msgs.msg import CameraInfo

class CameraCalibration(Node):
    def __init__(self):
        super().__init__('camera_calibration')
        self.info_sub = self.create_subscription(
            CameraInfo,
            '/camera/rgb/camera_info',
            self.info_callback,
            10
        )

    def info_callback(self, msg):
        # Extract camera matrix
        fx = msg.k[0]  # Focal length x
        fy = msg.k[4]  # Focal length y
        cx = msg.k[2]  # Principal point x
        cy = msg.k[5]  # Principal point y

        self.get_logger().info(
            f'Camera intrinsics: fx={fx:.1f}, fy={fy:.1f}, '
            f'cx={cx:.1f}, cy={cy:.1f}'
        )

        # Convert pixel to 3D point
        # Given pixel (u, v) and depth d:
        # X = (u - cx) * d / fx
        # Y = (v - cy) * d / fy
        # Z = d
```

## IMU Simulation

### What is an IMU?

An **IMU** (Inertial Measurement Unit) measures:
- **Linear acceleration** (3-axis accelerometer)
- **Angular velocity** (3-axis gyroscope)
- **Magnetic field** (3-axis magnetometer, optional)

IMUs are critical for:
- **Orientation estimation** (roll, pitch, yaw)
- **Balance control** (detecting falls)
- **Dead reckoning** (estimating position from motion)
- **Sensor fusion** (combining with other sensors)

For humanoid robots, IMUs are typically placed in the torso to measure body orientation and acceleration.

### IMU Configuration in Gazebo

Add an IMU sensor:

```xml
<link name="imu_link">
  <inertial>
    <mass value="0.01"/>
    <inertia ixx="0.00001" ixy="0" ixz="0" iyy="0.00001" iyz="0" izz="0.00001"/>
  </inertial>
</link>

<joint name="imu_joint" type="fixed">
  <parent link="torso_link"/>
  <child link="imu_link"/>
  <origin xyz="0 0 0" rpy="0 0 0"/>
</joint>

<gazebo reference="imu_link">
  <sensor name="imu_sensor" type="imu">
    <always_on>true</always_on>
    <update_rate>100</update_rate>
    <imu>
      <angular_velocity>
        <x>
          <noise type="gaussian">
            <mean>0.0</mean>
            <stddev>0.01</stddev>
          </noise>
        </x>
        <y>
          <noise type="gaussian">
            <mean>0.0</mean>
            <stddev>0.01</stddev>
          </noise>
        </y>
        <z>
          <noise type="gaussian">
            <mean>0.0</mean>
            <stddev>0.01</stddev>
          </noise>
        </z>
      </angular_velocity>
      <linear_acceleration>
        <x>
          <noise type="gaussian">
            <mean>0.0</mean>
            <stddev>0.1</stddev>
          </noise>
        </x>
        <y>
          <noise type="gaussian">
            <mean>0.0</mean>
            <stddev>0.1</stddev>
          </noise>
        </y>
        <z>
          <noise type="gaussian">
            <mean>0.0</mean>
            <stddev>0.1</stddev>
          </noise>
        </z>
      </linear_acceleration>
    </imu>
    <plugin name="imu_plugin" filename="libgazebo_ros_imu_sensor.so">
      <ros>
        <namespace>/imu</namespace>
        <remapping>~/out:=data</remapping>
      </ros>
      <frame_name>imu_link</frame_name>
    </plugin>
  </sensor>
</gazebo>
```

**Key parameters**:
- **update_rate**: Samples per second (100-1000 Hz typical)
- **angular_velocity noise**: Gyroscope noise (rad/s)
- **linear_acceleration noise**: Accelerometer noise (m/s²)

:::warning Noise Modeling
Real IMUs have bias drift, temperature sensitivity, and non-Gaussian noise. Simple Gaussian noise is an approximation. For high-fidelity simulation, use more sophisticated noise models.
:::

### Processing IMU Data

Subscribe to IMU measurements:

```python
#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import Imu
import numpy as np
from scipy.spatial.transform import Rotation

class ImuProcessor(Node):
    def __init__(self):
        super().__init__('imu_processor')
        self.subscription = self.create_subscription(
            Imu,
            '/imu/data',
            self.imu_callback,
            10
        )
        self.get_logger().info('IMU processor started')

    def imu_callback(self, msg):
        # Extract orientation (quaternion)
        quat = [
            msg.orientation.x,
            msg.orientation.y,
            msg.orientation.z,
            msg.orientation.w
        ]

        # Convert to Euler angles (roll, pitch, yaw)
        rotation = Rotation.from_quat(quat)
        roll, pitch, yaw = rotation.as_euler('xyz', degrees=True)

        # Extract angular velocity
        gyro = [
            msg.angular_velocity.x,
            msg.angular_velocity.y,
            msg.angular_velocity.z
        ]

        # Extract linear acceleration
        accel = [
            msg.linear_acceleration.x,
            msg.linear_acceleration.y,
            msg.linear_acceleration.z
        ]

        # Compute acceleration magnitude
        accel_mag = np.linalg.norm(accel)

        self.get_logger().info(
            f'Orientation: roll={roll:.1f}°, pitch={pitch:.1f}°, yaw={yaw:.1f}° | '
            f'Accel: {accel_mag:.2f} m/s²'
        )

        # Detect fall (large pitch/roll or high acceleration)
        if abs(roll) > 45 or abs(pitch) > 45:
            self.get_logger().warn('FALL DETECTED: Large tilt angle!')

        if accel_mag > 20.0:
            self.get_logger().warn('IMPACT DETECTED: High acceleration!')

def main(args=None):
    rclpy.init(args=args)
    processor = ImuProcessor()
    rclpy.spin(processor)
    processor.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Sensor Fusion with robot_localization

Combine IMU with other sensors using the `robot_localization` package:

```yaml
# ekf_config.yaml
ekf_filter_node:
  ros__parameters:
    frequency: 30.0
    sensor_timeout: 0.1
    two_d_mode: false

    # IMU configuration
    imu0: /imu/data
    imu0_config: [false, false, false,  # x, y, z position
                  true,  true,  true,   # roll, pitch, yaw
                  false, false, false,  # x_vel, y_vel, z_vel
                  true,  true,  true,   # roll_vel, pitch_vel, yaw_vel
                  true,  true,  true]   # x_accel, y_accel, z_accel
    imu0_differential: false
    imu0_relative: false

    # Odometry configuration (if available)
    odom0: /odom
    odom0_config: [true,  true,  true,   # x, y, z position
                   false, false, false,  # roll, pitch, yaw
                   true,  true,  true,   # x_vel, y_vel, z_vel
                   false, false, false,  # roll_vel, pitch_vel, yaw_vel
                   false, false, false]  # x_accel, y_accel, z_accel
```

Launch sensor fusion:

```bash
ros2 run robot_localization ekf_node --ros-args --params-file ekf_config.yaml
```

## Sensor Noise and Realism

### Types of Sensor Noise

Real sensors have multiple noise sources:

1. **Gaussian noise**: Random fluctuations around true value
2. **Bias**: Constant offset from true value
3. **Drift**: Slowly changing bias over time
4. **Quantization**: Discrete measurement levels
5. **Outliers**: Occasional large errors

### Configuring Realistic Noise

Add multiple noise types:

```xml
<noise>
  <type>gaussian</type>
  <mean>0.0</mean>
  <stddev>0.01</stddev>
  <bias_mean>0.005</bias_mean>
  <bias_stddev>0.001</bias_stddev>
  <precision>0.001</precision>
</noise>
```

### Simulating Sensor Failures

Test robustness to sensor failures:

```python
class SensorFailureSimulator(Node):
    def __init__(self):
        super().__init__('sensor_failure_simulator')

        # Subscribe to real sensor
        self.sub = self.create_subscription(
            PointCloud2,
            '/lidar/points',
            self.sensor_callback,
            10
        )

        # Publish degraded sensor data
        self.pub = self.create_publisher(
            PointCloud2,
            '/lidar/points_degraded',
            10
        )

        self.failure_probability = 0.1  # 10% packet loss

    def sensor_callback(self, msg):
        # Simulate packet loss
        if np.random.random() < self.failure_probability:
            self.get_logger().warn('Simulated sensor packet loss')
            return

        # Simulate reduced range
        # (Process point cloud and remove distant points)

        self.pub.publish(msg)
```

## Multi-Sensor Integration Example

Combine LiDAR, depth camera, and IMU for robust perception:

```python
#!/usr/bin/env python3
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import PointCloud2, Image, Imu
from message_filters import ApproximateTimeSynchronizer, Subscriber

class MultiSensorFusion(Node):
    def __init__(self):
        super().__init__('multi_sensor_fusion')

        # Create synchronized subscribers
        lidar_sub = Subscriber(self, PointCloud2, '/lidar/points')
        depth_sub = Subscriber(self, Image, '/camera/depth/image_raw')
        imu_sub = Subscriber(self, Imu, '/imu/data')

        # Synchronize messages with 0.1s tolerance
        self.sync = ApproximateTimeSynchronizer(
            [lidar_sub, depth_sub, imu_sub],
            queue_size=10,
            slop=0.1
        )
        self.sync.registerCallback(self.sensor_callback)

        self.get_logger().info('Multi-sensor fusion started')

    def sensor_callback(self, lidar_msg, depth_msg, imu_msg):
        # All three sensor messages are synchronized
        self.get_logger().info('Received synchronized sensor data')

        # Process combined sensor data
        # - Use IMU for orientation
        # - Use LiDAR for long-range obstacles
        # - Use depth camera for close-range objects
        # - Fuse into unified world model

def main(args=None):
    rclpy.init(args=args)
    fusion = MultiSensorFusion()
    rclpy.spin(fusion)
    fusion.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Exercises

### Exercise 1: LiDAR Configuration

Configure a 3D LiDAR with:
- 32 vertical scan lines
- 360° horizontal field of view
- 0.1m to 50m range
- 20 Hz update rate
- Realistic noise (stddev = 0.02m)

Test in a Gazebo world with obstacles at various distances.

### Exercise 2: Depth Camera Processing

Write a ROS 2 node that:
- Subscribes to RGB-D camera data
- Detects the closest object in the scene
- Publishes the 3D position of the closest point
- Visualizes the result in RViz2

### Exercise 3: IMU-Based Fall Detection

Implement a fall detection algorithm using IMU data:
- Monitor roll, pitch, and acceleration
- Trigger alert if tilt > 60° or acceleration > 25 m/s²
- Publish fall detection events on a custom topic
- Test by tipping the robot in simulation

## Summary

Sensor simulation is essential for developing and testing perception algorithms. Key takeaways:

- **LiDAR**: Provides 3D point clouds for mapping and obstacle detection
- **Depth cameras**: Offer RGB-D data for close-range perception and manipulation
- **IMU**: Measures orientation and acceleration for balance and localization
- **Noise modeling**: Realistic noise improves algorithm robustness
- **Sensor fusion**: Combining multiple sensors provides more reliable perception
- **Validation**: Test sensor configurations in simulation before hardware deployment

With properly configured simulated sensors, you can develop and validate perception algorithms without expensive hardware, accelerating your development cycle.

## References

1. Thrun, S., Burgard, W., & Fox, D. (2005). *Probabilistic Robotics*. MIT Press. ISBN: 978-0262201629
2. Gazebo Sensor Documentation. [http://gazebosim.org/tutorials?tut=ros_gzplugins#Sensor](http://gazebosim.org/tutorials?tut=ros_gzplugins#Sensor)
3. ROS 2 sensor_msgs Documentation. [https://github.com/ros2/common_interfaces/tree/rolling/sensor_msgs](https://github.com/ros2/common_interfaces/tree/rolling/sensor_msgs)
4. Pomerleau, F., et al. (2015). "A Review of Point Cloud Registration Algorithms for Mobile Robotics". *Foundations and Trends in Robotics*, 4(1), 1-104. DOI: 10.1561/2300000035
5. Horaud, R., et al. (2016). "An overview of depth cameras and range scanners based on time-of-flight technologies". *Machine Vision and Applications*, 27(7), 1005-1020. DOI: 10.1007/s00138-016-0784-4
6. Woodman, O. J. (2007). "An introduction to inertial navigation". *University of Cambridge Technical Report*, UCAM-CL-TR-696. [PDF](https://www.cl.cam.ac.uk/techreports/UCAM-CL-TR-696.pdf)
7. Moore, T., & Stouch, D. (2016). "A Generalized Extended Kalman Filter Implementation for the Robot Operating System". *Intelligent Autonomous Systems 13*, 335-348. DOI: 10.1007/978-3-319-08338-4_25
8. Rusu, R. B., & Cousins, S. (2011). "3D is here: Point Cloud Library (PCL)". *IEEE International Conference on Robotics and Automation*. DOI: 10.1109/ICRA.2011.5980567
