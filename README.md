# Robot Telemetry Dashboard

## Overview

This project connects a ROS robot simulation to a web dashboard.

The system consists of three main services:

* **ROS Plugin** – Connects to ROS and sends robot telemetry data to the backend.
* **Cloud Backend** – Receives telemetry data and forwards robot commands.
* **Frontend Dashboard** – Displays robot information and allows robot control using the keyboard.

The goal is to monitor the robot's position and battery level in real time and control the robot remotely.

---

# Architecture

```text
ROS Simulation
      |
      | ROS Topics
      v
+---------------+
|  ROS Plugin   |
+---------------+
      |
      | WebSocket
      v
+---------------+
| Cloud Backend |
+---------------+
      |
      | WebSocket
      v
+---------------+
|   Frontend    |
+---------------+
```

### Data Flow

1. ROS publishes robot telemetry (position and battery).
2. ROS Plugin subscribes to ROS topics.
3. ROS Plugin sends telemetry to the Cloud Backend using WebSocket.
4. Cloud Backend stores the latest robot state.
5. Frontend receives updates from the backend.
6. User presses **W**, **A**, **S**, or **D**.
7. Frontend sends a movement command to the backend.
8. Backend forwards the command to the ROS Plugin.
9. ROS Plugin publishes the command back to ROS.

---

# Technology Stack

## Frontend

* React
* Vite
* JavaScript
* WebSocket

## Cloud Backend

* Node.js
* Express.js
* ws (WebSocket Library)

## ROS Plugin

* Node.js
* ROS Integration Library
* ws (WebSocket Client)

## Infrastructure

* Docker
* Docker Compose

---

# Project Structure

```text
project-root/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── Dockerfile
│
├── cloud-backend/
│   ├── src/
│   └── Dockerfile
│
├── ros-plugin/
│   ├── src/
│   └── Dockerfile
│
├── docker-compose.yml
│
└── README.md
```

### Folder Explanation

| Folder             | Description                                                |
| ------------------ | ---------------------------------------------------------- |
| frontend           | React application for monitoring and controlling the robot |
| cloud-backend      | Receives telemetry and routes commands                     |
| ros-plugin         | Connects ROS with the backend                              |
| docker-compose.yml | Starts all services together                               |
| README.md          | Project documentation                                      |

---

# Prerequisites

Before running the project, make sure you have:

* Docker Desktop installed
* Docker Compose installed
* ROS installed
* ROS simulation running

---

# Environment Variables

## Frontend

```env
VITE_WS_URL=ws://localhost:3000
```

## ROS Plugin

```env
BACKEND_WS_URL=ws://cloud-backend:3000
ROBOT_ID=robot-1
```

---

# Quick Start

### 1. Start ROS

```bash
roscore
```

### 2. Start the ROS Simulation

Example:

```bash
rosrun <simulation_package> <simulation_node>
```

### 3. Start All Services

From the project root:

```bash
docker compose up --build
```

### 4. Open the Dashboard

```text
http://localhost:5173
```

### 5. Verify

* Position is displayed.
* Battery level is displayed.
* Data updates in real time.
* W, A, S, D keys move the robot.

---

# Run ROS Simulation

Start ROS master:

```bash
roscore
```

Run the provided simulation:

```bash
rosrun <simulation_package> <simulation_node>
```

Verify ROS topics:

```bash
rostopic list
```

Expected topics:

```text
/robot/position
/robot/battery
/cmd_vel
```

---

# Run Docker Compose

From the project root:

```bash
docker compose up --build
```

Run in background:

```bash
docker compose up -d --build
```

Verify containers:

```bash
docker ps
```

Expected containers:

```text
frontend
cloud-backend
ros-plugin
```

---

# Verification Steps

## 1. Verify ROS Plugin Connection

Check ROS Plugin logs:

```bash
docker logs ros-plugin
```

Expected output:

```text
ROS Plugin started
Connected to backend server
```

This confirms the ROS Plugin is connected to the backend and ready to process ROS messages.

---

## 2. Verify Telemetry Reaches the Backend

Check backend logs:

```bash
docker logs cloud-backend
```

Expected output:

```text
Telemetry received from robot-1
```

You can also verify using the API:

```bash
curl http://localhost:3000/api/robot/state
```

Example response:

```json
{
  "position": {
    "x": 1.2,
    "y": 0.5
  },
  "battery": 95
}
```

If values change while the robot moves, telemetry is reaching the backend successfully.

---

## 3. Verify Frontend Dashboard

Open:

```text
http://localhost:5173
```

Verify that:

* Position X is displayed
* Position Y is displayed
* Battery percentage is displayed
* Values update automatically

Example:

```text
Position X: 1.20
Position Y: 0.50
Battery: 95%
```

---

## 4. Verify Robot Movement

Open the dashboard and use the keyboard:

| Key | Action        |
| --- | ------------- |
| W   | Move Forward  |
| A   | Turn Left     |
| S   | Move Backward |
| D   | Turn Right    |

Expected flow:

```text
Frontend
   ↓
Backend
   ↓
ROS Plugin
   ↓
ROS Simulation
```

The robot should move accordingly in the simulation.

You can also verify ROS commands:

```bash
rostopic echo /cmd_vel
```

Press **W** and observe velocity updates.

---

# Communication Protocol

The ROS Plugin and Cloud Backend communicate using WebSocket messages.

## Registration Message

Sent when the ROS Plugin connects:

```json
{
  "type": "register",
  "role": "ros-plugin",
  "robotId": "robot-1"
}
```

## Telemetry Message

Sent from ROS Plugin to Backend:

```json
{
  "type": "telemetry",
  "robotId": "robot-1",
  "position": {
    "x": 1.2,
    "y": 0.5
  },
  "battery": 95
}
```

## Command Message

Sent from Frontend to Backend and forwarded to ROS Plugin:

```json
{
  "type": "command",
  "command": "forward"
}
```

Supported commands:

* forward
* backward
* left
* right
* stop

---

# Known Limitations

* Supports a single robot (`robot-1`).
* Telemetry is stored in memory only.
* Data is lost when the backend restarts.
* No authentication or authorization implemented.
* Limited movement commands.
* ROS must be running before the ROS Plugin starts.

---

# Troubleshooting

## ROS Plugin Cannot Connect

Check backend logs:

```bash
docker logs cloud-backend
```

Verify the backend container is running:

```bash
docker ps
```

---

## DNS Error

Error:

```text
getaddrinfo EAI_AGAIN cloud-backend
```

Solution:

```bash
docker compose down
docker compose up --build
```

---

## Frontend Cannot Connect

Verify frontend environment variables:

```env
VITE_WS_URL=ws://localhost:3000
```

Rebuild containers:

```bash
docker compose up --build
```

---

# Screenshots

(Optional)

Add screenshots here for easier review:

* Dashboard showing position and battery
* Docker containers running
* Backend logs receiving telemetry
* Robot simulation moving after pressing W, A, S, D
