# Setup Guide

## Database

- Create the database and tables:

```
source d:/DoAnTotNghiep_AnhHuy_DA22TTA_110122007/database/schema.sql
```

## Backend

1) Install dependencies

```
cd backend
npm install
```

2) Configure environment

```
copy .env.example .env
```

Edit backend/.env:
- MYSQL_HOST
- MYSQL_USER
- MYSQL_PASSWORD
- MYSQL_DATABASE
- JWT_SECRET

3) Run server

```
npm run dev
```

## Frontend

1) Install dependencies

```
cd frontend
npm install
```

2) Run app

```
npm start
```

## Recommendation Service

1) Create environment

```
cd recommendation-system
copy .env.example .env
```

2) Install dependencies

```
pip install -r requirements.txt
```

3) Run service

```
python app.py
```

## API Testing

Use tools like Postman or curl with the endpoints described in Guide/API_DOCUMENTATION.md.
