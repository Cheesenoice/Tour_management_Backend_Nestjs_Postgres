# 🧪 GIAI ĐOẠN 3: Hướng dẫn Test Authentication Module

## ✅ Những gì đã hoàn thành:

1. ✅ **JWT Authentication**:
   - JWT Strategy với Bearer token
   - Local Strategy cho login
   - JwtAuthGuard để bảo vệ routes
   - RolesGuard để kiểm tra quyền admin/user

2. ✅ **Auth Module hoàn chỉnh**:
   - Register endpoint với validation
   - Login endpoint (username hoặc email)
   - Profile endpoint (protected)
   - DTOs: LoginDto, RegisterDto
   - Decorators: @CurrentUser(), @Roles()

3. ✅ **Security Features**:
   - Password hashing (bcrypt cost 12)
   - JWT token generation
   - Token expiration (1 hour)
   - Protected routes với Guards

## 🧪 CÁC BƯỚC TEST:

### TEST 1: Khởi động lại ứng dụng

```bash
cd /home/trisdev/Desktop/QuanLiDatTour/backend
npm run start:dev
```

**Kết quả mong đợi:**

```
[Nest] ... LOG [RoutesResolver] AuthController {/auth}:
[Nest] ... LOG [RouterExplorer] Mapped {/auth/register, POST} route
[Nest] ... LOG [RouterExplorer] Mapped {/auth/login, POST} route
[Nest] ... LOG [RouterExplorer] Mapped {/auth/profile, GET} route
🚀 Application is running on: http://localhost:3000
📚 API Documentation available at: http://localhost:3000/api
```

### TEST 2: Kiểm tra Swagger Documentation

Mở trình duyệt: **http://localhost:3000/api**

**Kết quả mong đợi:**

- Thấy section **"auth"** với 3 endpoints
- Register, Login, Profile đều có documentation đầy đủ
- Profile endpoint có biểu tượng 🔒 (protected)

### TEST 3: Register user mới

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "nguyenvana",
    "email": "nguyenvana@example.com",
    "password": "matkhau123",
    "full_name": "Nguyễn Văn A",
    "phone": "0909888777"
  }'
```

**Kết quả mong đợi:**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1dWlkLWhlcmUiLCJ1c2VybmFtZSI6Im5ndXllbnZhbmEiLCJlbWFpbCI6Im5ndXllbnZhbmFAZXhhbXBsZS5jb20iLCJ1c2VyX3R5cGUiOiJ1c2VyIiwiaWF0IjoxNzMwODM5ODAwLCJleHAiOjE3MzA4NDM0MDB9.xyz...",
  "user": {
    "user_id": "uuid-here",
    "username": "nguyenvana",
    "email": "nguyenvana@example.com",
    "full_name": "Nguyễn Văn A",
    "user_type": "user",
    "is_verified": false
  }
}
```

**Quan trọng:** Copy `access_token` để dùng cho các test sau!

### TEST 4: Test validation - Password confirm không khớp

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser2",
    "email": "test2@example.com",
    "password": "password123",
    "confirm_password": "password456",
    "full_name": "Test User 2"
  }'
```

**Kết quả mong đợi:**

```json
{
  "statusCode": 400,
  "message": "Passwords do not match",
  "error": "Bad Request"
}
```

### TEST 5: Login với username

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "nguyenvana",
    "password": "matkhau123"
  }'
```

**Kết quả mong đợi:** Giống TEST 3 (có `access_token` và `user`)

### TEST 6: Login với email

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "nguyenvana@example.com",
    "password": "matkhau123"
  }'
```

**Kết quả mong đợi:** Login thành công (username field chấp nhận cả email)

### TEST 7: Login với sai password

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "nguyenvana",
    "password": "saimatkhau"
  }'
```

**Kết quả mong đợi:**

```json
{
  "statusCode": 401,
  "message": "Invalid username or password",
  "error": "Unauthorized"
}
```

### TEST 8: Get profile KHÔNG có token (should fail)

```bash
curl http://localhost:3000/auth/profile
```

**Kết quả mong đợi:**

```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

### TEST 9: Get profile CÓ token (should work)

```bash
# Thay YOUR_ACCESS_TOKEN bằng token từ TEST 3 hoặc TEST 5
curl http://localhost:3000/auth/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**Kết quả mong đợi:**

```json
{
  "user_id": "uuid",
  "username": "nguyenvana",
  "email": "nguyenvana@example.com",
  "full_name": "Nguyễn Văn A",
  "phone": "0909888777",
  "user_type": "user",
  "is_verified": false,
  "created_at": "...",
  "updated_at": "..."
}
```

### TEST 10: Test với Swagger UI

1. Mở http://localhost:3000/api
2. Thử endpoint **POST /auth/register** với:
   ```json
   {
     "username": "swaggertest",
     "email": "swagger@test.com",
     "password": "test123456",
     "full_name": "Swagger Test"
   }
   ```
3. Copy `access_token` từ response
4. Click nút **"Authorize"** ở góc phải trên
5. Nhập: `Bearer YOUR_ACCESS_TOKEN`
6. Click Authorize
7. Thử endpoint **GET /auth/profile** (bây giờ sẽ có token tự động)

## ✅ CÁCH BÁO KẾT QUẢ:

### Nếu TẤT CẢ test đều PASS:

```
✅ Giai đoạn 3 PASS
- Auth endpoints hoạt động tốt
- Register user thành công
- Login với username/email đều được
- Validation hoạt động (password confirm)
- JWT token được generate
- Protected routes hoạt động (profile cần token)
- Unauthorized requests bị reject
- Swagger UI authentication hoạt động
→ Sẵn sàng cho giai đoạn 4
```

### Nếu có LỖI:

```
❌ Giai đoạn 3 có lỗi
Test thất bại: [Test number]
Lỗi: [copy error message]
```

## 📊 CHECKLIST:

- [ ] Server khởi động không lỗi
- [ ] Auth routes được map (register, login, profile)
- [ ] POST /auth/register tạo user và trả về token
- [ ] Validation hoạt động (password confirm không khớp)
- [ ] POST /auth/login với username thành công
- [ ] POST /auth/login với email thành công
- [ ] Login với sai password bị reject
- [ ] GET /auth/profile không có token bị reject (401)
- [ ] GET /auth/profile có token thành công
- [ ] Swagger UI có section "auth" với đầy đủ endpoints
- [ ] Swagger UI authentication (Authorize button) hoạt động

## 🎯 ĐIỂM QUAN TRỌNG:

1. **JWT Token**: Có hiệu lực 1 giờ (3600 giây)
2. **Login field**: `username` chấp nhận cả username và email
3. **Protected routes**: Cần header `Authorization: Bearer <token>`
4. **Password**: Được hash với bcrypt cost factor 12
5. **Token payload**: Chứa user_id, username, email, user_type

## 🚀 Sau khi test xong:

Hãy báo kết quả theo format trên. Nếu pass hết, tôi sẽ tiếp tục với **Giai đoạn 4: Tours Module (CRUD + Search + Filter)**.
