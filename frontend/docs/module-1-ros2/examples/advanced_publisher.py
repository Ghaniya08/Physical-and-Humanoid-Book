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
