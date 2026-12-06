-- 시윤랩 첨부 파일용 비공개 저장소(서버 함수만 서명 주소로 내보냄). 8MB, 사진·PDF만.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lab-files', 'lab-files', false, 8388608, array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do nothing;
