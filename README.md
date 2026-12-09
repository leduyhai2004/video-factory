# Video Factory

Video hướng dẫn dùng Google Antigravity và Three.js để dựng video đồ họa bằng code. Quy trình trong transcript gồm ba bước. Chọn vài video mẫu tiêu biểu, phân tích cách kể chuyện và cách dựng thành hồ sơ phong cách, rồi dùng hồ sơ đó để dựng một demo ngắn. Sau khi tìm và sửa các lỗi như nhân vật đứng im, tay lơ lửng hoặc vật thể xuyên nhau, mới mở rộng thành video đầy đủ. Sáu ví dụ đi từ người que trên nền 3D đến phim tài liệu 3D dài. Tóm tắt dựa trên `script.docx` và mô tả đã cung cấp. [Video được đề cập](https://www.youtube.com/watch?v=nkjOl_9gSwQ)

Repo dùng các kỹ thuật hình ảnh có thể tái sử dụng để dựng câu chuyện, bối cảnh và tài sản mới. Các tên kênh dưới đây giúp đối chiếu với tutorial. Theo Google, gói miễn phí có **Gemini 4 Hydrogen** và hạn mức sử dụng. Chọn **Gemini 4 Neon** nếu tài khoản của bạn có quyền dùng. Watch ở chế độ local dùng các khung hình lấy mẫu. Tốc độ dựng 3D phụ thuộc vào cảnh và phần cứng, kể cả khi dùng WebGL qua phần mềm. [Model và gói Antigravity](https://antigravity.google/docs/models)

## Bắt đầu trong Claude Code, Codex hoặc Antigravity

Mở thư mục gốc `C:/Workspace/create-video-ai/video-factory` trong công cụ bạn chọn. Nếu dùng CLI, chạy lệnh tương ứng từ thư mục đó và đăng nhập khi được yêu cầu.

| Công cụ | Mở CLI | Gọi quy trình trong ô chat |
| --- | --- | --- |
| Claude Code | `claude` | `/video-factory` |
| Codex | `codex` | `$video-factory` trong CLI hoặc extension. Mở danh sách skill để chọn `video-factory` nếu giao diện có bộ chọn. |
| Antigravity | `agy` | `/video-factory` |

Claude Code có một skill tại `.claude/skills/video-factory/` dẫn vào quy trình chung. Codex và Antigravity đọc trực tiếp `.agents/skills/video-factory/SKILL.md`. Cả ba dùng cùng 17 skill hỗ trợ trong `.agents/skills/` và cùng dữ liệu dự án. Chọn model đang có trong công cụ bạn dùng. Nếu lệnh chưa xuất hiện, mở phiên mới trong đúng thư mục. Với AI khác có quyền đọc và chạy lệnh cục bộ, gửi trực tiếp yêu cầu đọc và làm theo `.agents/skills/video-factory/SKILL.md`. [Claude Code Skills](https://code.claude.com/docs/en/skills) · [Codex Skills](https://learn.chatgpt.com/docs/build-skills) · [Antigravity Skills](https://antigravity.google/docs/skills)

1. Gõ lệnh ở bảng rồi gửi brief mẫu bên dưới. Đường dẫn tham chiếu và WAV trỏ đến tệp cục bộ. Có thể dùng preset khi chưa có video mẫu.

   ```text
   Dự án: chiec-o-di-lac
   Phong cách: stickman-2d-3d
   Chủ đề: Chiếc ô đổi chủ ba lần trong một chiều mưa.
   Khán giả: người xem phổ thông. Thời lượng: 60 giây. Tiếng Việt.
   Nguồn giọng: tôi sẽ gửi WAV sau khi duyệt lời.
   Tham chiếu: dùng preset.
   ```

2. Duyệt `loi-doc.txt` rồi gửi đường dẫn WAV mẫu dài ít nhất 20 giây. Ví dụ, gọi skill và gửi `Tiếp tục dự án chiec-o-di-lac. Tôi duyệt lời đọc. WAV mẫu là projects/chiec-o-di-lac/voice-sample.wav.`
3. Xem bản mẫu **20 giây, 1920 × 1080**. Khi duyệt, gọi skill và gửi `Tiếp tục dự án chiec-o-di-lac. Tôi duyệt mẫu. WAV đầy đủ là projects/chiec-o-di-lac/voice-final.wav.` Khi đổi công cụ giữa các bước, dùng cùng thư mục và cùng slug. Agent tiếp tục từ `brief.md`, `style.md`, `shot-list.md` và `review.md` trong dự án. Bản đầy đủ đi kèm phụ đề, tiêu đề, mô tả và thumbnail. Nhân vật và người dẫn được chọn theo brief riêng của từng video. Bạn có thể chỉ định thiết kế hoặc để agent đề xuất theo nội dung.

## Sáu phong cách

Mỗi mẫu dài **8 giây**, khung ngang **1920 × 1080** và không âm thanh. Bấm tên video để mở MP4. Ảnh bên dưới minh họa cả sáu kiểu theo thứ tự của bảng.

![Sáu mẫu Video Factory theo thứ tự từ trái sang phải, từ trên xuống dưới](examples/samples/sau-phong-cach.jpg)

| Phong cách | Video mẫu | Cách dựng | Điểm cần soi trong mẫu |
| --- | --- | --- | --- |
| `stickman-2d-3d` | [Máy bay giấy](examples/samples/stickman-2d-3d.mp4) | **Người que 2D trong cảnh 3D** (Rick Clips, 03:25). Đặt nhân vật dạng mặt phẳng trong cảnh 3D với texture vẽ tay. Dùng nắng xiên, đổ bóng tiếp xúc và lớp tiền cảnh/hậu cảnh để tạo chiều sâu. Mở bằng một hành động gây tò mò, rồi dùng góc rộng và cận phản ứng. | Chân chạm sàn khi bước. Tiền cảnh che nhân vật đúng thứ tự. Bóng và hướng sáng thống nhất. |
| `motion-doc` | [Vì sao dưới tán cây mát hơn?](examples/samples/motion-doc.mp4) | **Phim tài liệu đồ họa chuyển động** (Vox/Netflix, 05:59). Viết theo mở vấn đề → bằng chứng → kết luận. Dùng thẻ dữ kiện, biểu đồ hoặc bản đồ có nguồn, một màu nhấn và chuyển cảnh theo ý lời. Dựng biểu đồ và chuyển động phức tạp thành các cảnh nhỏ để sửa riêng. | Nhãn và đơn vị đọc được ở kích thước nhỏ. Chuyển động đồ họa đúng lúc lời nhắc đến dữ kiện. |
| `pixel-3d` | [Vòng tuần hoàn nước](examples/samples/pixel-3d.mp4) | **Giải thích bằng 3D pixel** (07:56). Dùng hình khối gọn, ít màu, texture lọc nearest-neighbor và bố cục nền thoáng. Nếu cần pixel hóa cảnh, dùng lớp hình 3D độ phân giải thấp bên trong canvas đầu ra gốc, vẽ chữ và lớp nhân vật 2D ở 1080p. Đánh dấu beat trước khi cắt. | Viền pixel ổn định khi camera di chuyển, chữ rõ, cú cắt quan trọng khớp nhịp. |
| `block-town` | [Giao nhầm cửa](examples/samples/block-town.mp4) | **Chuyện thị trấn nhân vật khối** (Roblox, 09:27). Dùng hình khối, ánh sáng có chiều sâu và chất liệu nhựa nhám. Chia hành động thành lấy đà → hành động → phản ứng, thêm xoay đầu, vung tay và đổi trọng tâm. | Nhân vật có cử chỉ phù hợp với từng điểm thoại. Bước chân và va chạm đạo cụ hợp lý. |
| `realistic-explainer` | [Ổ bi quay thế nào?](examples/samples/realistic-explainer.mp4) | **Giải thích 3D tả thực** (Zack D. Films, 10:58). Mở bằng câu hỏi, dùng góc cận hoặc cắt lớp để giải thích cơ chế rồi trở về toàn cảnh. Dùng model GLB có rig khi cần nhân vật, môi trường HDRI và vật liệu PBR có giấy phép phù hợp. Giảm texture và bóng nếu máy dựng chậm. | Nhân vật và vật thể chính xuất hiện đúng chỗ. Độ nhám, phản xạ và chuyển động giúp thấy cơ chế. |
| `cinematic-doc` | [Phòng nghe thời tiết](examples/samples/cinematic-doc.mp4) | **Phim tài liệu 3D điện ảnh** (Fern, 13:12). Lập outline theo chương và câu hỏi dẫn đường. Dùng tông trầm, ánh sáng tương phản, camera di chuyển chậm có chủ đích và bản dựng riêng cho từng chương. | Soi vật thể xuyên nhau, tay chạm bàn phím, tỷ lệ đạo cụ, chi tiết vùng tối và tính liên tục qua các chương. |

## Các skill đã cài

Năm nguồn cung cấp 17 skill trong `.agents/skills/`, gồm 13 skill Three.js. Quy trình `video-factory` là skill thứ 18 của workspace. Từng thư mục giữ các tài nguyên và giấy phép đi kèm.

| Nguồn | Dùng ở bước | Commit đã cài |
| --- | --- | --- |
| [CloudAI-X Three.js Skills](https://github.com/CloudAI-X/threejs-skills) | Dựng cảnh, ánh sáng, vật liệu, animation, asset và tối ưu | `0e181866f095b5f06d005133876e926515390d95` |
| [Watch](https://github.com/bradautomates/claude-video/tree/main/skills/watch) | Lấy khung hình có mốc thời gian, đọc phụ đề khi có | `03ceb42f7fa2c4439aca01752118044baabffb8f` |
| [REA Video](https://github.com/JuneYaooo/rea-video) | Tách cảnh và phân tích các lớp hình, tiếng, nhịp | `93fd51cbeeeb21d4f1a6f0f77256fe816369a0cc` |
| [Shot Director](https://github.com/AustinZ21/cinematic-skills/tree/main/skills/shot-director) | Viết phân cảnh, động tác máy và điểm nhìn | `0e5b3fe575740cd022d9ffdec7b7568684c885a5` |
| [Web App Testing](https://github.com/anthropics/skills/tree/main/skills/webapp-testing) | Mở và kiểm tra bản dựng web cục bộ | `c82f95bc9d46711013adb11f692bcd915f559ce0` |

## Cài môi trường trên máy khác

Cần Microsoft Edge, Python 3.10+, Git, FFmpeg có `libx264` và FFprobe trên PATH. Cài thêm Node.js nếu bản dựng dùng npm. Chạy trong thư mục gốc bằng PowerShell.

```powershell
python -m venv .venv
$py = './.venv/Scripts/python.exe'
& $py -m pip install playwright yt-dlp 'rea-video @ git+https://github.com/JuneYaooo/rea-video.git@93fd51cbeeeb21d4f1a6f0f77256fe816369a0cc'
```

Các lệnh kiểm tra và phân tích tùy chọn với video cục bộ có quyền sử dụng. Thay hai đường dẫn ví dụ bằng tệp và thư mục dự án thực tế. Watch chạy local, không gọi dịch vụ viết lời thoại. REA Video dưới đây chạy với cấu hình phân tích cục bộ và xuất báo cáo tiếng Anh để agent tổng hợp sang tiếng Việt.

```powershell
$py = './.venv/Scripts/python.exe'
& $py .agents/skills/watch/scripts/watch.py 'C:/path/ref.mp4' --engine local --no-whisper --out-dir projects/my-video/evidence
& ./.venv/Scripts/rea-video.exe decompose 'C:/path/ref.mp4' -o projects/my-video/evidence/ref --lang en --no-stems
& $py .agents/skills/webapp-testing/scripts/with_server.py --help
```

## Xuất video từ bản dựng

Agent tạo nguồn cảnh theo từng dự án. Thư mục build tĩnh, ví dụ `scene/dist/`, có `index.html` và một `<canvas data-video width="1920" height="1080">` lấp đầy khung 16:9. Với Three.js, đặt pixel ratio 1, kích thước renderer 1920 × 1080 và giữ nguyên drawing buffer khi chụp. Sau khi tải xong tài sản, bản dựng gán `window.renderFrame(seconds)` để cập nhật toàn bộ trạng thái hình từ mốc thời gian tuyệt đối rồi vẽ canvas. Hàm có thể trả về Promise nếu cần chờ vẽ. Dùng thời gian được truyền vào để phép thử và bản MP4 hiển thị cùng một khung ở cùng mốc. Nếu dùng Vite, cấu hình `base: './'` và giữ tài sản trong bản build.

```powershell
$py = './.venv/Scripts/python.exe'
$project = 'projects/my-video'
$scene = "$project/scene/dist"
& $py tools/render_video.py $scene "$project/voice-sample.wav" "$project/mau-20s.mp4" --seconds 20
& $py tools/render_video.py $scene "$project/voice-final.wav" "$project/video.mp4"
ffprobe -v error -show_entries 'stream=codec_type,width,height,r_frame_rate,duration:format=duration' -of json "$project/video.mp4"
```

Lệnh xuất ghi 1920 × 1080, 30 fps, H.264 và AAC. WAV cung cấp cho lệnh có thể là bản mix đã duyệt. Nếu xuất lại, chọn tên MP4 mới. Trên Windows, lưu đầu ra ở ổ đĩa cục bộ hỗ trợ hard link, như NTFS. Khi bàn giao bản hoàn chỉnh, mở kiểm tra MP4 và ảnh thumbnail ở kích thước nhỏ, rồi giao cùng `publishing/tieu-de.txt`, `publishing/mo-ta.txt` và `publishing/thumbnail.png`.

## Nhân vật hoạt hình

Skill `toon-character` trong `.agents/skills/` tạo nhân vật tròn, viền mực, mắt to bằng Three.js và dùng chung bộ xương cùng tư thế giữa các video. Ví dụ ở `projects/hs-gv` (chế độ `toon`).

## Blender cho tài sản 3D

AI gọi Blender 5.3 ở chế độ không giao diện qua `tools/blender.cmd`, không cần MCP hay plugin. Ví dụ dự án `pov-hanh-lang-blender`: `tools/blender.cmd -b --factory-startup --python projects/pov-hanh-lang-blender/blender/build_figure.py -- projects/pov-hanh-lang-blender/blender/out/figure.glb`. Script Python tạo mesh, rig, clip và xuất GLB, rồi Three.js nạp bằng `GLTFLoader` và `AnimationMixer`. Texture CC0 từ Poly Haven, ghi ở `scene/assets/LICENSES.md`.
