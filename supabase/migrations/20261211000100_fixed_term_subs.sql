-- اشتراكات لمدة محددة (الافتراضي من 1.5.0): تنتهي بعد مدة واحدة ولا تتجدد إلا لو المستخدم جدّدها.
-- التجديد التلقائي فقط لما autoRenew = true. ونرسل نوع التجديد عشان نص التنبيه يقول «ينتهي» أو «يتجدد».

create or replace function public._item_next(d jsonb, p_today date)
returns date language plpgsql immutable as $$
declare trial_end date; anchor date; n int; unit text;
begin
  if coalesce(d->>'kind', '') <> 'sub' then
    return case when d->>'next' ~ '^\d{4}-\d{2}-\d{2}$' then (d->>'next')::date end;
  end if;
  n := greatest(1, coalesce((d->'every'->>'n')::int, 1));
  unit := coalesce(d->'every'->>'unit', 'm');
  if coalesce((d->>'trial')::boolean, false) and d->>'trialEnd' ~ '^\d{4}-\d{2}-\d{2}$' then
    trial_end := (d->>'trialEnd')::date;
    if trial_end >= p_today then return trial_end; end if;
    anchor := trial_end;
  else
    anchor := coalesce(nullif(d->>'start', ''), d->>'last')::date;
  end if;
  if coalesce((d->>'autoRenew')::boolean, false) then
    return public._sub_next(anchor, n, unit, p_today);
  end if;
  -- مدة محددة: تنتهي بعد مدة واحدة من تاريخها، حتى لو فات الموعد
  return (anchor + case unit when 'd' then make_interval(days => n) when 'w' then make_interval(days => 7 * n)
                             when 'y' then make_interval(years => n) else make_interval(months => n) end)::date;
exception when others then
  return null;
end $$;

create or replace function public.notify_take()
returns json language plpgsql security definer set search_path = public, extensions as $$
declare result json;
begin
  with eligible as (
    select p.endpoint, p.sub, p.space_id, (now() at time zone s.tz)::date as today
    from push_subs p join spaces s on s.id = p.space_id
    where extract(hour from (now() at time zone s.tz)) >= s.notify_hour
      and (p.last_sent is null or p.last_sent < (now() at time zone s.tz)::date)
  ), marked as (
    update push_subs p set last_sent = e.today from eligible e where p.endpoint = e.endpoint returning p.endpoint
  ), cand as (
    select e.endpoint, e.today, i.data, public._item_next(i.data, e.today) as nx
    from eligible e join items i on i.space_id = e.space_id
    where not i.deleted and coalesce((i.data->>'archived')::boolean, false) = false
  ), due as (
    select c.endpoint, json_agg(json_build_object(
             'name', c.data->>'name', 'emoji', c.data->>'emoji', 'next', c.nx, 'days', c.nx - c.today,
             'kind', coalesce(c.data->>'kind', 'home'), 'price', c.data->'price', 'currency', c.data->>'currency',
             'trial', coalesce((c.data->>'trial')::boolean, false) and c.data->>'trialEnd' = c.nx::text,
             'auto', coalesce((c.data->>'autoRenew')::boolean, false))
           order by c.nx) as items
    from cand c
    where c.nx is not null and (
      (c.nx - c.today) in (select (jsonb_array_elements_text(coalesce(c.data->'remind', '[7,0]'::jsonb)))::int)
      or ((c.nx - c.today) < 0 and (c.today - c.nx) % 7 = 1)
    )
    group by c.endpoint
  )
  select coalesce(json_agg(json_build_object('endpoint', e.endpoint, 'sub', e.sub, 'items', d.items)), '[]'::json)
    into result
  from eligible e join due d on d.endpoint = e.endpoint
  where (select count(*) from marked) >= 0;
  return result;
end $$;
revoke all on function public.notify_take() from public, anon, authenticated;
grant execute on function public.notify_take() to service_role;

-- بيانات التقويم
create or replace function public.widget_items(p_token text)
returns json language sql security definer set search_path = public, extensions stable as $$
  select coalesce(json_agg(x order by x->>'next'), '[]'::json) from (
    select jsonb_build_object('id', i.id, 'name', i.data->>'name', 'emoji', i.data->>'emoji',
                              'room', i.data->>'room', 'last', i.data->>'last',
                              'next', public._item_next(i.data, (now() at time zone s.tz)::date),
                              'remind', coalesce(i.data->'remind', '[7,0]'::jsonb), 'notes', i.data->>'notes',
                              'kind', coalesce(i.data->>'kind', 'home'), 'price', i.data->'price', 'currency', i.data->>'currency',
                              'every', i.data->'every', 'trial', coalesce((i.data->>'trial')::boolean, false),
                              'auto', coalesce((i.data->>'autoRenew')::boolean, false)) as x
    from items i join spaces s on s.id = i.space_id
    where s.read_token = p_token and not i.deleted and coalesce((i.data->>'archived')::boolean, false) = false
      and public._item_next(i.data, (now() at time zone s.tz)::date) is not null
  ) q;
$$;
grant execute on function public.widget_items(text) to anon, authenticated;
