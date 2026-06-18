# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:
# VMeet

VMeet is a real-time video conferencing web application built for small meetings. It supports user authentication, dynamic meeting rooms, live video/audio calling, room-based chat, participant names, invite links, and a modern meeting-style interface.

The app is designed as a learning-focused project using free or beginner-friendly services.

# link: https://vmeet-virid.vercel.app/

## Features

- Email/password user authentication
- Create and join dynamic meeting rooms
- Share meeting links
- Real-time video and audio calling
- Mute/unmute microphone
- Turn camera on/off
- Remote users remain visible when camera is off
- Participant names displayed in the meeting
- Room-based live chat
- Chat side drawer with close button
- Backend-generated Agora RTC tokens
- Responsive meeting UI inspired by modern video apps

## Tech Stack

### Frontend

- React
- Vite
- JavaScript
- CSS
- Lucide React icons

### Backend

- Node.js
- Express.js
- CORS
- dotenv
- agora-access-token

### Services

- Agora RTC for video/audio calling
- Firebase Authentication for login/signup
- Firebase Firestore for room chat and participant data
- Render for backend hosting
- Vercel for frontend hosting

## Project Structure

```txt
vmeet/
  server/
    index.js
    package.json
    .env

  src/
    App.jsx
    App.css
    Auth.jsx
    Chat.jsx
    VideoRoom.jsx
    agoraConfig.js
    firebaseConfig.js
    userId.js
    index.css
    main.jsx

  package.json
  vite.config.js
  .gitignore
- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
