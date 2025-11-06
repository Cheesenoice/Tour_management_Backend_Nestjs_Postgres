# 🧪 GIAI ĐOẠN 2: Hướng dẫn Test Users Module & All Entities

## ✅ Những gì đã hoàn thành:

1. ✅ Tạo tất cả Entities theo database schema:
   - User (đã có)
   - Destination
   - Tour, Itinerary, CancellationPolicy
   - Booking
   - Payment
   - Review
   - Notification
   - Wishlist

2. ✅ Xây dựng hoàn chỉnh Users Module:
   - DTOs: CreateUserDto, UpdateUserDto
   - Service: UsersService với CRUD đầy đủ
   - Controller: UsersController với REST endpoints
   - Validation: class-validator cho tất cả input
   - Security: Password hashing với bcrypt (cost factor 12)

3. ✅ Business logic:
   - Kiểm tra username/email trùng lặp
   - Hash password tự động
   - Không trả về password trong response

## 🧪 CÁC BƯỚC TEST:

### TEST 1: Khởi động lại ứng dụng

```bash
cd /home/trisdev/Desktop/QuanLiDatTour/backend
npm run start:dev
```

**Kết quả mong đợi:**

- Không có compile errors
- TypeORM sẽ tự động tạo tất cả các bảng mới
- Server chạy tại http://localhost:3000

**Quan sát logs:** Bạn sẽ thấy các query CREATE TABLE cho tất cả entities

### TEST 2: Kiểm tra các bảng đã được tạo

```bash
sudo -u postgres psql -d tourism_management

# Trong psql, liệt kê tất cả các bảng:
\dt

# Xem cấu trúc của một số bảng:
\d users
\d tours
\d bookings
\d payments

# Thoát
\q
```

**Kết quả mong đợi:** Bạn sẽ thấy 11 bảng:

- users
- destinations
- tours
- tour_destinations (bảng join)
- itineraries
- cancellation_policies
- bookings
- payments
- reviews
- notifications
- wishlists

### TEST 3: Test Users API - Tạo user mới

```bash
# Tạo user thường
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123",
    "full_name": "Test User",
    "phone": "0909123456"
  }'
```

**Kết quả mong đợi:** JSON với thông tin user (không có password_hash):

```json
{
  "user_id": "uuid-here",
  "username": "testuser",
  "email": "test@example.com",
  "full_name": "Test User",
  "phone": "0909123456",
  "user_type": "user",
  "is_verified": false,
  "created_at": "...",
  "updated_at": "..."
}
```

### TEST 4: Test validation - Username ngắn

```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{
    "username": "ab",
    "email": "test2@example.com",
    "password": "password123",
    "full_name": "Test User 2"
  }'
```

**Kết quả mong đợi:** Error 400 với message về validation:

```json
{
  "statusCode": 400,
  "message": ["username must be longer than or equal to 3 characters"],
  "error": "Bad Request"
}
```

### TEST 5: Test duplicate username

```bash
# Thử tạo user với username đã tồn tại
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "different@example.com",
    "password": "password123",
    "full_name": "Another User"
  }'
```

**Kết quả mong đợi:** Error 409 Conflict:

```json
{
  "statusCode": 409,
  "message": "Username already exists"
}
```

### TEST 6: Get all users

```bash
curl http://localhost:3000/users
```

**Kết quả mong đợi:** Array of users (không có password_hash)

### TEST 7: Get user by ID

```bash
# Thay YOUR_USER_ID bằng user_id từ TEST 3
curl http://localhost:3000/users/YOUR_USER_ID
```

**Kết quả mong đợi:** JSON object của user đó

### TEST 8: Update user

```bash
# Thay YOUR_USER_ID
curl -X PATCH http://localhost:3000/users/YOUR_USER_ID \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "Updated Name",
    "phone": "0909999999"
  }'
```

**Kết quả mong đợi:** User với thông tin đã cập nhật

### TEST 9: Kiểm tra password đã được hash trong database

```bash
sudo -u postgres psql -d tourism_management

# Trong psql:
SELECT user_id, username, email, password_hash FROM users LIMIT 1;

# Thoát
\q
```

**Kết quả mong đợi:**

- password_hash sẽ là chuỗi hash dài (bắt đầu bằng $2b$12$)
- KHÔNG phải là "password123" (plain text)

### TEST 10: Delete user

```bash
# Thay YOUR_USER_ID
curl -X DELETE http://localhost:3000/users/YOUR_USER_ID
```

**Kết quả mong đợi:** Status 204 No Content (không có body)

## ✅ CÁCH BÁO KẾT QUẢ:

### Nếu TẤT CẢ test đều PASS:

```
✅ Giai đoạn 2 PASS
- Tất cả 11 bảng đã được tạo
- Users CRUD API hoạt động tốt
- Validation hoạt động đúng
- Password được hash an toàn
- Business logic (duplicate check) hoạt động
→ Sẵn sàng cho giai đoạn 3
```

### Nếu có LỖI:

```
❌ Giai đoạn 2 có lỗi
Test thất bại: [Test number]
Lỗi: [copy error message]
```

## 📊 CHECKLIST:

- [ ] Server khởi động không lỗi
- [ ] Tất cả 11 bảng được tạo trong database
- [ ] POST /users tạo user thành công
- [ ] Validation hoạt động (username ngắn bị reject)
- [ ] Duplicate check hoạt động (username/email trùng bị reject)
- [ ] GET /users trả về danh sách users
- [ ] GET /users/:id trả về user cụ thể
- [ ] PATCH /users/:id cập nhật user
- [ ] DELETE /users/:id xóa user
- [ ] Password được hash trong database (không lưu plain text)

## 🚀 Sau khi test xong:

Hãy báo kết quả theo format trên. Nếu pass hết, tôi sẽ tiếp tục với **Giai đoạn 3: Authentication Module (JWT Login/Register)**.
