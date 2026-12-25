-- GameCast — 003: სტუმრების ფოტოები (GameCast-ის ეპიზოდების კადრებიდან). ადმინკიდან ატვირთულ ფოტოს არ ცვლის.
update public.gc_guests g set photo = 'https://gamecast.ge/img/guests/' || p.file || '.jpg'
from (values
('ლუკა კვირიკაშვილი','luka-kvirikashvili'),
('იაკობ ჯანიაშვილი','iakob-janiashvili'),
('გიორგი ქორიძე','giorgi-koridze'),
('გიორგი აბელაშვილი','giorgi-abelashvili'),
('გიორგი შელეგია','giorgi-shelegia'),
('გიორგი ჩიტიძე','giorgi-chitidze'),
('გიორგი ჭყრუნიშვილი','giorgi-chkrunishvili'),
('შალვა ინაშვილი','shalva-inashvili'),
('მერაბი გიგნაძე','merabi-gignadze')
) as p(name, file)
where g.name = p.name and coalesce(g.photo, '') = ''
returning g.name, g.photo;
