# 🧪 GIAI ĐOẠN 5: Hướng dẫn Test Bookings Module

## ✅ Những gì đã hoàn thành:

1. ✅ **Bookings Module hoàn chỉnh**:
   - DTOs: CreateBookingDto, UpdateBookingDto
   - Service với business logic đầy đủ
   - Controller với REST endpoints
   - Validation và authorization

2. ✅ **Tính năng Bookings**:
   - Tạo booking mới với capacity check
   - Get bookings (user xem của mình, admin xem tất cả)
   - Update booking (quantity, contact info, status)
   - Cancel booking với return seats
   - Delete booking (Admin only)
   - Booking statistics (Admin only)

3. ✅ **Business Logic**:
   - ✅ Check tour availability trước khi book
   - ✅ Validate tour status (chỉ book active tours)
   - ✅ Validate tour date (không book tour đã bắt đầu)
   - ✅ Auto-calculate total_amount = price × quantity
   - ✅ Update tour available_seats khi book/cancel
   - ✅ Status transition validation
   - ✅ Quantity change validation
   - ✅ Authorization (user chỉ xem/sửa booking của mình)

4. ✅ **Docker Configuration**:
   - ✅ Dockerfile (multi-stage build)
   - ✅ docker-compose.yml (backend + PostgreSQL)
   - ✅ .dockerignore
   - ✅ Health checks
   - ✅ DOCKER_README.md

## 🧪 CÁC BƯỚC TEST:

### BƯỚC CHUẨN BỊ: Có admin và user token

Nếu chưa có, tạo admin và regular user:

```bash
# Tạo admin (nếu chưa có)
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "email": "admin@tourism.com",
    "password": "Admin123!",
    "full_name": "Administrator",
    "user_type": "admin"
  }'

# Lưu admin token
export ADMIN_TOKEN="paste_admin_token_here"

# Tạo regular user
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "user1",
    "email": "user1@example.com",
    "password": "User123!",
    "full_name": "User One"
  }'

# Lưu user token
export USER_TOKEN="paste_user_token_here"
```

### BƯỚC CHUẨN BỊ: Tạo tour để test booking

```bash
# Tạo tour (bằng admin)
curl -X POST http://localhost:3000/tours \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "tour_name": "Tour Test Booking Hạ Long",
    "description": "Tour để test booking",
    "price": 2500000,
    "duration": 2,
    "max_participants": 10,
    "start_date": "2025-12-15",
    "end_date": "2025-12-17",
    "status": "active"
  }'

# Lưu TOUR_ID từ response
export TOUR_ID="paste_tour_id_here"
```

### TEST 1: Khởi động lại ứng dụng

```bash
cd /home/trisdev/Desktop/QuanLiDatTour/backend
npm run start:dev
```

**Kết quả mong đợi:**

```
[Nest] ... LOG [RoutesResolver] BookingsController {/bookings}:
[Nest] ... LOG [RouterExplorer] Mapped {/bookings, POST} route
[Nest] ... LOG [RouterExplorer] Mapped {/bookings, GET} route
[Nest] ... LOG [RouterExplorer] Mapped {/bookings/statistics, GET} route
[Nest] ... LOG [RouterExplorer] Mapped {/bookings/:id, GET} route
[Nest] ... LOG [RouterExplorer] Mapped {/bookings/:id, PATCH} route
[Nest] ... LOG [RouterExplorer] Mapped {/bookings/:id/cancel, POST} route
[Nest] ... LOG [RouterExplorer] Mapped {/bookings/:id, DELETE} route
```

### TEST 2: Tạo booking mới (User)

```bash
curl -X POST http://localhost:3000/bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $USER_TOKEN" \
  -d '{
    "tour_id": "'$TOUR_ID'",
    "quantity": 2,
    "contact_name": "Nguyễn Văn A",
    "contact_email": "nguyenvana@example.com",
    "contact_phone": "0909888777",
    "special_requests": "Cần phòng riêng"
  }'
```

**Kết quả mong đợi:**

```json
{
  "booking_id": "uuid",
  "user_id": "uuid",
  "tour_id": "uuid",
  "quantity": 2,
  "total_amount": 5000000,
  "status": "pending_payment",
  "contact_name": "Nguyễn Văn A",
  "contact_email": "nguyenvana@example.com",
  "contact_phone": "0909888777",
  "special_requests": "Cần phòng riêng",
  "tour": {
    "tour_id": "uuid",
    "tour_name": "Tour Test Booking Hạ Long",
    "price": 2500000,
    "available_seats": 8
  },
  "created_at": "2025-11-06T..."
}
```

