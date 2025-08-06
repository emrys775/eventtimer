# Countdown Timer Application

A minimalist countdown timer application with a clean black background and large white timer display. When the timer reaches zero, the screen flashes red and white with "TIME'S UP" displayed in black text.

## Features

- Large, easy-to-read timer display
- Keyboard controls for easy operation
- Fullscreen mode for maximum visibility
- Visual alert when timer reaches zero

## Keyboard Controls

- **Up/Down Arrow Keys**: Adjust minutes (when timer is not running)
- **Space Bar**: Start/Pause timer
- **Delete Key**: Reset timer
- **Space Bar or Delete Key**: Dismiss "TIME'S UP" alert
- **F11**: Toggle fullscreen mode

## Installation

### Prerequisites

- [Node.js](https://nodejs.org/) (v14 or later)
- npm (comes with Node.js)

### Building from Source

1. Clone or download this repository
2. Open a command prompt in the project directory
3. Install dependencies:
   ```
   npm install
   ```
4. Start the application in development mode:
   ```
   npm start
   ```
5. Build the application for Windows:
   ```
   npm run build
   ```

### Installing the Built Application

After building, you'll find the installer in the `dist` folder. Run the `.exe` installer to install the application on your Windows PC.

## Usage

1. Launch the Countdown Timer application
2. Use the Up/Down arrow keys to set the desired minutes
3. Press Space to start the countdown
4. When the timer reaches zero, the "TIME'S UP" alert will appear
5. Press Space or Delete to dismiss the alert

## License

emrys Grant