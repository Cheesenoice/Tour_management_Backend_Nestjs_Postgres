# 🧪 GIAI ĐOẠN 1: Hướng dẫn Test Kết nối Database

## ✅ Những gì đã hoàn thành:

1. ✅ Cài đặt TypeORM, PostgreSQL driver, Config module
2. ✅ Tạo file `.env` với cấu hình database
3. ✅ Tạo database config module
4. ✅ Tạo entity User đầu tiên
5. ✅ Cấu hình AppModule với TypeORM
6. ✅ Tạo script test database connection
7. ✅ Cấu hình validation pipe và CORS

## 📋 Yêu cầu trước khi test:

### 1. Chuẩn bị Database PostgreSQL

Bạn cần có PostgreSQL đã cài đặt và chạy. Kiểm tra:

```bash
# Kiểm tra PostgreSQL đang chạy
sudo systemctl status postgresql

# Nếu chưa chạy, start PostgreSQL
sudo systemctl start postgresql
```

### 2. Tạo Database

```bash
# Đăng nhập vào PostgreSQL
sudo -u postgres psql

# Trong psql console, chạy các lệnh sau:
CREATE DATABASE tourism_management;

# Tạo user nếu cần (hoặc dùng user postgres mặc định)
# CREATE USER your_user WITH PASSWORD 'your_password';
# GRANT ALL PRIVILEGES ON DATABASE tourism_management TO your_user;

# Thoát psql
\q
```

### 3. Kiểm tra file .env

Mở file `.env` và đảm bảo thông tin đúng với database của bạn:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=admin          # đã thay bằng username của tôi
DB_PASS=123456          # đã thay bằng password của tôi
DB_NAME=tourism_management
```

## 🧪 CÁC BƯỚC TEST:

### TEST 1: Kiểm tra kết nối Database đơn giản

```bash
cd /home/trisdev/Desktop/QuanLiDatTour/backend
npm run test:db
```

**Kết quả mong đợi:**

```
🔍 Testing database connection...

✅ Database connection successful!
📊 Connection details:
   Host: localhost
   Port: 5432
   Database: tourism_management
   Username: admin

⏰ Server time: 2025-11-05T...

✅ Test completed successfully!
```

**Nếu gặp lỗi:**

- ❌ Connection refused → PostgreSQL chưa chạy
- ❌ Authentication failed → Sai username/password trong .env
- ❌ Database does not exist → Chưa tạo database "tourism_management"

### TEST 2: Chạy ứng dụng NestJS

```bash
npm run start:dev
```

**Kết quả mong đợi:**

```
[Nest] ... LOG [NestFactory] Starting Nest application...
[Nest] ... LOG [InstanceLoader] AppModule dependencies initialized
[Nest] ... LOG [InstanceLoader] TypeOrmModule dependencies initialized
[Nest] ... LOG [InstanceLoader] ConfigHostModule dependencies initialized
[Nest] ... LOG [InstanceLoader] ConfigModule dependencies initialized
[Nest] ... LOG [InstanceLoader] TypeOrmCoreModule dependencies initialized
[Nest] ... LOG [RoutesResolver] AppController {/}:
[Nest] ... LOG [RouterExplorer] Mapped {/, GET} route
[Nest] ... LOG [NestApplication] Nest application successfully started
🚀 Application is running on: http://localhost:3000
```

**Quan trọng:** Nếu bạn thấy dòng "Nest application successfully started" → TypeORM đã kết nối thành công!

### TEST 3: Test API endpoint cơ bản

Mở terminal mới (để ứng dụng vẫn chạy) và test:

```bash
curl http://localhost:3000
```

**Kết quả mong đợi:**

```
Hello World!
```

### TEST 4: Kiểm tra tables được tạo tự động

TypeORM sẽ tự động tạo bảng `users` khi khởi động (do synchronize: true).

```bash
# Đăng nhập vào PostgreSQL
sudo -u postgres psql -d tourism_management

# Liệt kê các tables
\dt

# Xem cấu trúc bảng users
\d users

# Thoát
\q
```

**Kết quả mong đợi:**
Bạn sẽ thấy bảng `users` với các cột:

- user_id
- username
- email
- password_hash
- full_name
- phone
- date_of_birth
- user_type
- is_verified
- created_at
- updated_at

## ✅ CÁCH BÁO KẾT QUẢ:

### Nếu TẤT CẢ test đều PASS:

Gửi tin nhắn:

```
✅ Giai đoạn 1 PASS
- Test 1: Database connection OK
- Test 2: NestJS khởi động OK
- Test 3: API endpoint OK
- Test 4: Bảng users đã được tạo
→ Sẵn sàng cho giai đoạn 2
```

### Nếu có LỖI:

Báo chi tiết lỗi:

```
❌ Giai đoạn 1 có lỗi
Test thất bại: Test 1
Lỗi: [copy toàn bộ error message]
```

## 🔧 TROUBLESHOOTING:

### Lỗi: "connect ECONNREFUSED"

```bash
# Kiểm tra PostgreSQL
sudo systemctl status postgresql
sudo systemctl start postgresql
```

### Lỗi: "password authentication failed"

1. Kiểm tra password trong file .env
2. Hoặc reset password PostgreSQL:

```bash
sudo -u postgres psql
ALTER USER postgres PASSWORD 'new_password';
\q
```

### Lỗi: "database does not exist"

```bash
sudo -u postgres psql
CREATE DATABASE tourism_management;
\q
```

## 📞 Sẵn sàng tiếp tục?

Sau khi test xong giai đoạn 1, báo kết quả và tôi sẽ bắt đầu **Giai đoạn 2: Xây dựng các Entity và Module CRUD cơ bản**.
