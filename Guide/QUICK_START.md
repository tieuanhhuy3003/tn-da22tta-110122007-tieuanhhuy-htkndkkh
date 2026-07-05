# Quick Start

1) Create database and sample data

- Open MySQL client and run:

```
source d:/DoAnTotNghiep_AnhHuy_DA22TTA_110122007/database/schema.sql
```

2) Backend

```
cd backend
npm install
copy .env.example .env
# update MYSQL_PASSWORD if needed
npm run dev
```

3) Frontend

```
cd frontend
npm install
npm start
```

4) Recommendation Service

```
cd recommendation-system
copy .env.example .env
# update MYSQL_PASSWORD if needed
pip install -r requirements.txt
python app.py
```

5) Open app

- http://localhost:3000

Default admin:
- Email: admin@example.com
- Password: password123
