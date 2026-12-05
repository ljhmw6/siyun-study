select cron.schedule(
  'routine-push',
  '* * * * *',
  $$ select net.http_post(
       url := 'https://xooszsltrpfzzksjnbbb.supabase.co/functions/v1/push-cron',
       headers := jsonb_build_object('content-type', 'application/json', 'x-cron-secret', (select cron_secret from public.push_config where id = 1)),
       body := '{}'::jsonb
     ) $$
);
