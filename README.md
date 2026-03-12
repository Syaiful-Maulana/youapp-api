# YouApp Test Project

This is a backend test project for **YouApp**, built using **NestJS**, **MongoDB**, **RabbitMQ**, **Socket.IO**, **MinIO**, and **Docker**.

The application provides:

- User authentication
- Profile management
- Real-time chat between users
- Event-driven message delivery using RabbitMQ
- Object storage using MinIO

---

# 📁 Clone the Project

Clone this repository and navigate into the project directory:

```bash
git clone https://github.com/Syaiful-Maulana/youapp-test.git
cd youapp-test
```

---

# ⚙️ Environment Configuration

Copy the `.env.example` file to create your own environment configuration.

```bash
cp .env.example .env
```

Modify the values inside `.env` if necessary.

---

# 🐳 Running with Docker

Start the entire project using Docker:

```bash
docker compose up -d --build
```

This will start:

- API Server
- MongoDB
- RabbitMQ
- MinIO
- Socket Server

---

# 🗂️ MinIO Setup

MinIO is used as an **object storage service**.

Access MinIO dashboard:

```
URL: http://localhost:9000
```

Credentials are defined in the `.env` file.

After logging in, create a bucket named:

```
youapp-bucket
```

---

# 🐰 RabbitMQ Setup

RabbitMQ is used as a **message broker** for event-driven communication between services, especially for chat message notifications.

### RabbitMQ Dashboard

```
http://localhost:15672
```

Default credentials:

```
username: guest
password: guest
```

RabbitMQ handles message publishing and consumption between the API and the chat notification system.

---

# 💬 Chat Message Flow (RabbitMQ + Socket.IO)

When a user sends a message, the system follows this event-driven flow:

```
API SendMessage
      ↓
Save message (MongoDB)
      ↓
Publish event (RabbitMQ)
      ↓
ChatConsumer
      ↓
Emit socket (Socket.IO)
      ↓
Client receives message in real-time
```

### Explanation

1. User sends a message through the **Send Message API**
2. The message is stored in **MongoDB**
3. An event (`message.sent`) is published to **RabbitMQ**
4. The **ChatConsumer** listens to the queue
5. When a message event is received, it emits a **Socket.IO event**
6. The client connected to the chat room receives the message in **real-time**

---

# 🧪 API Testing with Postman

You can test all API endpoints using the following Postman documentation:

```
https://documenter.getpostman.com/view/13146980/2sB34hGfjV
```

---

# 🔌 Socket.IO Testing

To test real-time messaging using Socket.IO:

### Step 1 — Send a Message

Call the **Send Message API** from Postman.

### Step 2 — Run Socket Test Client

```bash
cd test/e2e-test
node socket-test.js
```

If everything works correctly, you will see incoming messages in the console.

Example output:

```
✅ Connected to Socket.IO server
🚪 Joined room: <conversationId>
📩 New Message: {...}
```

---

# 🏗️ Technologies Used

- NestJS
- MongoDB
- RabbitMQ
- Socket.IO
- Docker
- MinIO

---

# 📌 Notes

This project demonstrates:

- REST API development
- Event-driven architecture
- Real-time messaging
- Microservice communication using RabbitMQ
- Containerized deployment with Docker
