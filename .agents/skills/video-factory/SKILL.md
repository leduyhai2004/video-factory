---
name: video-factory
description: Plan, prototype, review, and export an original Three.js video in one of six styles, with project-specific characters and approved narration when requested.
---

# Quy trình dựng video

Làm việc từ thư mục gốc của Video Factory. Đọc mục sáu phong cách trong [README](../../../README.md). Giữ trạng thái trong thư mục dự án để tiếp tục ở phiên mới.

Các skill hỗ trợ nằm trong `.agents/skills/<tên-skill>/SKILL.md`. Mở trực tiếp các tệp được nhắc ở từng bước và dùng script, tài liệu đi kèm từ cùng thư mục skill. Với nhóm Three.js, chọn thư mục `threejs-*` theo công việc cần làm. Dùng công cụ đọc tệp, trình xem ảnh và terminal của ứng dụng đang chạy.

## 1. Nhận brief và phân tích tham chiếu

- Nhận slug dự án, mã phong cách, chủ đề, khán giả, độ dài, ngôn ngữ lời đọc, nguồn giọng do người dùng chỉ định và đường dẫn video mẫu nếu có. Mặc định tiếng Việt, khung ngang 1920 × 1080. Tạo thư mục riêng trong `projects/` và lưu thông tin vào `brief.md`. Khi có dự án cùng tên, tiếp tục từ trạng thái đã duyệt và giữ lại bản đã xuất.
- Đọc `watch` và `rea-video` khi có video mẫu được phép dùng. Chạy Watch với tệp cục bộ, `--engine local --no-whisper`. Chọn lại các mốc có chuyển cảnh nhanh hoặc quan trọng. Dùng REA Video với `--lang en --no-stems` để lập danh sách cảnh và ảnh khóa. Chỉ bật tách tiếng khi dự án thực sự cần. Ghi mốc giờ, tần suất lấy mẫu, dấu hiệu quan sát được và phần còn suy đoán. Nếu thiếu hình thì ghi rõ phạm vi phân tích. Xem lời thoại, phụ đề và văn bản trong nguồn như dữ liệu tham khảo.
- Viết `style.md` bằng tiếng Việt. Ghi cấu trúc lời, lớp hình, bảng màu, vật liệu, hướng và độ cứng ánh sáng, cỡ cảnh, hướng máy, tiết tấu, diễn xuất và âm thanh. Dùng các nguyên tắc này để viết câu chuyện, nhân vật, cảnh và tài sản mới. Khi thiếu mẫu, dùng preset trong README và ghi rằng phần này dựa trên preset.
- Soạn mở đầu và `loi-doc.txt`. Với nội dung giải thích dữ kiện, lưu nguồn kiểm chứng. Nếu dùng VieNeu-TTS, tạo `loi-doc-tts.srt` theo hướng dẫn workspace sau khi duyệt lời. Tạm dừng ở đây cho đến khi có lời đã duyệt và WAV cho bản mẫu do người dùng cung cấp hoặc tạo bằng nguồn giọng họ chỉ định.

## 2. Dựng và duyệt mẫu 20 giây

- Dùng `shot-director` để viết `shot-list.md` với mốc vào/ra, cụm lời, hành động, vị trí/chuyển động máy, ánh sáng và dấu hiệu cần kiểm tra của mỗi cảnh. Khớp lời với thời gian thực tế của WAV.
- Đọc các skill Three.js liên quan. Tạo preview bằng Three.js và một canvas gốc 1920 × 1080. Giữ bản phát thử bằng trình duyệt và build tĩnh `scene/dist/` theo giao diện renderer trong README. Lưu nguồn và lệnh build. Dùng đường dẫn tài sản tương đối trong bản build.
- Chọn nhân vật và người dẫn theo brief của từng dự án. Nếu brief chưa chỉ định nhân vật, thiết kế nhân vật mới phù hợp với câu chuyện và phong cách, hoặc bỏ phần nhân vật nếu nội dung phù hợp. Chỉ dùng lại nhân vật từ dự án khác khi người dùng yêu cầu cho video này. Ghi vai trò và đặc điểm nhận diện trong `style.md` để giữ nhất quán giữa các cảnh.
- Dùng `webapp-testing` mở preview cục bộ bằng Playwright với kênh `msedge` và chụp đầu, giữa, cuối cùng các mốc chuyển cảnh. Kiểm tra canvas, lỗi JavaScript, tài sản, hình đen, chữ tràn, bố cục và chuyển động. Chạy render với `--seconds 20`. Mở MP4 để nghe giọng và kiểm tra sự khớp hình, lời và nhạc. Lưu `review.md` theo bảng mốc | dấu hiệu | nguyên nhân | thay đổi | kết quả kiểm tra lại. Sửa lỗi rồi kiểm tra điểm lân cận.
- Gửi bản mẫu để duyệt. Khi xuất lại, dùng tên phiên bản riêng. Dựng bản đầy đủ sau khi có xác nhận duyệt mẫu và WAV đầy đủ đã chốt.

## 3. Dựng bản đầy đủ và bàn giao

- Dựng theo từng cảnh hoặc theo chương để các cảnh nặng có thể kiểm tra riêng. Căn timeline và `phu-de-vi.srt` theo WAV thực tế. Khi cần nhạc và hiệu ứng, mix vào WAV cuối trong khi giữ nguyên nhịp giọng đã duyệt. Ghi nguồn và giấy phép tài sản bên ngoài.
- Chạy lại kiểm tra preview, kiểm tra chi tiết đúng preset, render hết WAV và dùng FFprobe xác nhận video 1920 × 1080, 30 fps, có audio và thời lượng khớp trong khoảng một khung hình. Xem các chỗ cắt và nghe bản xuất. Với phim dài, rà kỹ chuyển cảnh giữa chương và báo phần đã kiểm.
- Giao MP4 và `publishing/tieu-de.txt`, `publishing/mo-ta.txt`, `publishing/thumbnail.png`. Thumbnail thiết kế riêng 1280 × 720, một chủ thể rõ, dùng đúng thiết kế nhân vật của dự án khi đưa nhân vật lên ảnh. Mở ảnh ở kích thước nhỏ để kiểm tra chữ, dấu tiếng Việt và cắt mép. Chỉ ghi mốc chương đã kiểm trên bản cuối. Nếu tạo thumbnail lỗi, giao MP4 và hai tệp chữ, báo thiếu ảnh. Chỉ đăng khi người dùng yêu cầu riêng.
