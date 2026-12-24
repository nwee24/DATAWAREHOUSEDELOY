# FlightDW Web Analytics Dashboard

Giao diện trực quan hoá dữ liệu phân tích kho dữ liệu **FlightDW** (460.000 chuyến bay, mô hình Star Schema / Fact Constellation).

---

## 🚀 Cách khởi chạy

Bạn có thể chạy bằng một trong 2 cách:

### Cách 1: Chạy file script (Dễ nhất)
Nhấp đúp chuột vào file:
👉 [start_dashboard.bat](file:///d:/Projects/data_warehouse/Kho%20d%E1%BB%AFli%E1%BB%87u/start_dashboard.bat)

Trình duyệt sẽ tự động mở trang Dashboard tại địa chỉ: `http://127.0.0.1:8000`.

### Cách 2: Chạy qua dòng lệnh Terminal
```powershell
cd "d:\Projects\data_warehouse\Kho dữ liệu\web_dashboard"
python app.py
```
Sau đó truy cập: [http://127.0.0.1:8000](http://127.0.0.1:8000)

---

## 📊 Các tính năng chính trên giao diện

1. **Thẻ chỉ số điều hành (Executive KPI Cards):**
   - Tổng chuyến bay: `460,000`
   - Chuyến bị hủy: `15,405` (Tỷ lệ hủy trung bình: `3.35%`)
   - Chuyến chuyển hướng: `1,195`
   - Mạng lưới đường bay: `6,339` chặng, `22` hãng hàng không

2. **Bộ biểu đồ tương tác (Interactive Visualizations):**
   - **Xu hướng theo tháng:** Biểu đồ kết hợp (Cột = Sản lượng chuyến, Đường = Tỷ lệ hủy). Thể hiện rõ đỉnh dịch COVID-19 tháng 04/2020 vọt lên `46.17%`.
   - **Khung giờ cất cánh:** Tỷ lệ hủy chuyến theo từng khung giờ trong ngày (Buổi tối 18h–21h tỷ lệ hủy cao nhất).
   - **Top 10 chặng bay rủi ro cao:** Danh sách chặng bay có tỷ lệ hủy cao nhất (đứng đầu là `OGG → HNL` 23.36% và `HNL → OGG` 21.12%).
   - **Hiệu quả Code-Share:** So sánh tỷ lệ hủy khi hãng tự khai thác vs đối tác khai thác.

3. **Bộ lọc đa chiều (Drill-down / Filter):**
   - Lọc theo từng năm (2018 - 2022) hoặc tất cả các năm.
   - Lọc theo từng hãng hàng không (AA, DL, UA, WN,...).
   - Nút **"Đặt lại"** để quay về toàn cảnh.

4. **Bảng tra cứu lịch bay chi tiết (Flight Explorer):**
   - Tra cứu tức thì theo mã sân bay (LAX, JFK, ORD...) hoặc mã chuyến bay.
   - Lọc trạng thái: *Hoàn thành*, *Đã hủy*, *Chuyển hướng*.
   - Phân trang mượt mà (Pagination).

5. **Xuất dữ liệu JSON (JSON Export):**
   - Nút **"Xuất JSON Dữ liệu"** góc trên cùng bên phải để tải toàn bộ kết quả lọc về máy tính dạng `.json`.

---

## 🛠️ Cấu trúc kỹ thuật

- **Backend:** FastAPI, Uvicorn, SQLite3 (tương thích 100% với SQL Server 2022).
- **Frontend:** Single-Page Application (HTML5, Tailwind CSS, Chart.js, Lucide Icons).
- **Mô hình dữ liệu:** Fact Constellation từ [HUONG_DAN.md](file:///d:/Projects/data_warehouse/Kho%20d%E1%BB%AFli%E1%BB%87u/excercise/sqlserver/HUONG_DAN.md) và [03_analysis.sql](file:///d:/Projects/data_warehouse/Kho%20d%E1%BB%AFli%E1%BB%87u/excercise/sqlserver/03_analysis.sql).
