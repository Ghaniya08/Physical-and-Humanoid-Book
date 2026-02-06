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
