# NGO Panel

A dedicated panel for NGOs to manage their profiles, donations, and other activities on the NGO Saathi platform.

## Features

- NGO Registration and Login
- Profile Management
- Donation Management
- Dashboard with Analytics

## Tech Stack

- React
- Material UI
- Tailwind CSS
- Axios for API calls
- React Router for navigation

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd ngo-panel
```

2. Install dependencies
```bash
# Client
cd client
npm install
```

3. Create a `.env` file in the client directory with the following content:
```
VITE_API_URL=http://localhost:7773
```

4. Start the development server
```bash
npm run dev
```

## Project Structure

```
ngo-panel/
├── client/                # Frontend React application
│   ├── public/            # Public assets
│   │   ├── assets/        # Static assets
│   │   ├── components/    # Reusable components
│   │   ├── context/       # React context providers
│   │   ├── pages/         # Page components
│   │   ├── utils/         # Utility functions
│   │   ├── App.jsx        # Main App component
│   │   └── main.jsx       # Entry point
│   ├── .env               # Environment variables
│   ├── package.json       # Dependencies and scripts
│   └── vite.config.js     # Vite configuration
└── README.md              # Project documentation
```

## API Integration

The NGO panel connects to the NGO Saathi backend API for all data operations. The API base URL is configured in the `.env` file.

## Deployment

To build the application for production:

```bash
cd client
npm run build
```

The build artifacts will be stored in the `dist/` directory.

## License

This project is licensed under the MIT License. 