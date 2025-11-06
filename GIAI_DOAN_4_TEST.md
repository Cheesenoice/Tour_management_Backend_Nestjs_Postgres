# 🧪 GIAI ĐOẠN 4: Hướng dẫn Test Tours Module

## ✅ Những gì đã hoàn thành:

1. ✅ **Tours Module hoàn chỉnh**:
   - DTOs: CreateTourDto, UpdateTourDto, FilterTourDto
   - Service với CRUD đầy đủ
   - Controller với REST endpoints
   - Validation đầy vào
   - Swagger documentation

2. ✅ **Tính năng Tours**:
   - Tạo tour mới (Admin only)
   - Lấy danh sách tours với filters và pagination
   - Search theo tên/mô tả
   - Filter theo: giá, ngày, thời lượng, trạng thái, điểm đến
   - Sắp xếp theo nhiều tiêu chí
   - Cập nhật tour (Admin only)
   - Xóa tour (Admin only)
   - Kiểm tra tính khả dụng

3. ✅ **Business Logic**:
   - Auto-set available_seats = max_participants khi tạo
   - Validate end_date phải sau start_date
   - Validate destinations exist
   - Prevent deletion if có bookings
   - Recalculate available_seats khi update max_participants

## 🧪 CÁC BƯỚC TEST:

### BƯỚC CHUẨN BỊ: Tạo admin user

Trước tiên, cần có admin user để test các endpoint create/update/delete.

```bash
cd /home/trisdev/Desktop/QuanLiDatTour/backend

# Tạo admin user
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "email": "admin@tourism.com",
    "password": "password",
    "full_name": "Administrator",
    "user_type": "admin"
  }'
```

**Quan trọng:** Copy `access_token` từ response, bạn sẽ cần nó cho tất cả các test admin!

Lưu token vào biến (Linux/macOS):

```bash
export ADMIN_TOKEN="paste_your_token_here"
```

### TEST 1: Khởi động lại ứng dụng

```bash
cd /home/trisdev/Desktop/QuanLiDatTour/backend
npm run start:dev
```

**Kết quả mong đợi:**

```
[Nest] ... LOG [RoutesResolver] ToursController {/tours}:
[Nest] ... LOG [RouterExplorer] Mapped {/tours, POST} route
[Nest] ... LOG [RouterExplorer] Mapped {/tours, GET} route
[Nest] ... LOG [RouterExplorer] Mapped {/tours/:id, GET} route
[Nest] ... LOG [RouterExplorer] Mapped {/tours/:id, PATCH} route
[Nest] ... LOG [RouterExplorer] Mapped {/tours/:id, DELETE} route
[Nest] ... LOG [RouterExplorer] Mapped {/tours/:id/availability, GET} route
🚀 Application is running on: http://localhost:3000
📚 API Documentation available at: http://localhost:3000/api
```

### TEST 2: Kiểm tra Swagger Documentation

Mở trình duyệt: **http://localhost:3000/api**

**Kết quả mong đợi:**

- Thấy section **"tours"** với 6 endpoints
- POST/PATCH/DELETE có biểu tượng 🔒 (admin only)

### TEST 3: Tạo destinations mẫu (cần cho tours)

```bash
# Tạo destination 1
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{
    "username": "system",
    "email": "system@tourism.com",
    "password": "System123!",
    "full_name": "System"
  }'
```

_Lưu ý: Destinations module chưa có, nên tạm thời skip phần này hoặc có thể tạo destinations trực tiếp trong DB_

### TEST 4: Tạo tour mới (Admin only)

```bash
curl -X POST http://localhost:3000/tours \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "tour_name": "Tour Hạ Long 2 ngày 1 đêm",
    "description": "Khám phá vịnh Hạ Long - Di sản thiên nhiên thế giới với du thuyền 5 sao",
    "price": 2500000,
    "duration": 2,
    "max_participants": 30,
    "start_date": "2025-12-01",
    "end_date": "2025-12-03",
    "status": "active",
    "image_url": "https://example.com/halong.jpg"
  }'
```

**Kết quả mong đợi:**

```json
{
  "tour_id": "uuid",
  "tour_name": "Tour Hạ Long 2 ngày 1 đêm",
  "description": "Khám phá vịnh Hạ Long...",
  "price": 2500000,
  "duration": 2,
  "max_participants": 30,
  "available_seats": 30,
  "start_date": "2025-12-01",
  "end_date": "2025-12-03",
  "status": "active",
  "image_url": "https://example.com/halong.jpg",
  "destinations": [],
  "itineraries": [],
  "cancellation_policy": null,
  "creator": {
    "user_id": "uuid",
    "username": "admin",
    "full_name": "Administrator"
  },
  "created_at": "2025-11-06T...",
  "updated_at": "2025-11-06T..."
}
```

**Lưu `tour_id` để dùng cho các test sau!**

### TEST 5: Tạo thêm tours mẫu

