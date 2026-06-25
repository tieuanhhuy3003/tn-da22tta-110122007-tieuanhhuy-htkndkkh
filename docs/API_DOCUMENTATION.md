# API Documentation

Base URL: http://localhost:5000/api

## Auth

- POST /auth/register

Body:
```
{
  "full_name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

- POST /auth/login

Body:
```
{
  "email": "john@example.com",
  "password": "password123"
}
```

## Courses

- GET /courses
- GET /courses/:id
- POST /courses (admin)
- PUT /courses/:id (admin)
- DELETE /courses/:id (admin)

## Enrollments

- GET /enrollments (user)
- POST /enrollments (user)
- GET /enrollments/all (admin)

## Ratings

- POST /ratings (user)

## Admin

- GET /admin/dashboard
- GET /admin/users
- PUT /admin/users/:id/lock
- PUT /admin/users/:id/unlock
- POST /admin/courses
- PUT /admin/courses/:id
- DELETE /admin/courses/:id
- GET /admin/enrollments

## Recommendations

Backend proxy:
- GET /recommendations/:userId

Python service direct:
- GET http://localhost:8000/recommend/:user_id

Response:
```
{
  "user_id": 1,
  "recommendations": [
    { "course_id": 1, "title": "Python Basics", "score": 4.8 }
  ],
  "total": 1
}
```
