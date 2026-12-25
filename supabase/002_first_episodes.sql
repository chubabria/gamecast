-- GameCast — 002: პირველი ეპიზოდები, სტუმრები და ბმულები YouTube/Spotify-დან. განმეორებით გაშვება უსაფრთხოა.
begin;
insert into public.gc_episodes (title, category, guest, duration, description, thumbnail, youtube_url, spotify_url, game_name, score, published_at)
select v.title, v.category, v.guest, v.duration, v.description, 'https://i.ytimg.com/vi/' || v.yt || '/maxresdefault.jpg', 'https://www.youtube.com/watch?v=' || v.yt, case when v.sp = '' then '' else 'https://open.spotify.com/episode/' || v.sp end, v.game, v.score, v.d::date
from (values
('gcPJPs-h25Y','2UvNYcS3xHhsFnFMeRA1Vw','2026-07-11','interview','რატომ უნდა "მოკლა" თამაში წარმატებამდე?','ლუკა კვირიკაშვილი, DASI Games','1 სთ 24 წთ','როგორ აღწევს ქართული სტუდიის მობილური თამაში 50+ მილიონ ჩამოტვირთვას — და რატომ უნდა "მოკლა" ათობით თამაში ერთ წარმატებამდე? ვსაუბრობთ ჰიპერქეჟუალ ბაზარზე, მონეტიზაციაზე, Ad Network-ებსა და ფაბლიშერებთან ურთიერთობაზე.','',null::numeric),
('XUdsS034aGg','4M1XBwcASepMGM6pa5bQ70','2026-06-30','interview','პორტირება, რევერს ინჟინერინგი და "ბესოს შაურმა"','იაკობ ჯანიაშვილი','53 წთ','როგორ ეტევა Hollow Knight და Cuphead PS Vita-ში — კონსოლში, რომელიც Sony-მ წლების წინ მიატოვა? ვსაუბრობთ პორტირებაზე, რევერს ინჟინერინგზე და იაკობის საკუთარ თამაშზე — "ბესოს შაურმაზე".','',null),
('S4agqiUd5d8','2rmoPNl9PnOCurjcZEaFO2','2026-05-29','interview','FIFA-ს კონკურენტი და Unreal Engine-ის პრობლემები','გიორგი ქორიძე, UFL Tech Artist','1 სთ 44 წთ','როგორია სამუშაო პროცესი პროექტზე, რომელიც EA Sports-ის ფრენჩაიზს (FIFA/FC) ეჯიბრება? ვსაუბრობთ Tech Art-ზე, Unreal Engine-ის რეალურ პრობლემებზე, ოპტიმიზაციასა და გლობალური სტუდიის სამუშაო კულტურაზე.','',null),
('Om-MeDb93lA','2mdbL69BtbEQ4ZKTBrcNLm','2026-05-22','interview','Hitman Sniper, Tomb Raider, Drift King და ქართული Game Dev','გიორგი აბელაშვილი','1 სთ 34 წთ','ვსაუბრობთ გიორგის შექმნილ თამაშებზე, ინდუსტრიის განვითარების ტემპებზე, კონსოლების როლზე და იმაზე, როგორ უნდა დაიწყოს ახალმა თაობამ თამაშების შექმნა.','',null),
('F9Qv_07rJ1o','0EFuFB1D9si08QBSRSIpio','2026-05-15','interview','როგორ მოხვდა ქართველი დეველოპერი Tomb Raider-ში?','გიორგი შელეგია','1 სთ 9 წთ','რით განსხვავდება AAA პროექტების სამუშაო პროცესი ინდი დეველოპმენტისგან? ვსაუბრობთ Unreal Engine 5-ზე, მოთამაშის ფსიქოლოგიასა და სწორი პორტფოლიოს აწყობაზე.','',null),
('ESStquKllDg','56Q34xRfy9NTWFCcQzT3jx','2026-05-08','interview','Roblox - იშოვება თუ არა რეალური ფული?','შალვა ინაშვილი და მერაბი გიგნაძე, RADIUS GAMES','1 სთ 51 წთ','Roblox დიდი ხანია აღარ არის მხოლოდ "ბავშვების სათამაშო მოედანი". ვსაუბრობთ პლატფორმის ალგორითმზე, საკომისიო სისტემაზე, სტუდიების ფინანსურ გამოწვევებზე და ვადარებთ: Unity, Unreal Engine თუ Roblox?','',null),
('vGQcV5toXyA','4ClpAGyOiEhVprUOM8TEiU','2026-04-30','interview','როგორ დავმარხეთ 200,000 ლარი გეიმდეველოპმენტში','გიორგი ჩიტიძე, Revolt Entertainment','42 წთ','რა ხდება, როცა თამაშის შექმნაში 200,000 ლარს დებ, მაგრამ რელიზი სასურველ შედეგს ვერ იძლევა? გიორგი გულწრფელად ყვება The Seven Enchantments-ის ისტორიას: Steam-ის ალგორითმები, მარკეტინგის შეცდომები და მწარე გაკვეთილები.','',null),
('ffN5MdugCSw','02yGSVEv1xYWhcjcVxEJDZ','2026-04-22','interview','რა ხდება რეალურად ქართულ Game Dev-ში?','გიორგი ჭყრუნიშვილი, Mad Moa Studio','27 წთ','ვსაუბრობთ ქართული თამაშების შექმნის შიდა სამზარეულოზე, მეტროიდვანიის ჟანრზე, Kickstarter კამპანიაზე, ინდი თამაშის მარკეტინგსა და სტუდიის ახალ პროექტზე — Dumbriel: Magnificent Adventure in Hell.','',null),
('0A_ls9YyKEo','','2025-05-02','chubometer','პირველად ვთამაშობ ახალ ქართულ თამაშს "წიქარა"!','','9 წთ','ახალი ქართული თამაშის, "წიქარას", პირველი შთაბეჭდილებები და შეფასება ჭუბომეტრით.','წიქარა',7)
) as v(yt, sp, d, category, title, guest, duration, description, game, score)
where not exists (select 1 from public.gc_episodes e where e.youtube_url like '%' || v.yt || '%');

insert into public.gc_guests (name, role, link, sort)
select g.name, g.role, 'https://www.youtube.com/watch?v=' || g.yt, g.sort from (values
('ლუკა კვირიკაშვილი','DASI Games','gcPJPs-h25Y',1),
('იაკობ ჯანიაშვილი','თამაშის დეველოპერი','XUdsS034aGg',2),
('გიორგი ქორიძე','UFL Tech Artist','S4agqiUd5d8',3),
('გიორგი აბელაშვილი','თამაშის დეველოპერი','Om-MeDb93lA',4),
('გიორგი შელეგია','თამაშის დეველოპერი','F9Qv_07rJ1o',5),
('შალვა ინაშვილი','RADIUS GAMES','ESStquKllDg',6),
('მერაბი გიგნაძე','RADIUS GAMES','ESStquKllDg',7),
('გიორგი ჩიტიძე','Revolt Entertainment','vGQcV5toXyA',8),
('გიორგი ჭყრუნიშვილი','Mad Moa Studio','ffN5MdugCSw',9)
) as g(name, role, yt, sort)
where not exists (select 1 from public.gc_guests x where x.name = g.name);

update public.gc_settings set data = '{"youtube":"https://www.youtube.com/@GameCastgeo","spotify":"https://open.spotify.com/show/5zpH5pU8wF6arpXf7c9HRi","facebook":"https://www.facebook.com/gamecastgeo","tiktok":"https://www.tiktok.com/@davidchuba"}'::jsonb || data, updated_at = now() where id = 1;
commit;
