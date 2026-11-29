insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('dortis-portfolio-styles','dortis-portfolio-styles',true,262144,array['text/css'])
on conflict (id) do nothing;
create policy dortis_frame_css_admin_select on storage.objects for select to authenticated
using (bucket_id='dortis-portfolio-styles' and (select auth.jwt()->'app_metadata'->>'role')='admin');
create policy dortis_frame_css_admin_insert on storage.objects for insert to authenticated
with check (bucket_id='dortis-portfolio-styles' and name ~ '^[0-9a-fA-F-]{36}\.css$' and (select auth.jwt()->'app_metadata'->>'role')='admin');
create policy dortis_frame_css_admin_update on storage.objects for update to authenticated
using (bucket_id='dortis-portfolio-styles' and (select auth.jwt()->'app_metadata'->>'role')='admin')
with check (bucket_id='dortis-portfolio-styles' and name ~ '^[0-9a-fA-F-]{36}\.css$' and (select auth.jwt()->'app_metadata'->>'role')='admin');
