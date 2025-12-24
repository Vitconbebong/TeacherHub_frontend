# Teacher Frontend Management System

A comprehensive web application for managing students, classes, and schedules, designed for teachers and students. This project is built with React and Vite, focusing on performance and a modern user experience.

## Features

- **Role-Based Access Control**: Tailored dashboards and features for Teachers and Students.
- **Dashboard**: Overview of key metrics and activities.
- **Student Management**: 
  - View list of students.
  - Detailed student profiles including scores and personal information.
- **Class Management**: Organize and view class details.
- **Schedule**: Visual schedule management for classes.
- **Communication**:
  - Real-time chat functionality using SignalR.
  - Announcements board for important updates.
- **Performance Tracking**:
  - Teachers can manage scores.
  - Students can view their own scores ("My Scores").
- **Profile Management**: User profile settings and updates.
- **Data Export**: Support for Excel (XLSX) operations.

## Technologies Used

- **Frontend Framework**: [React](https://react.dev/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Routing**: [React Router](https://reactrouter.com/)
- **State & Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Charts & Visualization**: [Recharts](https://recharts.org/)
- **Real-time Communication**: [Microsoft SignalR](https://dotnet.microsoft.com/apps/aspnet/signalr)
- **Utilities**: `xlsx` for spreadsheet handling, `react-icons`, `emoji-picker-react`.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (Latest LTS version recommended)
- [npm](https://www.npmjs.com/) (usually comes with Node.js)

### Installation

1.  Navigate to the project directory:
    ```bash
    cd Teacher_frontend
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

### Running the Application

To start the development server:

```bash
npm run dev
```

The application will typically be available at `http://localhost:5173`.

### Building for Production

To create a production build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Project Structure

The main application source code is located in `Teacher_frontend/src`:

- **`components/`**: Reusable UI components.
- **`pages/`**: Application views corresponding to routes (e.g., Dashboard, Students, Chat).
- **`services/`**: API service integration.
- **`utils/`**: Utility functions.
- **`assets/`**: Static assets like images.
- **`App.jsx`**: Main application component with routing logic.
- **`main.jsx`**: Application entry point.

## License

This project is private and proprietary.
