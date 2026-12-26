-- GameCast — 005: წამყვანის ბლოკი. ადმინკაში უკვე ჩაწერილს არ ცვლის.
update public.gc_settings
   set data = data || jsonb_build_object(
         'host_name', 'ჭუბა',
         'host_bio', 'GameCast-ის შემქმნელი, ავტორი, მონტაჟორი და წამყვანი. ქართველ დეველოპერებს ესაუბრება იმაზე, როგორ იქმნება თამაშები სინამდვილეში, ახალ თამაშებს კი საკუთარი ჭუბომეტრით აფასებს. მისი თემებია ინდი თამაშების შექმნა და ტექნოლოგიები.',
         'host_photo', 'https://gamecast.ge/img/host.jpg'),
       updated_at = now()
 where id = 1 and coalesce(data->>'host_name', '') = '' and coalesce(data->>'host_bio', '') = '' and coalesce(data->>'host_photo', '') = ''
returning data->>'host_name' as host, data->>'host_photo' as photo;