**Lưu `booking_id`!**

```bash
export BOOKING_ID="paste_booking_id_here"
```

### TEST 3: Kiểm tra available_seats đã giảm

```bash
curl http://localhost:3000/tours/$TOUR_ID
```

**Kết quả mong đợi:** `available_seats` giảm từ 10 → 8

### TEST 4: Test booking với quantity vượt quá available seats

```bash
curl -X POST http://localhost:3000/bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $USER_TOKEN" \
  -d '{
    "tour_id": "'$TOUR_ID'",
    "quantity": 20,
    "contact_name": "Test User",
    "contact_email": "test@example.com",
    "contact_phone": "0909000000"
  }'
```

**Kết quả mong đợi:** Error 400 "Not enough seats available. Only 8 seats remaining."

### TEST 5: Get all bookings (User xem của mình)

```bash
curl http://localhost:3000/bookings \
  -H "Authorization: Bearer $USER_TOKEN"
```

**Kết quả mong đợi:** Array chỉ chứa bookings của user này

### TEST 6: Get all bookings (Admin xem tất cả)

```bash
curl http://localhost:3000/bookings \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

**Kết quả mong đợi:** Array chứa tất cả bookings của mọi users

### TEST 7: Get booking by ID

```bash
curl http://localhost:3000/bookings/$BOOKING_ID \
  -H "Authorization: Bearer $USER_TOKEN"
```

**Kết quả mong đợi:** Chi tiết booking với tour info, user info, payment

### TEST 8: User khác không thể xem booking của user này

```bash
# Tạo user2 và lấy token
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "user2",
    "email": "user2@example.com",
    "password": "User123!",
    "full_name": "User Two"
  }'

# Lưu USER2_TOKEN
export USER2_TOKEN="paste_user2_token_here"

# Thử xem booking của user1
curl http://localhost:3000/bookings/$BOOKING_ID \
  -H "Authorization: Bearer $USER2_TOKEN"
```

**Kết quả mong đợi:** Error 403 "You can only access your own bookings"

### TEST 9: Update booking contact info

```bash
curl -X PATCH http://localhost:3000/bookings/$BOOKING_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $USER_TOKEN" \
  -d '{
    "contact_phone": "0909999999",
    "special_requests": "Ăn chay"
  }'
```

**Kết quả mong đợi:** Booking updated với contact info mới

### TEST 10: Update booking quantity (pending only)

```bash
curl -X PATCH http://localhost:3000/bookings/$BOOKING_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $USER_TOKEN" \
  -d '{
    "quantity": 3
  }'
```

**Kết quả mong đợi:**
- Quantity updated: 2 → 3
- Total amount updated: 5,000,000 → 7,500,000
- Tour available_seats: 8 → 7

### TEST 11: Update booking status (Admin confirms payment)

```bash
curl -X PATCH http://localhost:3000/bookings/$BOOKING_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "status": "confirmed"
  }'
```

**Kết quả mong đợi:** Status: pending_payment → confirmed

### TEST 12: Không thể thay đổi quantity sau khi confirmed

```bash
curl -X PATCH http://localhost:3000/bookings/$BOOKING_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $USER_TOKEN" \
  -d '{
    "quantity": 2
  }'
```

**Kết quả mong đợi:** Error 400 "Cannot change quantity after booking is confirmed"

### TEST 13: Cancel booking

```bash
curl -X POST http://localhost:3000/bookings/$BOOKING_ID/cancel \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $USER_TOKEN" \
  -d '{
    "cancellation_reason": "Thay đổi kế hoạch"
  }'
```

**Kết quả mong đợi:**
- Status → cancelled
- cancellation_reason saved
- Tour available_seats trả lại: 7 → 10

### TEST 14: Không thể chuyển status từ cancelled

```bash
curl -X PATCH http://localhost:3000/bookings/$BOOKING_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "status": "confirmed"
  }'
```

**Kết quả mong đợi:** Error 400 "Cannot transition from cancelled to confirmed"

### TEST 15: Get booking statistics (Admin only)

```bash
curl http://localhost:3000/bookings/statistics \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

