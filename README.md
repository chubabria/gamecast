# GameCast GEO — gamecast.ge

სტატიკური საიტი (GitHub Pages). დიზაინი: Claude Design-ის კანვასი „GameCast GEO — ვებგვერდი“.

- შიგთავსი (ეპიზოდები, სტუმრები, ბმულები, წამყვანი, მხარდამჭერი) იკითხება ggi-ის Supabase პროექტიდან, ცხრილები `gc_*`, ფოტოები კალათაში `gamecast`. სქემა: `supabase/001_gamecast.sql`.
- „ინდუსტრიის სიახლეები“: ბოლო 3 სიახლე `https://ggi.ge/news/slides.json`-იდან (ggi-ის `src/pages/news/slides.json.js`), ბმულები ggi.ge-ზე. ggi-ში ამ ფაილის მისამართის ან ველების შეცვლა ამ ბლოკს დამალავს.
- „ჩაეწერე GameCast-ში“ ფორმა: იძახებს `gc_send_request`-ს (`supabase/004_requests.sql`), ჩანაწერი მიდის ცხრილში `gc_requests` და ჩანს ადმინკის ჩანართში „მოთხოვნები“. სტუმარს ცხრილის წაკითხვა არ შეუძლია; საათში მაქსიმუმ 20 მოთხოვნა.
- ადმინ პანელი: https://gamecast.ge/admin/ — შესვლა Google-ით; წერა შეუძლია მხოლოდ ggi-ის ადმინს (`my_rank() >= 2`).
- ცვლილება ადმინკაში საიტზე მაშინვე ჩანს, ხელახალი აწყობა არ სჭირდება.
- ლოკალურად: `python -m http.server 4341` (ან launch config `gamecast`).
- `david/`: დავით ჭუბაბრიას პირადი პორტფოლიო, https://gamecast.ge/david/ . დამოუკიდებელი გვერდია, საკუთარი სტილითა და ფოტოებით; GameCast-ის CSS-ს არ იყენებს.
