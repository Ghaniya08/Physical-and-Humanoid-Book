---
title: Unity Rendering & Human-Robot Interaction
description: Learn to use Unity for photorealistic rendering and human-robot interaction scenarios
keywords: [Unity, rendering, HRI, human-robot interaction, visualization, ROS-Unity integration]
sidebar_position: 3
---

# Unity Rendering & Human-Robot Interaction

## Introduction

While Gazebo excels at physics simulation, Unity offers superior rendering capabilities and tools for creating human-robot interaction (HRI) scenarios. Unity's game engine technology provides photorealistic graphics, advanced lighting, particle effects, and intuitive scene design tools that make it ideal for visualizing humanoid robots in realistic environments.

Unity is particularly valuable for:
- **Photorealistic visualization**: High-quality rendering for presentations and demonstrations
- **HRI research**: Simulating human-robot interactions with virtual humans
- **User interface development**: Creating control panels and monitoring dashboards
- **Virtual reality**: Immersive teleoperation and training environments
- **Synthetic data generation**: Creating diverse training datasets for perception models

In this chapter, you'll learn how to integrate Unity with ROS 2, create realistic environments for humanoid robots, implement HRI scenarios, and leverage Unity's rendering capabilities for robotics applications.

## Learning Objectives

By the end of this chapter, you will be able to:
- Install and configure Unity with ROS 2 integration
- Create realistic 3D environments for robot simulation
- Import robot models from URDF into Unity
- Implement bidirectional communication between Unity and ROS 2
- Design human-robot interaction scenarios
- Configure lighting, materials, and cameras for photorealistic rendering
- Build user interfaces for robot control and monitoring

## Prerequisites

- Completion of [Chapter 2: Gazebo Physics Engine](./chapter-2-gazebo-physics.md)
- Understanding of ROS 2 topics and services
- Basic 3D graphics concepts (meshes, materials, lighting)
- Familiarity with C# programming (helpful but not required)

## Why Unity for Robotics?

### Unity vs. Gazebo

| Feature | Gazebo | Unity |
|---------|--------|-------|
| **Physics accuracy** | Excellent | Good |
| **Rendering quality** | Basic | Photorealistic |
| **Performance** | Moderate | Excellent |
| **HRI tools** | Limited | Extensive |
| **Asset ecosystem** | Small | Massive |
| **Learning curve** | Moderate | Steep |
| **ROS integration** | Native | Via packages |

**Use Gazebo when**: Physics accuracy is critical, testing control algorithms, validating dynamics

**Use Unity when**: Visualization quality matters, HRI research, synthetic data generation, VR/AR applications

**Use both**: Run physics in Gazebo, visualize in Unity (best of both worlds)

### Unity's Strengths for Robotics

1. **High-Performance Rendering Pipeline (HDRP)**: Photorealistic lighting, shadows, reflections
2. **Asset Store**: Thousands of 3D models, environments, and tools
3. **Animation System**: Complex character animations for virtual humans
4. **UI Toolkit**: Professional user interfaces for robot control
5. **ML-Agents**: Reinforcement learning integration
6. **Cross-platform**: Deploy to desktop, mobile, VR headsets

## Installing Unity and ROS Integration

### Unity Installation