```bash
# Tour Sapa
curl -X POST http://localhost:3000/tours \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "tour_name": "Tour Sapa 3 ngày 2 đêm",
    "description": "Khám phá Sapa - ruộng bậc thang và văn hóa dân tộc",
    "price": 3500000,
    "duration": 3,
    "max_participants": 25,
    "start_date": "2025-12-05",
    "end_date": "2025-12-08",
    "status": "active"
  }'

# Tour Đà Lạt
curl -X POST http://localhost:3000/tours \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "tour_name": "Tour Đà Lạt 4 ngày 3 đêm",
    "description": "Thành phố ngàn hoa với khí hậu mát mẻ",
    "price": 4000000,
    "duration": 4,
    "max_participants": 20,
    "start_date": "2025-12-10",
    "end_date": "2025-12-14",
    "status": "active"
  }'

# Tour giá rẻ
curl -X POST http://localhost:3000/tours \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "tour_name": "Tour Vũng Tàu 1 ngày",
    "description": "Tour biển gần Sài Gòn",
    "price": 500000,
    "duration": 1,
    "max_participants": 50,
    "start_date": "2025-11-20",
    "end_date": "2025-11-20",
    "status": "active"
  }'

# Tour draft
curl -X POST http://localhost:3000/tours \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "tour_name": "Tour Phú Quốc 5 ngày (Draft)",
    "description": "Tour đảo ngọc Phú Quốc",
    "price": 6000000,
    "duration": 5,
    "max_participants": 15,
    "start_date": "2026-01-01",
    "end_date": "2026-01-06",
    "status": "draft"
  }'
```

### TEST 6: Get all tours (không filter)

```bash
curl http://localhost:3000/tours
```

**Kết quả mong đợi:**

```json
{
  "data": [
    { "tour_id": "...", "tour_name": "..." },
    ...
  ],
  "meta": {
    "total": 5,
    "page": 1,
    "limit": 10,
    "total_pages": 1
  }
}
```

### TEST 7: Search tours theo tên

```bash
# Search "Hạ Long"
curl "http://localhost:3000/tours?search=H%E1%BA%A1%20Long"

# Search "Sapa"
curl "http://localhost:3000/tours?search=Sapa"
```

### TEST 8: Filter theo giá

```bash
# Tours giá từ 2tr đến 4tr
curl "http://localhost:3000/tours?min_price=2000000&max_price=4000000"

# Tours giá dưới 1tr
curl "http://localhost:3000/tours?max_price=1000000"
```

### TEST 9: Filter theo thời lượng

```bash
# Tours từ 2-4 ngày
curl "http://localhost:3000/tours?min_duration=2&max_duration=4"

# Tours 1 ngày
curl "http://localhost:3000/tours?max_duration=1"
```

### TEST 10: Filter theo trạng thái

```bash
# Chỉ active tours
curl "http://localhost:3000/tours?status=active"

# Draft tours
curl "http://localhost:3000/tours?status=draft"
```

### TEST 11: Filter theo ngày bắt đầu

```bash
# Tours bắt đầu từ tháng 12
curl "http://localhost:3000/tours?start_date_from=2025-12-01"

# Tours bắt đầu trong tháng 12
curl "http://localhost:3000/tours?start_date_from=2025-12-01&start_date_to=2025-12-31"
```

### TEST 12: Filter chỉ tours còn chỗ

```bash
curl "http://localhost:3000/tours?available_only=true"
```

### TEST 13: Pagination

```bash
# Trang 1, limit 2
curl "http://localhost:3000/tours?page=1&limit=2"

# Trang 2, limit 2
curl "http://localhost:3000/tours?page=2&limit=2"
```

### TEST 14: Sắp xếp

```bash
# Sắp xếp theo giá tăng dần
curl "http://localhost:3000/tours?sort_by=price&sort_order=ASC"

# Sắp xếp theo giá giảm dần
curl "http://localhost:3000/tours?sort_by=price&sort_order=DESC"

# Sắp xếp theo ngày bắt đầu
curl "http://localhost:3000/tours?sort_by=start_date&sort_order=ASC"
```

### TEST 15: Kết hợp nhiều filters

```bash
# Active tours, giá 2-4tr, thời lượng 2-3 ngày, sắp xếp theo giá
curl "http://localhost:3000/tours?status=active&min_price=2000000&max_price=4000000&min_duration=2&max_duration=3&sort_by=price&sort_order=ASC"
```

### TEST 16: Get tour by ID

```bash
# Thay YOUR_TOUR_ID
curl http://localhost:3000/tours/YOUR_TOUR_ID
```

**Kết quả mong đợi:** Chi tiết đầy đủ của tour với destinations, itineraries, cancellation_policy, creator

### TEST 17: Update tour (Admin only)

```bash
# Thay YOUR_TOUR_ID
curl -X PATCH http://localhost:3000/tours/YOUR_TOUR_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "price": 2800000,
    "description": "Khám phá vịnh Hạ Long - Di sản thiên nhiên thế giới (CẬP NHẬT)"
  }'
```

