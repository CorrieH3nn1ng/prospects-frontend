# Prospects Management Application

A comprehensive prospects management system built with Quasar Framework (Vue 3) and TypeScript, designed to work with a Laravel REST API backend.

## Features

- **Authentication System**: Secure login/logout with JWT token management
- **Dashboard**: Overview of key metrics and recent activities
- **Calls Management**: Track and manage all client interactions
- **Quotes Management**: Create, edit, and manage client quotations
- **Reporting**: Business intelligence reports with export capabilities
- **Settings**: CRUD management for clients, suppliers, and transporters
- **Progressive Web App (PWA)**: Works offline and can be installed
- **Android App**: Built with Capacitor for native mobile experience

## Technology Stack

- **Frontend**: Quasar Framework (Vue 3 + TypeScript)
- **State Management**: Pinia
- **HTTP Client**: Axios
- **Mobile**: Capacitor
- **PWA**: Workbox
- **Backend**: Laravel REST API (separate repository)

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Android Studio (for Android development)
- Laravel backend API running

## Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd prospects
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy environment file:
   ```bash
   cp .env.example .env
   ```

4. Configure your environment variables in `.env`:
   ```
   API_BASE_URL=http://localhost:8000/api
   ```

## Development

### Web Development
```bash
# Start the development server
npm run dev

# Build for production
npm run build
```

### PWA Development
```bash
# Build PWA
npm run build:pwa

# Serve PWA locally
quasar serve dist/pwa --port 8080 --https
```

### Android Development
```bash
# Build for Android
quasar build -m capacitor -T android

# Run on Android device/emulator
quasar dev -m capacitor -T android
```

## Project Structure

```
src/
├── boot/              # Boot files (app initialization)
├── components/        # Reusable Vue components
├── layouts/           # Page layouts
├── pages/             # Page components
├── router/            # Vue Router configuration
├── stores/            # Pinia stores
├── services/          # API service layer
└── css/               # Global styles

src-capacitor/         # Capacitor configuration
src-pwa/              # PWA configuration
public/               # Static assets
```

## API Integration

The application is designed to work with a Laravel REST API. The expected endpoints are:

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/user` - Get current user

### Calls
- `GET /api/calls` - List calls
- `POST /api/calls` - Create call
- `PUT /api/calls/{id}` - Update call
- `DELETE /api/calls/{id}` - Delete call

### Quotes
- `GET /api/quotes` - List quotes
- `POST /api/quotes` - Create quote
- `PUT /api/quotes/{id}` - Update quote
- `DELETE /api/quotes/{id}` - Delete quote

### Clients/Suppliers/Transporters
- `GET /api/{resource}` - List items
- `POST /api/{resource}` - Create item
- `PUT /api/{resource}/{id}` - Update item
- `DELETE /api/{resource}/{id}` - Delete item

### Reports
- `GET /api/reports/dashboard` - Dashboard statistics
- `GET /api/reports/{type}` - Various reports

## Build Commands

```bash
# Development
npm run dev

# Build for production (SPA)
npm run build

# Build PWA
quasar build -m pwa

# Build Android APK
quasar build -m capacitor -T android

# Lint code
npm run lint

# Format code
npm run format
```

## PWA Features

- Offline capability
- App-like experience
- Push notifications (when backend supports it)
- Installable on mobile and desktop

## Android Features

- Native mobile app experience
- Access to device capabilities
- Offline data synchronization
- Push notifications

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.