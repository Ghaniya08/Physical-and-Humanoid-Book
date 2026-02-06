---
title: Isaac Sim & Synthetic Data Generation
description: Learn to use Isaac Sim for photorealistic simulation and synthetic data generation for training AI models
keywords: [Isaac Sim, NVIDIA Omniverse, synthetic data, photorealistic rendering, domain randomization, dataset generation]
sidebar_position: 1
---

# Isaac Sim & Synthetic Data Generation

## Introduction

Training robust perception models for robotics requires massive amounts of labeled data. Collecting and annotating real-world data is expensive, time-consuming, and often impractical for edge cases or dangerous scenarios. **NVIDIA Isaac Sim** solves this problem by providing photorealistic simulation that can generate unlimited synthetic training data with perfect ground-truth labels.

Isaac Sim is built on NVIDIA Omniverse, a platform for real-time 3D collaboration and simulation. It combines:
- **Photorealistic rendering**: Ray-traced graphics indistinguishable from real images
- **Physics simulation**: Accurate dynamics powered by PhysX
- **Sensor simulation**: Realistic cameras, LiDAR, and other sensors
- **Domain randomization**: Automatic variation of scenes for robust training
- **ROS 2 integration**: Seamless connection to the ROS ecosystem

In this chapter, you'll learn to set up Isaac Sim, create photorealistic environments, configure sensors for data collection, implement domain randomization, and generate synthetic datasets for training perception models.

## Learning Objectives

By the end of this chapter, you will be able to:
- Install and configure Isaac Sim on Ubuntu with NVIDIA GPU
- Create photorealistic simulation environments with realistic lighting
- Import and configure humanoid robot models in Isaac Sim
- Set up cameras and sensors for data collection
- Implement domain randomization for robust training data
- Generate and export synthetic datasets with ground-truth labels
- Understand the sim-to-real gap and mitigation strategies

## Prerequisites

- Completion of [Module 2: Digital Twin Simulation](../module-2-digital-twin/index.md)
- NVIDIA GPU with RTX capabilities (RTX 2060 or better recommended)
- Ubuntu 20.04 or 22.04
- NVIDIA drivers 525.x or later
- Basic understanding of machine learning and computer vision
- Familiarity with Python programming

## What is Isaac Sim?

### Isaac Sim vs. Traditional Simulators

| Feature | Gazebo | Isaac Sim |
|---------|--------|-----------|
| **Rendering** | Basic OpenGL | Photorealistic ray tracing |
| **Physics** | ODE/Bullet/DART | NVIDIA PhysX 5 |
| **GPU acceleration** | Limited | Full GPU acceleration |
| **Synthetic data** | Manual setup | Built-in tools |
| **Domain randomization** | Custom scripts | Native support |
| **Performance** | CPU-bound | GPU-accelerated |
| **Learning curve** | Moderate | Steep |

**Use Isaac Sim when**:
- Generating synthetic training data for perception models
- Requiring photorealistic rendering for sim-to-real transfer
- Leveraging GPU acceleration for large-scale simulations
- Running reinforcement learning with thousands of parallel environments

**Use Gazebo when**:
- Focusing on control algorithms rather than perception
- Working with limited GPU resources
- Requiring mature ROS integration and community support

### Key Features for Robotics

1. **Replicator**: Synthetic data generation framework with domain randomization
2. **Isaac Sensor**: Realistic camera, LiDAR, and IMU simulation
3. **Isaac Cortex**: Behavior trees and task planning
4. **Isaac Gym**: Massively parallel reinforcement learning
5. **ROS 2 Bridge**: Bidirectional communication with ROS 2

## Installing Isaac Sim

### System Requirements

**Minimum**:
- NVIDIA RTX 2060 or better
- 32GB RAM
- 50GB disk space
- Ubuntu 20.04/22.04

**Recommended**:
- NVIDIA RTX 3080 or better
- 64GB RAM
- 100GB SSD storage
- Ubuntu 22.04

### Installation Steps

1. **Install NVIDIA drivers**:

```bash
# Check current driver version
nvidia-smi

# If needed, install latest drivers
sudo apt update
sudo apt install nvidia-driver-535
sudo reboot
```

2. **Download Isaac Sim**:

Visit [NVIDIA Isaac Sim Downloads](https://developer.nvidia.com/isaac-sim) and download the latest version (2023.1.1 or later).

3. **Install via Omniverse Launcher** (recommended):

```bash
# Download Omniverse Launcher
wget https://install.launcher.omniverse.nvidia.com/installers/omniverse-launcher-linux.AppImage

# Make executable and run
chmod +x omniverse-launcher-linux.AppImage
./omniverse-launcher-linux.AppImage
```

In the Launcher:
- Go to Exchange tab
- Find "Isaac Sim"
- Click Install
- Wait for download and installation (may take 30+ minutes)

4. **Launch Isaac Sim**:

```bash
# Via Omniverse Launcher (GUI)
# Or via command line:
~/.local/share/ov/pkg/isaac_sim-*/isaac-sim.sh
```

:::tip First Launch
The first launch may take several minutes as Isaac Sim compiles shaders and initializes the environment. Subsequent launches are faster.
:::

### Verifying Installation

Test Isaac Sim with a simple scene:

```python
# test_isaac_sim.py
from omni.isaac.kit import SimulationApp

# Launch Isaac Sim
simulation_app = SimulationApp({"headless": False})

from omni.isaac.core import World
from omni.isaac.core.objects import DynamicCuboid

# Create world
world = World()
world.scene.add_default_ground_plane()

# Add a cube
cube = world.scene.add(
    DynamicCuboid(
        prim_path="/World/Cube",
        name="cube",
        position=[0, 0, 1.0],
        size=0.5,
        color=[1.0, 0.0, 0.0]
    )
)

# Run simulation
world.reset()
for i in range(1000):
    world.step(render=True)

simulation_app.close()
```

Run the test:

```bash
~/.local/share/ov/pkg/isaac_sim-*/python.sh test_isaac_sim.py
```

You should see a red cube falling and bouncing on the ground plane.

## Creating Photorealistic Environments

### Scene Setup

Create a realistic indoor environment:

```python
# create_environment.py
from omni.isaac.kit import SimulationApp

simulation_app = SimulationApp({"headless": False})

from omni.isaac.core import World
from omni.isaac.core.utils.stage import add_reference_to_stage
import omni.isaac.core.utils.prims as prim_utils

# Create world
world = World()

# Add ground plane with realistic material
world.scene.add_default_ground_plane(
    z_position=0,
    name="ground",
    prim_path="/World/Ground",
    static_friction=0.5,
    dynamic_friction=0.5,
    restitution=0.8
)

# Add lighting (HDRI environment)
import omni.kit.commands
omni.kit.commands.execute(
    "CreatePrim",
    prim_type="DomeLight",
    prim_path="/World/DomeLight",
    attributes={
        "inputs:intensity": 1000.0,
        "inputs:texture:file": "omniverse://localhost/NVIDIA/Assets/Skies/Indoor/ZetoCG_com_WarehouseInterior2.hdr"
    }
)

# Add walls to create a room
wall_height = 3.0
wall_thickness = 0.2
room_size = 10.0

# Back wall
prim_utils.create_prim(
    "/World/BackWall",
    "Cube",
    position=[0, room_size/2, wall_height/2],
    scale=[room_size, wall_thickness, wall_height]
)

# Left wall
prim_utils.create_prim(
    "/World/LeftWall",
    "Cube",
    position=[-room_size/2, 0, wall_height/2],
    scale=[wall_thickness, room_size, wall_height]
)

# Right wall
prim_utils.create_prim(
    "/World/RightWall",
    "Cube",
    position=[room_size/2, 0, wall_height/2],
    scale=[wall_thickness, room_size, wall_height]
)

print("Environment created. Press Ctrl+C to exit.")
world.reset()

# Keep simulation running
while simulation_app.is_running():
    world.step(render=True)

simulation_app.close()
```

### Material Configuration

Apply realistic materials using MDL (Material Definition Language):

```python
import omni.kit.commands

def apply_wood_material(prim_path):
    """Apply wood material to a prim"""
    omni.kit.commands.execute(
        "BindMaterialCommand",
        prim_path=prim_path,
        material_path="/World/Looks/Wood",
        strength=1.0
    )

    # Configure material properties
    omni.kit.commands.execute(
        "CreateMdlMaterialPrim",
        mtl_url="OmniPBR.mdl",
        mtl_name="OmniPBR",
        mtl_path="/World/Looks/Wood"
    )

    # Set wood texture and properties
    import omni.usd
    stage = omni.usd.get_context().get_stage()
    material = stage.GetPrimAtPath("/World/Looks/Wood")

    # Set base color (wood texture)
    material.GetAttribute("inputs:diffuse_texture").Set(
        "omniverse://localhost/NVIDIA/Assets/Materials/2023_1/Base/Wood/Oak_Planks.mdl"
    )
    material.GetAttribute("inputs:metallic_constant").Set(0.0)
    material.GetAttribute("inputs:roughness_constant").Set(0.6)

def apply_metal_material(prim_path):
    """Apply metallic material to a prim"""
    omni.kit.commands.execute(
        "CreateMdlMaterialPrim",
        mtl_url="OmniPBR.mdl",
        mtl_name="OmniPBR",
        mtl_path="/World/Looks/Metal"
    )

    import omni.usd
    stage = omni.usd.get_context().get_stage()
    material = stage.GetPrimAtPath("/World/Looks/Metal")

    material.GetAttribute("inputs:diffuse_color_constant").Set((0.8, 0.8, 0.8))
    material.GetAttribute("inputs:metallic_constant").Set(1.0)
    material.GetAttribute("inputs:roughness_constant").Set(0.3)

    omni.kit.commands.execute(
        "BindMaterialCommand",
        prim_path=prim_path,
        material_path="/World/Looks/Metal",
        strength=1.0
    )
```

### Lighting Configuration

Set up realistic lighting for photorealistic rendering:

```python
def setup_lighting():
    """Configure realistic lighting"""

    # Dome light (HDRI environment)
    omni.kit.commands.execute(
        "CreatePrim",
        prim_type="DomeLight",
        prim_path="/World/DomeLight",
        attributes={
            "inputs:intensity": 1000.0,
            "inputs:texture:file": "omniverse://localhost/NVIDIA/Assets/Skies/Indoor/ZetoCG_com_WarehouseInterior2.hdr",
            "inputs:texture:format": "latlong"
        }
    )

    # Directional light (sun)
    omni.kit.commands.execute(
        "CreatePrim",
        prim_type="DistantLight",
        prim_path="/World/SunLight",
        attributes={
            "inputs:intensity": 3000.0,
            "inputs:angle": 0.53,  # Sun angular diameter
            "inputs:color": (1.0, 0.95, 0.9),  # Warm sunlight
            "xformOp:rotateXYZ": (-45, 30, 0)  # Sun position
        }
    )

    # Fill light (soft ambient)
    omni.kit.commands.execute(
        "CreatePrim",
        prim_type="RectLight",
        prim_path="/World/FillLight",
        attributes={
            "inputs:intensity": 500.0,
            "inputs:width": 5.0,
            "inputs:height": 5.0,
            "inputs:color": (0.9, 0.95, 1.0),  # Cool fill light
            "xformOp:translate": (0, 0, 3),
            "xformOp:rotateXYZ": (180, 0, 0)
        }
    )
```

## Importing Robot Models

### Loading URDF in Isaac Sim

Import your humanoid robot from URDF:

```python
from omni.isaac.core.utils.extensions import enable_extension
enable_extension("omni.importer.urdf")

from omni.importer.urdf import _urdf
import omni.kit.commands

def import_robot_urdf(urdf_path, robot_prim_path="/World/Robot"):
    """Import URDF robot into Isaac Sim"""

    # Configure import settings
    import_config = _urdf.ImportConfig()
    import_config.merge_fixed_joints = False
    import_config.convex_decomp = True  # Use convex decomposition for collisions
    import_config.import_inertia_tensor = True
    import_config.fix_base = False  # Allow robot to move
    import_config.distance_scale = 1.0  # Meters

    # Import URDF
    success, prim_path = omni.kit.commands.execute(
        "URDFParseAndImportFile",
        urdf_path=urdf_path,
        import_config=import_config,
        dest_path=robot_prim_path
    )

    if success:
        print(f"Robot imported successfully at {prim_path}")
        return prim_path
    else:
        print("Failed to import robot")
        return None

# Usage
robot_path = import_robot_urdf("/path/to/humanoid.urdf")
```

### Configuring Robot Physics

Set up articulation properties for the robot:

```python
from omni.isaac.core.articulations import Articulation

def configure_robot_physics(robot_prim_path):
    """Configure physics properties for humanoid robot"""

    # Create articulation
    robot = Articulation(prim_path=robot_prim_path)
    robot.initialize()

    # Get joint names
    joint_names = robot.dof_names
    print(f"Robot has {len(joint_names)} joints: {joint_names}")

    # Set joint properties
    for joint_name in joint_names:
        # Set joint stiffness and damping
        robot.set_joint_stiffness(joint_name, 1000.0)
        robot.set_joint_damping(joint_name, 100.0)

        # Set joint limits (if not already in URDF)
        # robot.set_joint_limits(joint_name, lower=-3.14, upper=3.14)

    # Set default joint positions (standing pose)
    default_positions = {
        "left_hip_pitch": 0.0,
        "left_knee": 0.5,
        "left_ankle": -0.5,
        "right_hip_pitch": 0.0,
        "right_knee": 0.5,
        "right_ankle": -0.5,
        # ... other joints
    }

    for joint_name, position in default_positions.items():
        if joint_name in joint_names:
            robot.set_joint_position(joint_name, position)

    return robot
```

## Camera and Sensor Configuration

### RGB Camera Setup

Configure a camera for image capture:

```python
from omni.isaac.sensor import Camera
import numpy as np

def create_rgb_camera(camera_path="/World/Camera"):
    """Create RGB camera for data collection"""

    camera = Camera(
        prim_path=camera_path,
        position=np.array([2.0, 0.0, 1.5]),
        frequency=30,  # 30 Hz
        resolution=(1920, 1080),
        orientation=np.array([1, 0, 0, 0])  # Quaternion
    )

    camera.initialize()
    camera.add_motion_vectors_to_frame()  # For optical flow

    return camera

def capture_image(camera):
    """Capture and save image from camera"""

    # Get camera data
    camera_data = camera.get_current_frame()

    # Extract RGB image
    rgb_image = camera_data["rgba"][:, :, :3]  # Remove alpha channel

    # Extract depth
    depth_image = camera_data["distance_to_image_plane"]

    # Extract segmentation
    semantic_seg = camera_data["semantic_segmentation"]
    instance_seg = camera_data["instance_segmentation"]

    return {
        "rgb": rgb_image,
        "depth": depth_image,
        "semantic": semantic_seg,
        "instance": instance_seg
    }
```

### Annotated Data Collection

Collect images with ground-truth labels:

```python
import os
from PIL import Image

def collect_annotated_dataset(camera, num_images=1000, output_dir="./dataset"):
    """Collect dataset with ground-truth annotations"""

    os.makedirs(output_dir, exist_ok=True)
    os.makedirs(f"{output_dir}/rgb", exist_ok=True)
    os.makedirs(f"{output_dir}/depth", exist_ok=True)
    os.makedirs(f"{output_dir}/semantic", exist_ok=True)
    os.makedirs(f"{output_dir}/instance", exist_ok=True)

    for i in range(num_images):
        # Step simulation
        world.step(render=True)

        # Capture frame
        data = capture_image(camera)

        # Save RGB image
        rgb_img = Image.fromarray(data["rgb"].astype(np.uint8))
        rgb_img.save(f"{output_dir}/rgb/{i:06d}.png")

        # Save depth (as 16-bit PNG)
        depth_normalized = (data["depth"] * 1000).astype(np.uint16)  # mm
        depth_img = Image.fromarray(depth_normalized)
        depth_img.save(f"{output_dir}/depth/{i:06d}.png")

        # Save semantic segmentation
        semantic_img = Image.fromarray(data["semantic"].astype(np.uint8))
        semantic_img.save(f"{output_dir}/semantic/{i:06d}.png")

        # Save instance segmentation
        instance_img = Image.fromarray(data["instance"].astype(np.uint16))
        instance_img.save(f"{output_dir}/instance/{i:06d}.png")

        if i % 100 == 0:
            print(f"Collected {i}/{num_images} images")

    print(f"Dataset collection complete: {num_images} images saved to {output_dir}")
```

## Domain Randomization

### What is Domain Randomization?

**Domain randomization** varies simulation parameters (lighting, textures, object positions, camera angles) to create diverse training data. This helps models generalize to real-world conditions and reduces the sim-to-real gap.

**Randomization strategies**:
- **Lighting**: Vary intensity, color, direction
- **Textures**: Random materials on objects
- **Object placement**: Random positions and orientations
- **Camera pose**: Random viewpoints
- **Distractors**: Add random background objects
- **Sensor noise**: Simulate realistic sensor imperfections

### Implementing Domain Randomization

Use Isaac Sim's Replicator for domain randomization:

```python
import omni.replicator.core as rep

def setup_domain_randomization():
    """Configure domain randomization for robust training data"""

    # Randomize lighting
    with rep.trigger.on_frame(num_frames=1):
        # Randomize dome light intensity
        rep.modify.attribute(
            "/World/DomeLight",
            "inputs:intensity",
            rep.distribution.uniform(500, 2000)
        )

        # Randomize dome light rotation
        rep.modify.pose(
            "/World/DomeLight",
            rotation=rep.distribution.uniform((0, 0, 0), (360, 360, 360))
        )

    # Randomize object materials
    objects = ["/World/Cube", "/World/Sphere", "/World/Cylinder"]
    with rep.trigger.on_frame():
        for obj in objects:
            rep.randomizer.materials(
                obj,
                materials=rep.get.material_prims()
            )

    # Randomize object positions
    with rep.trigger.on_frame():
        for obj in objects:
            rep.modify.pose(
                obj,
                position=rep.distribution.uniform((-2, -2, 0.5), (2, 2, 2)),
                rotation=rep.distribution.uniform((0, 0, 0), (360, 360, 360))
            )

    # Randomize camera pose
    with rep.trigger.on_frame():
        rep.modify.pose(
            "/World/Camera",
            position=rep.distribution.uniform((1, -2, 1), (3, 2, 2)),
            look_at="/World/Robot"
        )

def randomize_scene():
    """Manually randomize scene parameters"""
    import random

    # Randomize lighting
    light_intensity = random.uniform(500, 2000)
    omni.kit.commands.execute(
        "ChangeProperty",
        prop_path="/World/DomeLight.inputs:intensity",
        value=light_intensity,
        prev=None
    )

    # Randomize object colors
    objects = ["/World/Cube", "/World/Sphere"]
    for obj in objects:
        color = (random.random(), random.random(), random.random())
        # Apply random color to object material
```

### Synthetic Data Generation Pipeline

Complete pipeline for generating training datasets:

```python
def generate_synthetic_dataset(
    num_images=10000,
    output_dir="./synthetic_dataset",
    randomize=True
):
    """Generate large-scale synthetic dataset with domain randomization"""

    # Setup scene
    world = World()
    world.scene.add_default_ground_plane()

    # Import robot
    robot_path = import_robot_urdf("/path/to/humanoid.urdf")
    robot = configure_robot_physics(robot_path)

    # Create camera
    camera = create_rgb_camera()

    # Setup domain randomization
    if randomize:
        setup_domain_randomization()

    # Reset world
    world.reset()

    # Collect data
    for i in range(num_images):
        # Randomize scene
        if randomize:
            randomize_scene()

        # Randomize robot pose
        for joint_name in robot.dof_names:
            random_pos = np.random.uniform(-1.0, 1.0)
            robot.set_joint_position(joint_name, random_pos)

        # Step simulation
        world.step(render=True)

        # Capture and save frame
        data = capture_image(camera)
        save_frame(data, i, output_dir)

        if i % 1000 == 0:
            print(f"Generated {i}/{num_images} images")

    print(f"Dataset generation complete!")
```

## Sim-to-Real Transfer

### Understanding the Sim-to-Real Gap

The **sim-to-real gap** refers to differences between simulation and reality that cause models trained in simulation to fail on real robots. Common gaps include:

- **Visual appearance**: Simulated images look different from real images
- **Physics accuracy**: Simulation approximates real-world physics
- **Sensor noise**: Real sensors have noise not present in simulation
- **Lighting conditions**: Real-world lighting is more complex
- **Material properties**: Real materials behave differently

### Mitigation Strategies

1. **Photorealistic rendering**: Use ray tracing and realistic materials
2. **Domain randomization**: Train on diverse simulated conditions
3. **Sensor noise modeling**: Add realistic noise to simulated sensors
4. **Physics calibration**: Match simulation parameters to real robot
5. **Sim-to-real validation**: Test on real robot and iterate

## Exercises

### Exercise 1: Environment Creation

Create a realistic kitchen environment with:
- Countertops, cabinets, and appliances
- Realistic materials (wood, metal, plastic)
- Proper lighting (overhead lights, window light)
- At least 10 manipulable objects (cups, plates, utensils)

### Exercise 2: Data Collection

Collect a dataset of 1000 images with:
- RGB images at 1920×1080 resolution
- Depth maps
- Semantic segmentation masks
- Bounding boxes for all objects
- Save in a format compatible with COCO or Pascal VOC

### Exercise 3: Domain Randomization

Implement domain randomization that varies:
- Lighting intensity (500-3000 lux)
- Object textures (at least 5 different materials)
- Camera viewpoint (random positions around robot)
- Background clutter (add 5-10 random objects)

Generate 100 images and verify visual diversity.

## Summary

Isaac Sim provides powerful tools for generating synthetic training data. Key takeaways:

- **Photorealistic rendering**: Ray-traced graphics enable realistic synthetic data
- **Perfect labels**: Automatic ground-truth annotations for all pixels
- **Domain randomization**: Creates diverse training data for robust models
- **GPU acceleration**: Fast data generation at scale
- **ROS 2 integration**: Seamless connection to robotics workflows
- **Sim-to-real**: Proper techniques minimize the reality gap

With Isaac Sim, you can generate unlimited training data for perception models, dramatically accelerating development and reducing the need for expensive real-world data collection.

## References

1. NVIDIA Isaac Sim Documentation. [https://docs.omniverse.nvidia.com/isaacsim/latest/](https://docs.omniverse.nvidia.com/isaacsim/latest/)
2. Tobin, J., et al. (2017). "Domain randomization for transferring deep neural networks from simulation to the real world". *IEEE/RSJ International Conference on Intelligent Robots and Systems*. DOI: 10.1109/IROS.2017.8202133
3. Tremblay, J., et al. (2018). "Training deep networks with synthetic data: Bridging the reality gap by domain randomization". *IEEE Conference on Computer Vision and Pattern Recognition Workshops*. DOI: 10.1109/CVPRW.2018.00143
4. Prakash, A., et al. (2019). "Structured domain randomization: Bridging the reality gap by context-aware synthetic data". *IEEE International Conference on Robotics and Automation*. DOI: 10.1109/ICRA.2019.8794443
5. NVIDIA Omniverse Replicator Documentation. [https://docs.omniverse.nvidia.com/extensions/latest/ext_replicator.html](https://docs.omniverse.nvidia.com/extensions/latest/ext_replicator.html)
6. Mildenhall, B., et al. (2020). "NeRF: Representing scenes as neural radiance fields for view synthesis". *European Conference on Computer Vision*. DOI: 10.1007/978-3-030-58452-8_24
7. Peng, X., et al. (2018). "Sim-to-real transfer of robotic control with dynamics randomization". *IEEE International Conference on Robotics and Automation*. DOI: 10.1109/ICRA.2018.8460528