1. **Download Unity Hub**: [https://unity.com/download](https://unity.com/download)

2. **Install Unity Editor** (2022.3 LTS recommended):
   - Open Unity Hub
   - Go to Installs → Add
   - Select Unity 2022.3 LTS
   - Add modules: Linux Build Support, Windows Build Support

3. **Create a new project**:
   - Template: 3D (HDRP) for photorealistic rendering
   - Project name: `HumanoidRobotSim`

### ROS-Unity Integration

Unity Technologies provides the **Unity Robotics Hub** for ROS integration.

**Install ROS-TCP-Connector** (Unity side):

1. In Unity, open Window → Package Manager
2. Click + → Add package from git URL
3. Enter: `https://github.com/Unity-Technologies/ROS-TCP-Connector.git?path=/com.unity.robotics.ros-tcp-connector`
4. Click Add

**Install ROS-TCP-Endpoint** (ROS 2 side):

```bash
cd ~/ros2_ws/src
git clone https://github.com/Unity-Technologies/ROS-TCP-Endpoint
cd ~/ros2_ws
colcon build --packages-select ros_tcp_endpoint
source install/setup.bash
```

**Configure connection**:

In Unity:
1. Robotics → ROS Settings
2. Set ROS IP Address: `127.0.0.1` (localhost)
3. Set ROS Port: `10000`
4. Protocol: ROS 2

Start the ROS-TCP endpoint:

```bash
ros2 run ros_tcp_endpoint default_server_endpoint --ros-args -p ROS_IP:=0.0.0.0
```

:::tip Connection Testing
Test the connection by publishing a message from Unity and subscribing in ROS 2, or vice versa. The ROS-TCP-Connector provides example scenes for testing.
:::

## Importing Robot Models into Unity

### URDF Importer

Unity Robotics Hub includes a URDF importer:

1. **Install URDF Importer**:
   - Package Manager → Add from git URL
   - `https://github.com/Unity-Technologies/URDF-Importer.git?path=/com.unity.robotics.urdf-importer`

2. **Import your robot**:
   - Assets → Import Robot from URDF
   - Select your humanoid URDF file
   - Choose import settings:
     - Axis Type: Y Axis (Unity convention)
     - Mesh Decomposer: VHACD (for collision)

3. **Configure articulation body**:
   - Unity converts URDF joints to ArticulationBody components
   - ArticulationBody is Unity's physics system for articulated robots
   - More stable than traditional Rigidbody chains

### Manual Model Setup

For custom models or fine-tuned control:

```csharp
using UnityEngine;

public class HumanoidController : MonoBehaviour
{
    // References to robot joints
    public ArticulationBody leftHipJoint;
    public ArticulationBody leftKneeJoint;
    public ArticulationBody leftAnkleJoint;

    void Start()
    {
        // Configure joint properties
        ConfigureJoint(leftKneeJoint, 0f, 135f, 150f, 1.0f);
    }

    void ConfigureJoint(ArticulationBody joint, float lowerLimit, float upperLimit,
                        float maxForce, float damping)
    {
        var drive = joint.xDrive;
        drive.lowerLimit = lowerLimit;
        drive.upperLimit = upperLimit;
        drive.forceLimit = maxForce;
        drive.damping = damping;
        joint.xDrive = drive;
    }

    void Update()
    {
        // Control joint positions
        SetJointTarget(leftKneeJoint, 45f);
    }

    void SetJointTarget(ArticulationBody joint, float targetAngle)
    {
        var drive = joint.xDrive;
        drive.target = targetAngle;
        joint.xDrive = drive;
    }
}
```

## Creating Realistic Environments

### Scene Setup

Create a realistic indoor environment:

1. **Ground plane**:
   - GameObject → 3D Object → Plane
   - Scale: (10, 1, 10) for 100m² floor
   - Material: Wood or tile texture

2. **Walls**:
   - GameObject → 3D Object → Cube
   - Scale to create walls
   - Material: Painted wall texture

3. **Lighting**:
   - Use HDRI skybox for realistic ambient lighting
   - Add directional light for sun
   - Add point lights for indoor lighting

4. **Props**:
   - Import furniture from Asset Store
   - Add tables, chairs, shelves for context
   - Place objects for manipulation tasks

### Lighting Configuration

Photorealistic lighting with HDRP:

```csharp
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.HighDefinition;

public class LightingManager : MonoBehaviour
{
    public Volume globalVolume;
    public Light sunLight;

    void Start()
    {
        ConfigureHDRP();
        ConfigureSunLight();
    }

    void ConfigureHDRP()
    {
        if (globalVolume.profile.TryGet<Exposure>(out var exposure))
        {
            exposure.mode.value = ExposureMode.Automatic;
            exposure.compensation.value = 0f;
        }

        if (globalVolume.profile.TryGet<AmbientOcclusion>(out var ao))
        {
            ao.active = true;
            ao.intensity.value = 0.5f;
        }
    }

    void ConfigureSunLight()
    {
        sunLight.type = LightType.Directional;
        sunLight.intensity = 100000f; // Lux for HDRP
        sunLight.color = new Color(1f, 0.95f, 0.9f); // Warm sunlight
        sunLight.shadows = LightShadows.Soft;
    }
}
```

### Material Setup

Create realistic materials using HDRP:

1. **Metallic surfaces** (robot body):
   - Metallic: 1.0
   - Smoothness: 0.8-0.9
   - Base color: Gray or colored metal

2. **Plastic surfaces**:
   - Metallic: 0.0
   - Smoothness: 0.5-0.7
   - Base color: Desired plastic color

3. **Fabric surfaces** (clothing):
   - Metallic: 0.0
   - Smoothness: 0.2-0.4
   - Normal map for texture detail

## ROS 2 Communication in Unity

### Publishing Robot State

Send robot joint states from Unity to ROS 2:

```csharp
using UnityEngine;
using Unity.Robotics.ROSTCPConnector;
using RosMessageTypes.Sensor;

public class JointStatePublisher : MonoBehaviour
{
    private ROSConnection ros;
    public string topicName = "/joint_states";
    public float publishRate = 50f; // Hz

    public ArticulationBody[] joints;
    private float timer;

    void Start()
    {
        ros = ROSConnection.GetOrCreateInstance();
        ros.RegisterPublisher<JointStateMsg>(topicName);
    }

    void Update()
    {
        timer += Time.deltaTime;
        if (timer >= 1f / publishRate)
        {
            PublishJointStates();
            timer = 0f;
        }
    }

    void PublishJointStates()
    {
        var msg = new JointStateMsg
        {
            header = new RosMessageTypes.Std.HeaderMsg
            {
                stamp = new RosMessageTypes.BuiltinInterfaces.TimeMsg
                {
                    sec = (int)Time.time,
                    nanosec = (uint)((Time.time % 1) * 1e9)
                }
            },
            name = new string[joints.Length],
            position = new double[joints.Length],
            velocity = new double[joints.Length],
            effort = new double[joints.Length]
        };

        for (int i = 0; i < joints.Length; i++)
        {
            msg.name[i] = joints[i].name;
            msg.position[i] = joints[i].jointPosition[0] * Mathf.Deg2Rad;
            msg.velocity[i] = joints[i].jointVelocity[0] * Mathf.Deg2Rad;
            msg.effort[i] = joints[i].jointForce[0];
        }

        ros.Publish(topicName, msg);
    }
}
```

### Subscribing to Commands

Receive joint commands from ROS 2:

```csharp
using UnityEngine;
using Unity.Robotics.ROSTCPConnector;
using RosMessageTypes.Trajectory;

public class JointCommandSubscriber : MonoBehaviour
{
    private ROSConnection ros;
    public string topicName = "/joint_trajectory";
    public ArticulationBody[] joints;

    void Start()
    {
        ros = ROSConnection.GetOrCreateInstance();
        ros.Subscribe<JointTrajectoryMsg>(topicName, ExecuteTrajectory);
    }

    void ExecuteTrajectory(JointTrajectoryMsg msg)
    {
        if (msg.points.Length == 0) return;

        // Execute first trajectory point (simplified)
        var point = msg.points[0];
        for (int i = 0; i < joints.Length && i < point.positions.Length; i++)
        {
            var drive = joints[i].xDrive;
            drive.target = (float)(point.positions[i] * Mathf.Rad2Deg);
            joints[i].xDrive = drive;
        }
    }
}
```

## Human-Robot Interaction Scenarios

### Virtual Human Characters

Add virtual humans for HRI research:

1. **Import character models**:
   - Use Unity Asset Store characters (e.g., "Starter Assets - Third Person Character Controller")
   - Or import custom models (FBX format)

2. **Animate characters**:
   - Use Unity's Animator component
   - Create animation state machines (idle, walk, wave, point)
   - Blend animations for smooth transitions

3. **Character AI**:
   - Implement navigation with NavMesh
   - Add gaze tracking toward robot
   - Script interaction behaviors

### Example: Handshake Interaction

```csharp
using UnityEngine;

public class HandshakeInteraction : MonoBehaviour
{
    public Transform humanHand;
    public Transform robotHand;
    public Animator humanAnimator;
    public float handshakeDistance = 0.3f;

    private bool isHandshaking = false;

    void Update()
    {
        float distance = Vector3.Distance(humanHand.position, robotHand.position);

        if (distance < handshakeDistance && !isHandshaking)
        {
            StartHandshake();
        }
        else if (distance > handshakeDistance && isHandshaking)
        {
            EndHandshake();
        }
    }

    void StartHandshake()
    {
        isHandshaking = true;
        humanAnimator.SetTrigger("Handshake");
        Debug.Log("Handshake initiated");
        // Send ROS message to robot controller
    }

    void EndHandshake()
    {
        isHandshaking = false;
        humanAnimator.SetTrigger("Idle");
        Debug.Log("Handshake ended");
    }
}
```

### Gaze and Attention Modeling

Implement realistic gaze behavior:

```csharp
using UnityEngine;

public class GazeController : MonoBehaviour
{
    public Transform head;
    public Transform eyes;
    public Transform gazeTarget; // Robot or object of interest

    public float headRotationSpeed = 2f;
    public float eyeRotationSpeed = 5f;
    public float maxHeadAngle = 60f;

    void Update()
    {
        if (gazeTarget == null) return;

        // Calculate direction to target
        Vector3 directionToTarget = gazeTarget.position - head.position;
        Quaternion targetRotation = Quaternion.LookRotation(directionToTarget);

        // Rotate head (limited range)
        Quaternion headRotation = Quaternion.RotateTowards(
            head.rotation,
            targetRotation,
            headRotationSpeed * Time.deltaTime
        );

        float angle = Quaternion.Angle(head.parent.rotation, headRotation);
        if (angle < maxHeadAngle)
        {
            head.rotation = headRotation;
        }

        // Rotate eyes (faster, wider range)
        eyes.rotation = Quaternion.RotateTowards(
            eyes.rotation,
            targetRotation,
            eyeRotationSpeed * Time.deltaTime
        );
    }
}
```

## User Interface Development

### Robot Control Panel

Create a UI for robot control using Unity UI Toolkit:

```csharp
using UnityEngine;
using UnityEngine.UIElements;

public class RobotControlUI : MonoBehaviour
{
    private UIDocument uiDocument;
    private Slider leftArmSlider;
    private Slider rightArmSlider;
    private Button emergencyStopButton;
    private Label statusLabel;

    public ArticulationBody leftArmJoint;
    public ArticulationBody rightArmJoint;

    void OnEnable()
    {
        uiDocument = GetComponent<UIDocument>();
        var root = uiDocument.rootVisualElement;

        // Get UI elements
        leftArmSlider = root.Q<Slider>("LeftArmSlider");
        rightArmSlider = root.Q<Slider>("RightArmSlider");
        emergencyStopButton = root.Q<Button>("EmergencyStop");
        statusLabel = root.Q<Label>("StatusLabel");

        // Register callbacks
        leftArmSlider.RegisterValueChangedCallback(OnLeftArmChanged);
        rightArmSlider.RegisterValueChangedCallback(OnRightArmChanged);
        emergencyStopButton.clicked += OnEmergencyStop;

        UpdateStatus("System ready");
    }

    void OnLeftArmChanged(ChangeEvent<float> evt)
    {
        var drive = leftArmJoint.xDrive;
        drive.target = evt.newValue;
        leftArmJoint.xDrive = drive;
    }

    void OnRightArmChanged(ChangeEvent<float> evt)
    {
        var drive = rightArmJoint.xDrive;
        drive.target = evt.newValue;
        rightArmJoint.xDrive = drive;
    }

    void OnEmergencyStop()
    {
        // Stop all joints
        foreach (var joint in GetComponentsInChildren<ArticulationBody>())
        {
            var drive = joint.xDrive;
            drive.target = joint.jointPosition[0];
            drive.targetVelocity = 0f;
            joint.xDrive = drive;
        }
        UpdateStatus("EMERGENCY STOP ACTIVATED");
    }

    void UpdateStatus(string message)
    {
        statusLabel.text = $"Status: {message}";
    }
}
```

## Camera Configuration for Visualization

### Multiple Camera Views

Set up different camera perspectives:

```csharp
using UnityEngine;

public class CameraManager : MonoBehaviour
{
    public Camera mainCamera;
    public Camera robotPOVCamera;
    public Camera overheadCamera;

    public KeyCode switchKey = KeyCode.C;
    private int currentCamera = 0;

    void Start()
    {
        SetActiveCamera(0);
    }

    void Update()
    {
        if (Input.GetKeyDown(switchKey))
        {
            currentCamera = (currentCamera + 1) % 3;
            SetActiveCamera(currentCamera);
        }
    }

    void SetActiveCamera(int index)
    {
        mainCamera.enabled = (index == 0);
        robotPOVCamera.enabled = (index == 1);
        overheadCamera.enabled = (index == 2);
    }
}
```

### Camera Following Robot

Smooth camera tracking:

```csharp
using UnityEngine;

public class FollowCamera : MonoBehaviour
{
    public Transform target; // Robot
    public Vector3 offset = new Vector3(0, 2, -5);
    public float smoothSpeed = 5f;
    public bool lookAtTarget = true;

    void LateUpdate()
    {
        if (target == null) return;

        // Calculate desired position
        Vector3 desiredPosition = target.position + target.TransformDirection(offset);

        // Smoothly move camera
        transform.position = Vector3.Lerp(
            transform.position,
            desiredPosition,
            smoothSpeed * Time.deltaTime
        );

        // Look at target
        if (lookAtTarget)
        {
            transform.LookAt(target);
        }
    }
}
```

## Performance Optimization

### Rendering Optimization

1. **Level of Detail (LOD)**:
   - Use LOD groups for distant objects
   - Reduce polygon count for background elements

2. **Occlusion Culling**:
   - Enable in Window → Rendering → Occlusion Culling
   - Bake occlusion data for static geometry

3. **Lighting**:
   - Bake static lighting where possible
   - Limit real-time lights (max 4-8 per scene)
   - Use light probes for dynamic objects

4. **Shadows**:
   - Use shadow cascades for directional lights
   - Reduce shadow distance for better performance

### Physics Optimization

1. **Collision Layers**:
   - Separate robot, environment, and UI layers
   - Configure layer collision matrix to avoid unnecessary checks

2. **Fixed Timestep**:
   - Match ROS 2 control frequency
   - Edit → Project Settings → Time → Fixed Timestep

3. **Solver Iterations**:
   - Edit → Project Settings → Physics
   - Default Solver Iterations: 6-10
   - Default Solver Velocity Iterations: 1-2

## Exercises

### Exercise 1: Environment Creation

Create a realistic kitchen environment with:
- Countertops, cabinets, appliances
- Proper lighting (overhead lights, window light)
- Objects for manipulation (cups, plates, utensils)
- Import a humanoid robot and position it in the scene

### Exercise 2: ROS Integration

Set up bidirectional communication:
- Publish robot joint states from Unity to ROS 2 at 50Hz
- Subscribe to joint commands from ROS 2
- Verify communication using `ros2 topic echo` and `ros2 topic pub`

### Exercise 3: HRI Scenario

Implement a "handover" interaction:
- Virtual human approaches robot
- Human extends hand with object
- Robot detects proximity and reaches for object
- Visualize successful handover with UI feedback

## Summary

Unity provides powerful tools for visualizing humanoid robots and creating HRI scenarios. Key takeaways:

- **ROS integration**: Unity Robotics Hub enables seamless ROS 2 communication
- **URDF import**: Directly import robot models with physics properties
- **Photorealistic rendering**: HDRP provides high-quality visualization
- **HRI tools**: Character animation and AI for realistic human interactions
- **UI development**: Create professional control interfaces
- **Performance**: Optimize rendering and physics for real-time simulation

Unity complements Gazebo by providing superior visualization and HRI capabilities, making it ideal for demonstrations, user studies, and synthetic data generation.

## References

1. Unity Robotics Hub. [https://github.com/Unity-Technologies/Unity-Robotics-Hub](https://github.com/Unity-Technologies/Unity-Robotics-Hub)
2. Unity HDRP Documentation. [https://docs.unity3d.com/Packages/com.unity.render-pipelines.high-definition@latest](https://docs.unity3d.com/Packages/com.unity.render-pipelines.high-definition@latest)
3. Juliani, A., et al. (2020). "Unity: A General Platform for Intelligent Agents". *arXiv:1809.02627*. [https://arxiv.org/abs/1809.02627](https://arxiv.org/abs/1809.02627)
4. Hoffman, G., & Breazeal, C. (2007). "Effects of anticipatory action on human-robot teamwork efficiency, fluency, and perception of team". *ACM/IEEE International Conference on Human-Robot Interaction*. DOI: 10.1145/1228716.1228718
5. Admoni, H., & Scassellati, B. (2017). "Social eye gaze in human-robot interaction: a review". *Journal of Human-Robot Interaction*, 6(1), 25-63. DOI: 10.5898/JHRI.6.1.Admoni
6. Unity ArticulationBody Documentation. [https://docs.unity3d.com/Manual/class-ArticulationBody.html](https://docs.unity3d.com/Manual/class-ArticulationBody.html)
7. Toris, R., et al. (2015). "Robot Web Tools: Efficient messaging for cloud robotics". *IEEE/RSJ International Conference on Intelligent Robots and Systems*. DOI: 10.1109/IROS.2015.7353629