### TEST 18: Update max_participants

```bash
# Tăng số người tham gia
curl -X PATCH http://localhost:3000/tours/YOUR_TOUR_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "max_participants": 40
  }'
```

**Kết quả mong đợi:** `available_seats` cũng tăng theo

### TEST 19: Check availability

```bash
# Kiểm tra còn chỗ cho 5 người
curl "http://localhost:3000/tours/YOUR_TOUR_ID/availability?quantity=5"
```

**Kết quả mong đợi:**

```json
{
  "tour_id": "uuid",
  "available": true,
  "requested_quantity": 5
}
```

### TEST 20: Test validation - end_date trước start_date

```bash
curl -X POST http://localhost:3000/tours \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "tour_name": "Invalid Tour",
    "price": 1000000,
    "duration": 2,
    "max_participants": 10,
    "start_date": "2025-12-10",
    "end_date": "2025-12-05"
  }'
```

**Kết quả mong đợi:** Error 400 "End date must be after start date"

### TEST 21: Test authorization - User thường tạo tour

```bash
# Tạo user thường và lấy token
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "normaluser",
    "email": "user@example.com",
    "password": "User123!",
    "full_name": "Normal User"
  }'

# Lưu token vào USER_TOKEN
# Thử tạo tour với user token
curl -X POST http://localhost:3000/tours \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $USER_TOKEN" \
  -d '{
    "tour_name": "Unauthorized Tour",
    "price": 1000000,
    "duration": 1,
    "max_participants": 10,
    "start_date": "2025-12-01",
    "end_date": "2025-12-02"
  }'
```

**Kết quả mong đợi:** Error 403 Forbidden

### TEST 22: Delete tour (Admin only)

```bash
# Thay YOUR_TOUR_ID
curl -X DELETE http://localhost:3000/tours/YOUR_TOUR_ID \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

**Kết quả mong đợi:** Status 204 No Content

### TEST 23: Test Swagger UI

1. Mở http://localhost:3000/api
2. Click **Authorize**, nhập: `Bearer YOUR_ADMIN_TOKEN`
3. Thử endpoint **POST /tours** tạo tour mới
4. Thử endpoint **GET /tours** với filters khác nhau
5. Thử endpoint **GET /tours/{id}**
6. Thử endpoint **PATCH /tours/{id}**
7. Thử endpoint **GET /tours/{id}/availability**

## ✅ CÁCH BÁO KẾT QUẢ:

### Nếu TẤT CẢ test đều PASS:

```
✅ Giai đoạn 4 PASS
- Tours CRUD hoạt động tốt
- Tạo tour (admin only) thành công
- Get all tours với pagination hoạt động
- Search theo tên/mô tả hoạt động
- Filter theo giá, ngày, thời lượng hoạt động
- Sắp xếp hoạt động
- Update tour (admin only) thành công
- Delete tour (admin only) thành công
- Authorization hoạt động (user thường không tạo được tour)
- Validation hoạt động (dates, prices)
- Check availability hoạt động
- Swagger UI hoạt động
→ Sẵn sàng cho giai đoạn 5
```

### Nếu có LỖI:

```
❌ Giai đoạn 4 có lỗi
Test thất bại: [Test number]
Lỗi: [copy error message]
```

## 📊 CHECKLIST:

- [ ] Server khởi động không lỗi
- [ ] Tours routes được map
- [ ] POST /tours (admin) tạo tour thành công
- [ ] GET /tours trả về danh sách với pagination
- [ ] Search tours hoạt động
- [ ] Filter theo giá hoạt động
- [ ] Filter theo ngày hoạt động
- [ ] Filter theo thời lượng hoạt động
- [ ] Filter theo trạng thái hoạt động
- [ ] Sắp xếp hoạt động
- [ ] Pagination hoạt động
- [ ] Kết hợp nhiều filters hoạt động
- [ ] GET /tours/:id trả về chi tiết tour
- [ ] PATCH /tours/:id (admin) cập nhật thành công
- [ ] DELETE /tours/:id (admin) xóa thành công
- [ ] GET /tours/:id/availability hoạt động
- [ ] Validation dates hoạt động
- [ ] Authorization (admin only) hoạt động
- [ ] User thường không tạo được tour (403)
- [ ] Swagger UI có section "tours"

## 🎯 ĐIỂM QUAN TRỌNG:

1. **Admin Only**: Create, Update, Delete chỉ admin mới làm được
2. **available_seats**: Tự động = max_participants khi tạo
3. **Dates**: end_date phải sau start_date
4. **Pagination**: Default page=1, limit=10, max limit=100
5. **Search**: ILIKE (case-insensitive) cho tên và mô tả
6. **Filters**: Có thể kết hợp nhiều filters cùng lúc

## 🚀 Sau khi test xong:

Hãy báo kết quả theo format trên. Nếu pass hết, tôi sẽ tiếp tục với **Giai đoạn 5: Bookings Module (với booking logic, capacity check, status management)**.
