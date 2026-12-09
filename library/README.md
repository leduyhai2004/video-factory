# Thư viện dùng chung

Dùng lại cho mọi tập và dự án. Mỗi dự án có `scene/build.mjs` chép các tệp này vào `scene/dist/`.

- `characters/people.json`: bộ xương cùng nhân vật (minh, huy, linh, thay-hung, ke-bit-mat, extra-a đến extra-d, student, teacher).
- `characters/poses.json`: idle, talk, point, nod, raise, answer, walk, walk-radio, sit, sit-write, sit-chin, board-write.
- `characters/povhands.js`: hai tay góc nhìn thứ nhất.
- `locations/classroom.js`: lớp 11A2, ánh sáng `day` và `dark`, `seat(col, side, row)`.
- `locations/hallway.js`: hành lang tầng 2 với cửa 11A1, 11A2, 11A3.
- Thêm nhân vật mới: thêm mục vào `people.json`. Thêm tư thế: thêm clip vào `poses.json`.
