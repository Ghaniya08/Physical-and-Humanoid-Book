# Quickstart Guide: Physical AI & Humanoid Robotics Textbook

**Feature**: 001-robotics-textbook
**Created**: 2026-02-03
**Purpose**: Step-by-step guide to set up and develop the textbook

## Prerequisites

Before starting, ensure you have:

- **Node.js**: v18.0.0 or higher ([download](https://nodejs.org/))
- **npm**: v9.0.0 or higher (comes with Node.js)
- **Git**: For version control ([download](https://git-scm.com/))
- **Code Editor**: VS Code recommended ([download](https://code.visualstudio.com/))
- **Operating System**: Windows, macOS, or Linux

**Verify Installation**:
```bash
node --version    # Should show v18.x.x or higher
npm --version     # Should show v9.x.x or higher
git --version     # Should show git version 2.x.x or higher
```

## Initial Setup

### Step 1: Initialize Docusaurus Project

```bash
# Navigate to repository root
cd E:\hack\own

# Initialize Docusaurus with classic template
npx create-docusaurus@latest docs classic --typescript

# This creates a 'docs' directory with Docusaurus structure
```

**Expected Output**:
```
Creating new Docusaurus project...
Installing dependencies...
Success! Created docs at E:\hack\own\docs
```

### Step 2: Install Dependencies

```bash
cd docs

# Install Docusaurus dependencies
npm install

# Install raw-loader for external code imports
npm install --save raw-loader

# Install development dependencies
npm install --save-dev @docusaurus/module-type-aliases
```

### Step 3: Configure Docusaurus

Edit `docusaurus.config.js`:

```javascript
// @ts-check
// Note: type annotations allow type checking and IDE autocompletion

const lightCodeTheme = require('prism-react-renderer/themes/github');
const darkCodeTheme = require('prism-react-renderer/themes/dracula');

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Physical AI & Humanoid Robotics',
  tagline: 'A Comprehensive Textbook on Robotics, Simulation, and AI Integration',
  favicon: 'img/favicon.ico',

  // GitHub Pages deployment config
  url: 'https://YOUR-USERNAME.github.io',
  baseUrl: '/YOUR-REPO-NAME/',
  organizationName: 'YOUR-USERNAME',
  projectName: 'YOUR-REPO-NAME',
  trailingSlash: false,

  onBrokenLinks: 'throw',
  onBrokenMarkdownLinks: 'warn',

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: require.resolve('./sidebars.js'),
          routeBasePath: '/',
        },
        blog: false,
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      navbar: {
        title: 'Physical AI & Humanoid Robotics',
        logo: {
          alt: 'Textbook Logo',
          src: 'img/logo.png',
        },
        hideOnScroll: true,
        items: [
          {
            type: 'docSidebar',
            sidebarId: 'tutorialSidebar',
            position: 'left',
            label: 'Modules',
          },
          {
            href: 'https://github.com/YOUR-USERNAME/YOUR-REPO-NAME',
            label: 'GitHub',
            position: 'right',
          },
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'Modules',
            items: [
              {
                label: 'Module 1: ROS 2',
                to: '/module-1-ros2',
              },
              {
                label: 'Module 2: Digital Twin',
                to: '/module-2-digital-twin',
              },
              {
                label: 'Module 3: Isaac',
                to: '/module-3-isaac',
              },
              {
                label: 'Module 4: VLA',
                to: '/module-4-vla',
              },
            ],
          },
          {
            title: 'Resources',
            items: [
              {
                label: 'Glossary',
                to: '/glossary',
              },
              {
                label: 'References',
                to: '/references',
              },
            ],
          },
        ],
        copyright: `Copyright © ${new Date().getFullYear()} Physical AI & Humanoid Robotics Textbook. Built with Docusaurus.`,
      },
      prism: {
        theme: lightCodeTheme,
        darkTheme: darkCodeTheme,
        additionalLanguages: ['python', 'bash', 'yaml', 'xml'],
      },
      colorMode: {
        defaultMode: 'light',
        disableSwitch: false,
        respectPrefersColorScheme: true,
      },
      docs: {
        sidebar: {
          hideable: true,
          autoCollapseCategories: true,
        },
      },
      tableOfContents: {
        minHeadingLevel: 2,
        maxHeadingLevel: 4,
      },
    }),
};

module.exports = config;
```

### Step 4: Configure Sidebars

Edit `sidebars.js`:

```javascript
// @ts-check

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  tutorialSidebar: [
    {
      type: 'autogenerated',
      dirName: '.',
    },
  ],
};

module.exports = sidebars;
```

### Step 5: Customize Theme

Edit `src/css/custom.css`:

```css
/**
 * Custom CSS for Physical AI & Humanoid Robotics Textbook
 */

:root {
  /* Primary color - adjust for your brand */
  --ifm-color-primary: #2e8555;
  --ifm-color-primary-dark: #29784c;
  --ifm-color-primary-darker: #277148;
  --ifm-color-primary-darkest: #205d3b;
  --ifm-color-primary-light: #33925d;
  --ifm-color-primary-lighter: #359962;
  --ifm-color-primary-lightest: #3cad6e;

  /* Typography for readability */
  --ifm-font-size-base: 17px;
  --ifm-line-height-base: 1.7;
  --ifm-heading-font-weight: 600;

  /* Spacing for clean layout */
  --ifm-spacing-horizontal: 1.5rem;
  --ifm-navbar-height: 4rem;

  /* Code blocks */
  --ifm-code-font-size: 95%;
}

[data-theme='dark'] {
  --ifm-color-primary: #25c2a0;
  --ifm-background-color: #1b1b1d;
  --ifm-background-surface-color: #242526;
}

/* Enhanced readability for educational content */
.markdown {
  max-width: 800px;
}

.markdown > h2 {
  margin-top: 3rem;
}

.markdown > h3 {
  margin-top: 2rem;
}

/* Clean code block styling */
.prism-code {
  font-size: 0.9rem;
  line-height: 1.5;
}

/* Improved table styling */
table {
  display: table;
  width: 100%;
}

/* Admonition customization for educational content */
.admonition {
  margin: 1.5rem 0;
}

/* Citation links */
.citation-link {
  text-decoration: none;
  color: var(--ifm-color-primary);
  font-weight: 500;
}

.citation-link:hover {
  text-decoration: underline;
}

/* Bibliography section */
.bibliography {
  margin-top: 3rem;
  padding-top: 2rem;
  border-top: 2px solid var(--ifm-color-emphasis-300);
}

.bibliography h2 {
  font-size: 1.5rem;
  margin-bottom: 1.5rem;
}

.bibliography ol {
  font-size: 0.9rem;
  line-height: 1.8;
  padding-left: 2rem;
}

.bibliography li {
  margin-bottom: 1rem;
}

.back-ref {
  text-decoration: none;
  color: var(--ifm-color-primary);
  margin-right: 0.5rem;
  font-weight: bold;
}

.back-ref:hover {
  text-decoration: underline;
}

/* Dark mode adjustments */
[data-theme='dark'] .bibliography {
  border-top-color: var(--ifm-color-emphasis-200);
}
```

### Step 6: Create Citation Components

Create `src/components/Citation.js`:

```javascript
import React from 'react';

export default function Citation({ id }) {
  return (
    <sup>
      <a href={`#ref-${id}`} id={`cite-${id}`} className="citation-link">
        [{id}]
      </a>
    </sup>
  );
}

export function Bibliography({ references }) {
  return (
    <div className="bibliography">
      <h2>References</h2>
      <ol>
        {references.map((ref) => (
          <li key={ref.id} id={`ref-${ref.id}`}>
            <a href={`#cite-${ref.id}`} className="back-ref">↑</a>{' '}
            {formatReference(ref)}
          </li>
        ))}
      </ol>
    </div>
  );
}

function formatReference(ref) {
  const authors = ref.authors.join(', ');
  const year = ref.year;
  const title = ref.title;

  switch (ref.type) {
    case 'paper':
      return (
        <>
          {authors} ({year}). <em>{title}</em>. {ref.publication}.
          {ref.doi && (
            <> DOI: <a href={`https://doi.org/${ref.doi}`} target="_blank" rel="noopener noreferrer">{ref.doi}</a></>
          )}
          {!ref.doi && ref.url && (
            <> <a href={ref.url} target="_blank" rel="noopener noreferrer">Link</a></>
          )}
        </>
      );

    case 'documentation':
      return (
        <>
          {authors} ({year}). <em>{title}</em>.
          {ref.url && <> <a href={ref.url} target="_blank" rel="noopener noreferrer">Link</a></>}
          {ref.accessed_date && <> (accessed {ref.accessed_date})</>}
        </>
      );

    case 'book':
      return (
        <>
          {authors} ({year}). <em>{title}</em>. {ref.publisher}.
          {ref.isbn && <> ISBN: {ref.isbn}</>}
        </>
      );

    case 'website':
      return (
        <>
          {authors} ({year}). <em>{title}</em>.
          {ref.url && <> <a href={ref.url} target="_blank" rel="noopener noreferrer">{ref.url}</a></>}
          {ref.accessed_date && <> (accessed {ref.accessed_date})</>}
        </>
      );

    default:
      return `${authors} (${year}). ${title}.`;
  }
}
```

### Step 7: Create Module Structure

```bash
# Navigate to docs directory
cd docs

# Create module directories
mkdir -p module-1-ros2/examples
mkdir -p module-2-digital-twin/examples
mkdir -p module-3-isaac/examples
mkdir -p module-4-vla/examples

# Create _category_.json for Module 1
cat > module-1-ros2/_category_.json << 'EOF'
{
  "position": 1,
  "label": "Module 1: ROS 2 Fundamentals",
  "collapsible": true,
  "collapsed": false,
  "link": {
    "type": "generated-index",
    "description": "Learn the foundational concepts of ROS 2 for building robotic applications."
  }
}
EOF

# Create similar files for other modules (adjust position and content)
```

### Step 8: Set Up GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches:
      - main

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: docs
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - uses: actions/setup-node@v4
        with:
          node-version: 18
          cache: npm
          cache-dependency-path: docs/package-lock.json

      - name: Install dependencies
        run: npm ci

      - name: Build website
        run: npm run build

      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: docs/build

  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

Create `.github/workflows/test-deploy.yml`:

```yaml
name: Test deployment

on:
  pull_request:
    branches:
      - main

jobs:
  test-deploy:
    name: Test deployment
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: docs
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - uses: actions/setup-node@v4
        with:
          node-version: 18
          cache: npm
          cache-dependency-path: docs/package-lock.json

      - name: Install dependencies
        run: npm ci

      - name: Test build website
        run: npm run build
```

### Step 9: Add .nojekyll File

```bash
# Create static directory if it doesn't exist
mkdir -p docs/static

# Create .nojekyll file to prevent Jekyll processing
touch docs/static/.nojekyll
```

## Local Development

### Start Development Server

```bash
cd docs
npm start
```

**Expected Output**:
```
[INFO] Starting the development server...
[SUCCESS] Docusaurus website is running at: http://localhost:3000/
```

Open your browser to `http://localhost:3000/` to see the site.

### Build for Production

```bash
cd docs
npm run build
```

**Expected Output**:
```
[INFO] Creating an optimized production build...
[SUCCESS] Generated static files in "build".
```

### Preview Production Build

```bash
cd docs
npm run serve
```

**Expected Output**:
```
[INFO] Serving "build" directory at: http://localhost:3000/
```

## Content Development Workflow

### Creating a New Chapter

1. **Create chapter file**:
```bash
cd docs/module-1-ros2
touch chapter-1-nodes-topics-services.md
```

2. **Add front matter**:
```markdown
---
sidebar_position: 1
sidebar_label: "Nodes & Topics"
title: "Chapter 1: ROS 2 Nodes, Topics, and Services"
description: "Learn the fundamental communication patterns in ROS 2"
---
```

3. **Write content** following the chapter template contract

4. **Add code examples**:
```bash
# Create example file
touch module-1-ros2/examples/simple_publisher.py

# Create test file
touch module-1-ros2/examples/simple_publisher.test.py
```

5. **Test locally**:
```bash
npm start
```

6. **Commit changes**:
```bash
git add .
git commit -m "Add Chapter 1: Nodes, Topics, and Services"
git push
```

### Adding Citations

1. **Import components** at top of MDX file:
```mdx
import Citation from '@site/src/components/Citation';
import { Bibliography } from '@site/src/components/Citation';
```

2. **Add inline citations**:
```mdx
ROS 2 uses DDS for communication<Citation id="1" />.
```

3. **Add bibliography** at end of chapter:
```mdx
## References

<Bibliography references={[
  {
    id: "1",
    type: "documentation",
    authors: ["Open Robotics"],
    year: 2024,
    title: "ROS 2 Documentation",
    url: "https://docs.ros.org/",
    accessed_date: "2026-02-03"
  }
]} />
```

## Deployment

### Configure GitHub Pages

1. Go to repository Settings > Pages
2. Source: Select "GitHub Actions"
3. Save

### Deploy to Production

```bash
# Commit and push to main branch
git add .
git commit -m "Deploy textbook"
git push origin main
```

GitHub Actions will automatically build and deploy to:
`https://YOUR-USERNAME.github.io/YOUR-REPO-NAME/`

### Verify Deployment

1. Check GitHub Actions tab for workflow status
2. Wait for deployment to complete (~5 minutes)
3. Visit your GitHub Pages URL
4. Verify site loads correctly

## Troubleshooting

### Build Fails

**Issue**: `npm run build` fails with errors

**Solutions**:
- Check for broken links: `npm run build -- --no-minify`
- Verify all imports are correct
- Check for syntax errors in MDX files
- Ensure all images exist in `static/img/`

### Citations Not Working

**Issue**: Citation links don't work

**Solutions**:
- Verify Citation component is imported
- Check citation IDs match between inline and bibliography
- Ensure Bibliography component is imported
- Clear browser cache

### Sidebar Not Showing

**Issue**: Modules don't appear in sidebar

**Solutions**:
- Verify `_category_.json` exists in each module directory
- Check JSON syntax is valid
- Ensure `position` values are unique
- Restart dev server: `npm start`

### GitHub Pages 404

**Issue**: Site shows 404 after deployment

**Solutions**:
- Verify `baseUrl` in `docusaurus.config.js` matches repo name
- Check GitHub Pages is enabled in repository settings
- Ensure `.nojekyll` file exists in `static/` directory
- Wait 5-10 minutes for DNS propagation

## Next Steps

1. **Create first sample chapter** following the chapter template
2. **Test citation system** with real references
3. **Set up all module directories** with `_category_.json` files
4. **Begin content development** for Module 1
5. **Apply for Algolia DocSearch** (optional, for search functionality)

## Additional Resources

- [Docusaurus Documentation](https://docusaurus.io/docs)
- [MDX Documentation](https://mdxjs.com/)
- [GitHub Pages Documentation](https://docs.github.com/en/pages)
- [Project Contracts](./contracts/) - Module, chapter, and citation standards

---

**Guide Version**: 1.0
**Last Updated**: 2026-02-03
**Status**: Complete