**Kết quả mong đợi:**

```json
{
  "total_bookings": 5,
  "bookings_by_status": [
    { "status": "confirmed", "count": "2" },
    { "status": "pending_payment", "count": "2" },
    { "status": "cancelled", "count": "1" }
  ],
  "total_revenue": 15000000
}
```

### TEST 16: User không thể xem statistics

```bash
curl http://localhost:3000/bookings/statistics \
  -H "Authorization: Bearer $USER_TOKEN"
```

**Kết quả mong đợi:** Error 403 Forbidden

### TEST 17: Test booking tour đã bắt đầu

```bash
# Tạo tour với start_date trong quá khứ
curl -X POST http://localhost:3000/tours \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "tour_name": "Tour Past",
    "price": 1000000,
    "duration": 1,
    "max_participants": 10,
    "start_date": "2025-01-01",
    "end_date": "2025-01-01",
    "status": "active"
  }'

# Thử book tour này
curl -X POST http://localhost:3000/bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $USER_TOKEN" \
  -d '{
    "tour_id": "PAST_TOUR_ID",
    "quantity": 1,
    "contact_name": "Test",
    "contact_email": "test@example.com",
    "contact_phone": "0909000000"
  }'
```

**Kết quả mong đợi:** Error 400 "Cannot book tours that have already started"

### TEST 18: Test booking tour không active

```bash
# Tạo draft tour
curl -X POST http://localhost:3000/tours \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "tour_name": "Tour Draft",
    "price": 1000000,
    "duration": 2,
    "max_participants": 10,
    "start_date": "2025-12-20",
    "end_date": "2025-12-22",
    "status": "draft"
  }'

# Lưu DRAFT_TOUR_ID và thử book
curl -X POST http://localhost:3000/bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $USER_TOKEN" \
  -d '{
    "tour_id": "DRAFT_TOUR_ID",
    "quantity": 1,
    "contact_name": "Test",
    "contact_email": "test@example.com",
    "contact_phone": "0909000000"
  }'
```

**Kết quả mong đợi:** Error 400 "Tour is not available for booking. Current status: draft"

### TEST 19: Delete booking (Admin only)

```bash
# Tạo booking mới để xóa
curl -X POST http://localhost:3000/bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $USER_TOKEN" \
  -d '{
    "tour_id": "'$TOUR_ID'",
    "quantity": 1,
    "contact_name": "To Delete",
    "contact_email": "delete@example.com",
    "contact_phone": "0909000000"
  }'

# Lưu DELETE_BOOKING_ID
export DELETE_BOOKING_ID="paste_id_here"

# Admin delete
curl -X DELETE http://localhost:3000/bookings/$DELETE_BOOKING_ID \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

**Kết quả mong đợi:**
- Status 204 No Content
- Seats trả lại cho tour

### TEST 20: User không thể delete booking

```bash
curl -X DELETE http://localhost:3000/bookings/$BOOKING_ID \
  -H "Authorization: Bearer $USER_TOKEN"
```

**Kết quả mong đợi:** Error 403 "Only admins can delete bookings"

## 🐳 TEST DOCKER SETUP:

### TEST D1: Build Docker image

```bash
cd /home/trisdev/Desktop/QuanLiDatTour/backend

docker build -t tourism-backend:latest .
```

**Kết quả mong đợi:** Image built successfully

### TEST D2: Start services với Docker Compose

```bash
# Stop local server trước
# Ctrl+C trong terminal đang chạy npm run start:dev

# Start Docker
docker-compose up -d
```

**Kết quả mong đợi:**

```
Creating network "backend_tourism-network" ... done
Creating volume "backend_postgres_data" ... done
Creating tourism-postgres ... done
Creating tourism-backend  ... done
```

### TEST D3: Kiểm tra containers

```bash
docker-compose ps
```

**Kết quả mong đợi:**

```
Name                  Command               State           Ports
--------------------------------------------------------------------------------
tourism-backend   docker-entrypoint.sh node ...   Up      0.0.0.0:3000->3000/tcp
tourism-postgres  docker-entrypoint.sh postgres   Up      0.0.0.0:5432->5432/tcp
```

### TEST D4: Xem logs

```bash
docker-compose logs -f backend
```

**Kết quả mong đợi:** Backend started successfully, connected to database

### TEST D5: Test API qua Docker

```bash
# Health check
curl http://localhost:3000/

