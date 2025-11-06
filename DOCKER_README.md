# 🐳 Tourism Management System - Backend

Backend API cho hệ thống quản lý tour du lịch, xây dựng với NestJS, TypeORM, và PostgreSQL.

## 📋 Yêu cầu

- Node.js 24.x
- PostgreSQL 16.x
- Docker & Docker Compose (khuyến nghị)

## 🚀 Chạy với Docker (Khuyến nghị cho Frontend Team)

### Bước 1: Clone và chuẩn bị

```bash
cd backend
```

### Bước 2: Tạo file .env

Tạo file `.env` trong thư mục `backend/`:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USER=admin
DB_PASS=123456
DB_NAME=tourism_management

# Application Configuration
APP_PORT=3000
NODE_ENV=development

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRATION=3600
```

### Bước 3: Khởi động với Docker Compose

```bash
# Build và start tất cả services
docker-compose up -d

# Hoặc rebuild nếu có thay đổi code
docker-compose up -d --build
```

### Bước 4: Kiểm tra services

```bash
# Xem logs
docker-compose logs -f backend

# Kiểm tra status
docker-compose ps
```

Backend API sẽ chạy tại: **http://localhost:3000**

Swagger API Documentation: **http://localhost:3000/api**

### Dừng services

```bash
docker-compose down

# Xóa cả volumes (database data)
docker-compose down -v
```

## 🔧 Chạy Local (Development)

### Bước 1: Cài đặt dependencies

```bash
npm install
```

### Bước 2: Cấu hình database

Đảm bảo PostgreSQL đang chạy và tạo database:

```sql
CREATE DATABASE tourism_management;
```

### Bước 3: Chạy ứng dụng

```bash
# Development mode với hot-reload
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

## 📚 API Endpoints

### Authentication
- `POST /auth/register` - Đăng ký user mới
- `POST /auth/login` - Đăng nhập
- `GET /auth/profile` - Lấy thông tin user hiện tại (cần JWT)

### Users
- `POST /users` - Tạo user
- `GET /users` - Lấy danh sách users
- `GET /users/:id` - Lấy thông tin user
- `PATCH /users/:id` - Cập nhật user
- `DELETE /users/:id` - Xóa user

### Tours
- `POST /tours` - Tạo tour (Admin only)
- `GET /tours` - Lấy danh sách tours (có filters & pagination)
- `GET /tours/:id` - Lấy chi tiết tour
- `PATCH /tours/:id` - Cập nhật tour (Admin only)
- `DELETE /tours/:id` - Xóa tour (Admin only)
- `GET /tours/:id/availability` - Kiểm tra tình trạng chỗ

### Query Parameters cho GET /tours

```
?search=keyword              # Tìm theo tên/mô tả
?status=active              # Lọc theo trạng thái
?min_price=1000000          # Giá tối thiểu
?max_price=5000000          # Giá tối đa
?start_date_from=2025-12-01 # Ngày bắt đầu từ
?start_date_to=2025-12-31   # Ngày bắt đầu đến
?min_duration=2             # Thời lượng tối thiểu (ngày)
?max_duration=7             # Thời lượng tối đa (ngày)
?available_only=true        # Chỉ tours còn chỗ
?page=1                     # Số trang
?limit=10                   # Số kết quả mỗi trang
?sort_by=price              # Sắp xếp theo (price, start_date, created_at, duration)
?sort_order=ASC             # Thứ tự (ASC, DESC)
```

## 🔐 Authentication

API sử dụng JWT Bearer token. Để access các protected endpoints:

1. Đăng ký/đăng nhập để lấy `access_token`
2. Thêm header vào requests:
   ```
   Authorization: Bearer YOUR_ACCESS_TOKEN
   ```

### Admin Endpoints

Các endpoints sau chỉ admin mới access được:
- `POST /tours`
- `PATCH /tours/:id`
- `DELETE /tours/:id`

Để tạo admin user:
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "email": "admin@tourism.com",
    "password": "Admin123!",
    "full_name": "Administrator",
    "user_type": "admin"
  }'
```

## 🗄️ Database Schema

### Entities
- **Users** - Quản lý người dùng
- **Tours** - Thông tin tour
- **Destinations** - Điểm đến
- **Itineraries** - Lịch trình tour
- **Cancellation Policies** - Chính sách hủy
- **Bookings** - Đặt tour (Coming soon)
- **Payments** - Thanh toán (Coming soon)
- **Reviews** - Đánh giá (Coming soon)
- **Notifications** - Thông báo (Coming soon)
- **Wishlists** - Danh sách yêu thích (Coming soon)

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 📦 Docker Images

### Build Docker image

```bash
docker build -t tourism-backend:latest .
```

### Run container manually

```bash
docker run -d \
  --name tourism-backend \
  -p 3000:3000 \
  -e DB_HOST=host.docker.internal \
  -e DB_PORT=5432 \
  -e DB_USER=admin \
  -e DB_PASS=123456 \
  -e DB_NAME=tourism_management \
  tourism-backend:latest
```

## 🔍 Health Check

```bash
# Kiểm tra backend health
curl http://localhost:3000/

# Kiểm tra database connection
docker-compose exec backend npm run test:db
```

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_HOST` | PostgreSQL host | localhost |
| `DB_PORT` | PostgreSQL port | 5432 |
| `DB_USER` | Database user | admin |
| `DB_PASS` | Database password | 123456 |
| `DB_NAME` | Database name | tourism_management |
| `APP_PORT` | Application port | 3000 |
| `JWT_SECRET` | JWT secret key | (required) |
| `JWT_EXPIRATION` | Token expiration (seconds) | 3600 |
| `NODE_ENV` | Environment | development |

## 🛠️ Tech Stack

- **Framework**: NestJS 11
- **ORM**: TypeORM
- **Database**: PostgreSQL 16
- **Authentication**: JWT (Passport)
- **Validation**: class-validator
- **Documentation**: Swagger/OpenAPI
- **Container**: Docker

## 📞 Support

Nếu có vấn đề, liên hệ Backend Team hoặc tạo issue trong repository.

## 📄 License

Private - Tourism Management System
