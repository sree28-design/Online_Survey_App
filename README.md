# Online Survey Application

A comprehensive full-stack survey application built with the MERN stack and TypeScript. This application allows users to participate in surveys with 5 random questions, while administrators can manage questions and view responses through a dedicated admin panel.

## Features

### For Users

- 🔐 **User Authentication**: Secure registration and login system
- 📝 **Survey Participation**: Take surveys with 5 randomly selected questions
- 🎯 **Question Types**: Support for multiple choice, text input, and rating questions
- 📱 **Responsive Design**: Works seamlessly on desktop and mobile devices

### For Administrators

- 👨‍💼 **Admin Panel**: Comprehensive dashboard for managing the survey system
- ➕ **Question Management**: Add, edit, and delete survey questions
- 📊 **Response Viewing**: View all user responses with detailed information
- 🎲 **Random Selection**: Questions are randomly selected for each survey session

## Tech Stack

### Backend

- **Node.js** with Express.js framework
- **MongoDB** with Mongoose ODM
- **JWT** authentication with bcryptjs password hashing
- **CORS** enabled for cross-origin requests

### Frontend

- **React 18** with TypeScript
- **React Router** for navigation
- **Axios** for API communication
- **React Toastify** for notifications
- **Context API** for state management

## Installation & Setup

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (running locally or connection string to MongoDB Atlas)

### Backend Setup

1. Navigate to the server directory:

   ```bash
   cd server
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file with the following variables:

   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/survey-app
   JWT_SECRET=your-super-secret-jwt-key-here
   ```

4. Start the server:
   ```bash
   npm start
   ```

### Frontend Setup

1. Navigate to the client directory:

   ```bash
   cd client
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

The application will be available at:

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Usage

### User Flow

1. **Register/Login**: Create an account or sign in with existing credentials
2. **Take Survey**: Click "Start Survey" to begin a session with 5 random questions
3. **Answer Questions**: Navigate through questions using Previous/Next buttons
4. **Submit**: Complete all questions and submit your responses

### Admin Flow

1. **Admin Login**: Use admin credentials to access the admin panel
2. **Manage Questions**: Add new questions, edit existing ones, or delete questions
3. **View Responses**: Monitor user responses and analyze survey data

## API Endpoints

### Authentication

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Questions (Public)

- `GET /api/questions` - Get 5 random questions for survey

### Admin Routes (Protected)

- `GET /api/admin/questions` - Get all questions
- `POST /api/admin/questions` - Create new question
- `PUT /api/admin/questions/:id` - Update question
- `DELETE /api/admin/questions/:id` - Delete question
- `GET /api/admin/responses` - Get all user responses

### Responses

- `POST /api/responses` - Submit survey response

## Database Schema

### User Model

```javascript
{
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  role: String (default: 'user', enum: ['user', 'admin'])
}
```

### Question Model

```javascript
{
  text: String (required),
  type: String (required, enum: ['multiple-choice', 'text', 'rating']),
  options: [String] (for multiple-choice questions)
}
```

### Response Model

```javascript
{
  user: ObjectId (ref: 'User'),
  answers: [{
    questionId: ObjectId (ref: 'Question'),
    answer: Mixed (String or Number)
  }]
}
```

## Admin Account

For testing purposes, you can create an admin account by:

1. Registering a regular user account
2. Manually updating the user's role to 'admin' in the MongoDB database
3. Or use the demo admin credentials provided in the login form

## Security Features

- 🔒 **Password Hashing**: All passwords are hashed using bcryptjs
- 🎫 **JWT Authentication**: Secure token-based authentication
- 🛡️ **Protected Routes**: Role-based access control for admin features
- ✅ **Input Validation**: Server-side validation for all API endpoints

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

If you encounter any issues or have questions, please feel free to open an issue in the repository.

---

**Note**: This is a demonstration project showcasing full-stack development with the MERN stack and TypeScript. It includes modern web development practices and patterns.
