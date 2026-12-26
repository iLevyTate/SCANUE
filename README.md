# SCANUE ([SCAN](https://github.com/iLevyTate/SCAN) Using Experts/ User Extensible)
[![DOI](https://zenodo.org/badge/827576533.svg)](https://doi.org/10.5281/zenodo.14052758)

![SCANUEGITHUBLOGO](https://github.com/user-attachments/assets/3e01f56c-9dab-4b0a-a666-ecc66fe8b75b)

> **This repository is archived.** It was archived in December 2026 and is read-only: no
> further updates are planned, and new issues and pull requests can't be opened.
> The code and docs stay available under the MIT License.
> Dependencies no longer get security updates here, so check them before you run the code.

**Author:** Ben Kennedy (iLevyTate), ORCID [0009-0009-1337-0709](https://orcid.org/0009-0009-1337-0709)

**Zenodo:** [10.5281/zenodo.14052758](https://doi.org/10.5281/zenodo.14052758). The deposited version is 1.0.0-alpha; the code here is newer.

**Related published chapters:**

- [Synthetic Cognitive Augmentation Network](https://doi.org/10.1007/978-3-032-08977-9_13)
  (Kennedy, Mohammad and Wyandt; Springer, SEET 2025). Springer has published a
  [correction](https://doi.org/10.1007/978-3-032-08977-9_49), so read the two together.
- [Beyond Intelligence](https://www.igi-global.com/chapter/beyond-intelligence/380428)
  (Kennedy, Mohammad and Wyandt; IGI Global, 2025; DOI 10.4018/979-8-3373-4252-8.ch007).
  IGI Global has issued a correction to this chapter, so use the publisher's current copy.

Welcome to the SCANUE repository! This project focuses on creating a Synthetic Cognitive Augmentation Network ([SCAN](https://github.com/iLevyTate/SCAN)) using Experts/ User Extensible and web-based technologies to replicate and enhance prefrontal cortex (PFC) functions for decision-making, problem-solving, and planning.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Running the Project](#running-the-project)
- [Usage](#usage)
- [Contributing](#contributing)
- [License](#license)
- [Acknowledgements](#acknowledgements)

## Overview

SCANUE aims to develop AI-based extensions of the prefrontal cortex (PFC). The project focuses on creating AI agents that simulate the functions of various PFC regions to assist in real-time cognitive tasks. The agents are built using Experts.js and other web technologies.

### Name Change Notification

We have rebranded from SCANJS to SCANUE due to SCANJS being a deprecated project created by another developer. If "SCANJS" appears in documentation, code, or other references, this was prior to the name change.

## Features

- **Cognitive Augmentation**: Simulate and enhance PFC functions for improved cognitive tasks.
- **Multi-Agent System**: Utilize multiple specialized AI agents for different cognitive tasks.
- **Web-Based**: Built using JavaScript and deployable as a web application.
- **Scalable and Extensible**: Easily extendable to include more cognitive functions and agents.

## Getting Started

### Prerequisites

Ensure you have the following installed on your system:

- Node.js 22, 24 or 26
- npm (Node Package Manager)

### Installation

Clone the repository and install the dependencies:

```bash
git clone https://github.com/iLevyTate/scanue.git
cd scanue
npm ci --ignore-scripts
```

### Running the Project

To run the project locally:

1. **Set up the API key.** Export `OPENAI_API_KEY` in your shell or create `.env.local` in the project root.
    ```env
    OPENAI_API_KEY=your_openai_api_key_here
    ```

    Exported values take precedence. For each missing setting, SCANUE checks
    `.env.local` first and then `.env` in the same project directory. Keep both
    files private and restart the server after changing them.

2. **Start the Server**:
    ```bash
    npm start
    ```

3. **Access the Application**: Open your browser and navigate to `http://localhost:3000`.

## Usage

### Example Usage

The GitHub Pages dashboard is a static preview. Start the local server for analysis.
Each submission sends the text to five specialist prompts through the OpenAI API.
The app combines their responses locally. These API calls can incur charges.
Use synthetic examples for demonstrations and keep personal data out of prompts.

Run `npm test` for the offline checks. The tests use simulated responses and require no API key.

### Project Structure

```plaintext
/scanue
  ├── .github
  │   └── workflows
  │       ├── ci.yml
  │       └── static.yml
  ├── public
  │   └── index.html
  ├── app.js
  ├── environment.js
  ├── main.js
  ├── pfc.js
  ├── qlearning.js
  ├── server.js
  ├── test/
  ├── .env.local (optional, ignored)
  ├── .gitignore
  ├── package.json
  └── README.md
```

## Contributing

We welcome contributions to enhance the capabilities of SCANUE. To contribute:

1. Fork the repository.
2. Create a new branch (`git checkout -b feature/YourFeature`).
3. Make your changes.
4. Commit your changes (`git commit -m 'Add new feature'`).
5. Push to the branch (`git push origin feature/YourFeature`).
6. Open a pull request.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgements

- **Experts.js**: For providing the framework to create AI agents.
- **OpenAI**: For the language processing capabilities.
- **Contributors**: Thanks to all contributors who have helped in building and improving SCANUE.
