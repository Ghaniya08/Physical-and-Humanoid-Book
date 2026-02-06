import type {ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import styles from './index.module.css';

function HomepageHeader() {
  return (
    <header className={clsx('hero hero--primary', styles.heroBanner)}>
      <div className="container">
        <Heading as="h1" className="hero__title">
          Physical AI & Humanoid Robotics
        </Heading>
        <p className="hero__subtitle">
          A comprehensive textbook covering ROS 2, digital twin simulation, NVIDIA Isaac platform,
          and vision-language-action systems for building autonomous humanoid robots.
        </p>
        <div className={styles.buttons}>
          <Link
            className="button button--secondary button--lg"
            to="/intro"
            aria-label="Start reading the textbook">
            📚 Start Reading
          </Link>
          <Link
            className="button button--outline button--secondary button--lg"
            to="/chat"
            aria-label="Chat with AI assistant"
            style={{marginLeft: '1rem'}}>
            💬 Chat with AI
          </Link>
        </div>
      </div>
    </header>
  )
}

function StatsSection() {
  return (
    <section className={styles.statsSection}>
      <div className="container">
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statNumber}>4</div>
            <div className={styles.statLabel}>Modules</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statNumber}>16</div>
            <div className={styles.statLabel}>Chapters</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statNumber}>100+</div>
            <div className={styles.statLabel}>Code Examples</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statBadge}>🤖 Powered by AI</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statBadge}>🆓 Free Access</div>
          </div>
        </div>
      </div>
    </section>
  );
}

function TechnologyShowcase() {
  const technologies = [
    {
      title: 'ROS 2 Fundamentals',
      icon: '🤖',
      description: 'Master the Robot Operating System 2 for building robotic applications with nodes, topics, services, and URDF modeling.',
      link: '/module-1-ros2/'
    },
    {
      title: 'Digital Twin Simulation',
      icon: '🎮',
      description: 'Create realistic simulations using Gazebo for physics and Unity for rendering, with comprehensive sensor simulation.',
      link: '/module-2-digital-twin/'
    },
    {
      title: 'NVIDIA Isaac Platform',
      icon: '⚡',
      description: 'Leverage Isaac Sim for photorealistic simulation, Isaac ROS for hardware-accelerated perception, and Nav2 for navigation.',
      link: '/module-3-isaac/'
    },
    {
      title: 'Vision-Language-Action',
      icon: '🗣️',
      description: 'Build autonomous systems with Whisper voice recognition, LLM-based planning, and complete end-to-end integration.',
      link: '/module-4-vla/'
    }
  ];

  return (
    <section className={styles.showcaseSection}>
      <div className="container">
        <Heading as="h2" className={styles.showcaseTitle}>
          What You'll Learn
        </Heading>
        <div className={styles.showcaseGrid}>
          {technologies.map((tech, idx) => (
            <div key={idx} className={styles.techCard}>
              <div className={styles.techIcon}>{tech.icon}</div>
              <Heading as="h3" className={styles.techTitle}>
                {tech.title}
              </Heading>
              <p className={styles.techDescription}>{tech.description}</p>
              <Link to={tech.link} className={styles.techLink}>
                Learn more →
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className={styles.customFooter}>
      <div className="container">
        <div className={styles.footerGrid}>
          {/* Column 1: Social Links */}
          <div className={styles.footerColumn}>
            <Heading as="h4" className={styles.footerHeading}>
              Connect
            </Heading>
            <ul className={styles.footerLinks}>
              <li>
                <a
                  href="https://github.com/ghaniya08"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub profile">
                  GitHub
                </a>
              </li>
              <li>
                <a
                  href="https://linkedin.com/in/ghaniya08"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn profile">
                  LinkedIn
                </a>
              </li>
              <li>
                <a
                  href="https://twitter.com/ghaniya08"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Twitter profile">
                  Twitter/X
                </a>
              </li>
            </ul>
          </div>

          {/* Column 2: Resources */}
          <div className={styles.footerColumn}>
            <Heading as="h4" className={styles.footerHeading}>
              Resources
            </Heading>
            <p className={styles.footerDescription}>
              Official documentation and related projects for robotics development
            </p>
            <ul className={styles.footerLinks}>
              <li>
                <a
                  href="https://docs.ros.org/"
                  target="_blank"
                  rel="noopener noreferrer">
                  ROS 2 Documentation
                </a>
              </li>
              <li>
                <a
                  href="https://docs.nvidia.com/isaac/"
                  target="_blank"
                  rel="noopener noreferrer">
                  NVIDIA Isaac Docs
                </a>
              </li>
              <li>
                <a
                  href="https://gazebosim.org/"
                  target="_blank"
                  rel="noopener noreferrer">
                  Gazebo Simulator
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Project Info */}
          <div className={styles.footerColumn}>
            <Heading as="h4" className={styles.footerHeading}>
              Project Info
            </Heading>
            <ul className={styles.footerInfo}>
              <li>
                <strong>License:</strong> MIT
              </li>
              <li>
                <strong>Version:</strong> 1.0.0
              </li>
              <li>
                <strong>Last Updated:</strong> {new Date().toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </li>
            </ul>
          </div>
        </div>

        <div className={styles.footerBottom}>
          <p>
            © {new Date().getFullYear()} Physical AI & Humanoid Robotics Textbook.
            Built with <a href="https://docusaurus.io/" target="_blank" rel="noopener noreferrer">Docusaurus</a>.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default function Home(): ReactNode {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout
      title="Home"
      description="Comprehensive textbook on Physical AI and Humanoid Robotics covering ROS 2, simulation, NVIDIA Isaac, and vision-language-action systems">
      <HomepageHeader />
      <main>
        <StatsSection />
        <TechnologyShowcase />
      </main>
      <Footer />
    </Layout>
  );
}