# Swagger
curl http://localhost:3000/api
```

### TEST D6: Stop và cleanup

```bash
# Stop services
docker-compose down

# Stop và xóa volumes
docker-compose down -v
```

## ✅ CÁCH BÁO KẾT QUẢ:

### Nếu TẤT CẢ test đều PASS:

```
✅ Giai đoạn 5 PASS
- Bookings CRUD hoạt động tốt
- Create booking với capacity check hoạt động
- Get bookings (user/admin) hoạt động
- Update booking (quantity, contact, status) hoạt động
- Cancel booking và return seats hoạt động
- Delete booking (admin only) hoạt động
- Authorization hoạt động (user chỉ xem của mình)
- Business logic validation hoạt động
- Status transition validation hoạt động
- Statistics (admin only) hoạt động
- Docker build và run thành công
- Docker Compose orchestration hoạt động
→ Backend HOÀN THÀNH, sẵn sàng gửi cho Frontend Team
```

### Nếu có LỖI:

```
❌ Giai đoạn 5 có lỗi
Test thất bại: [Test number]
Lỗi: [copy error message]
```

## 📊 CHECKLIST:

### Bookings API:
- [ ] POST /bookings tạo booking thành công
- [ ] Capacity check hoạt động (reject nếu không đủ chỗ)
- [ ] Tour status validation (chỉ book active tours)
- [ ] Tour date validation (không book tour đã bắt đầu)
- [ ] Total amount tự động calculate
- [ ] Available seats giảm khi booking
- [ ] GET /bookings (user chỉ xem của mình)
- [ ] GET /bookings (admin xem tất cả)
- [ ] GET /bookings/:id hoạt động
- [ ] User không xem booking của người khác (403)
- [ ] PATCH /bookings/:id update contact info
- [ ] PATCH /bookings/:id update quantity (pending only)
- [ ] PATCH /bookings/:id update status
- [ ] Không update quantity sau khi confirmed
- [ ] POST /bookings/:id/cancel hoạt động
- [ ] Cancel trả lại seats cho tour
- [ ] Status transition validation
- [ ] GET /bookings/statistics (admin only)
- [ ] User không xem statistics (403)
- [ ] DELETE /bookings/:id (admin only)
- [ ] User không delete (403)

### Docker:
- [ ] Docker build thành công
- [ ] docker-compose up tạo services
- [ ] Backend container khởi động
- [ ] PostgreSQL container khởi động
- [ ] Health checks pass
- [ ] API accessible qua http://localhost:3000
- [ ] Swagger available qua /api
- [ ] docker-compose down cleanup

## 🎯 ĐIỂM QUAN TRỌNG:

1. **Authorization**: User chỉ CRUD bookings của mình, admin CRUD tất cả
2. **Capacity Check**: Real-time kiểm tra available seats
3. **Status Transitions**: Chỉ cho phép transitions hợp lệ
4. **Seats Management**: Tự động update available_seats khi book/cancel
5. **Business Rules**: Không book tour đã bắt đầu, không book draft tours
6. **Docker Ready**: Backend đã sẵn sàng deploy với Docker

## 🚀 GỬI CHO FRONTEND TEAM:

Khi đã test xong, gửi cho frontend team:

1. **DOCKER_README.md** - Hướng dẫn chạy backend với Docker
2. **Swagger URL**: http://localhost:3000/api - API documentation đầy đủ
3. **.env.example** - Template environment variables
4. **API Endpoints summary** trong DOCKER_README.md

Frontend team chỉ cần:
```bash
cd backend
docker-compose up -d
```

→ Backend sẽ chạy tại http://localhost:3000 với database đầy đủ!

## 📞 Next Steps:

Sau khi hoàn thành test, các module tiếp theo có thể phát triển:
- **Giai đoạn 6**: Payments Module (payment gateway, webhooks, refunds)
- **Giai đoạn 7**: Reviews Module (rating, comments, verification)
- **Giai đoạn 8**: Notifications Module (email, SMS, push)
- **Giai đoạn 9**: Destinations Module (CRUD destinations)
- **Giai đoạn 10**: Advanced features (caching, logging, monitoring)
