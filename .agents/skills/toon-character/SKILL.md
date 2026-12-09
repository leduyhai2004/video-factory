---
name: toon-character
description: Tạo nhân vật hoạt hình 3D kiểu tròn, viền mực, mắt to bằng Three.js, dùng chung bộ xương và tư thế cho mọi video.
---

# Nhân vật hoạt hình dùng lại

Dùng khi một video cần nhân vật có dáng hoạt hình thay vì hình nhân gỗ. Bộ công cụ nằm cạnh tệp này: `toon-kit.js` và `poses.js`. Cả hai nhập `./vendor/three.module.js`, nên chép vào thư mục build cùng Three.js.

## Cách dùng

1. Mô tả mỗi nhân vật trong `people.json` của dự án theo mẫu `projects/hs-gv/people.json`: `scale`, `headScale`, màu da, áo, quần, giày, tóc, `hairStyle` (`bun` hoặc `bowl`), `sleeves`, `legs`, `accessories` (`glasses`, `scarf`, `backpack`), `eyes` (`plain` hoặc `big`).
2. Viết tư thế trong `poses.json`. Góc Euler `[rx, ry, rz]`, thứ tự YXZ, tính theo trục Three.js, tương đối so với xương cha. Mỗi clip có `duration` và `tracks` theo tên xương như `UpperArm.L`.
3. Trong cảnh: `makeToonHuman(spec, { people, poses })` trả về `{ root, update(weights, t, speaking) }`. `weights` là các clip có tổng bằng 1. Xem `projects/hs-gv/scene/choreo.js` và `main.js`.
4. Chỉnh độ dễ thương bằng `STYLE.head` (đầu to) và `STYLE.limb` (tay chân mập) trong `toon-kit.js`.

## Điều đã đạt và còn thiếu

Có sẵn: tô bóng 3 bậc, viền mực đều nét, mắt to có đồng tử và điểm sáng, lông mày, má hồng, miệng mở khi nói, chớp mắt, đầu to, tay chân tròn có khớp.

Chưa có: nhiều kiểu biểu cảm (ngạc nhiên, giận), quần áo phức tạp như váy hay áo dài, chuyển động chân. Thêm tư thế vào `poses.json` và kiểu mặt vào `makeFace` khi cần.

## Khi cần thân liền khối hơn

Dùng cùng `people.json` và `poses.json` với `projects/hs-gv/blender/build_people.py` để xuất GLB có rig từ Blender. Khi đó Three.js nạp bằng `GLTFLoader`, và viền mực lấy từ mesh `BodyInk` vẽ mặt sau.
