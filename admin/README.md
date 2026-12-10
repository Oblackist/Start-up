# Admin Paneli

`career_arena_admin_paneli.html` tək fayldan ibarət admin panelidir.

## Hazırkı vəziyyət
- Panel hələ backend-ə qoşulmayıb. Bütün məlumat brauzerin `localStorage`-ında
  (açar: `ca_admin_panel_v4_live`) saxlanılır.
- Buna görə hər istifadəçi yalnız öz brauzerindəki məlumatı görür, saytdakı real
  qeydiyyatlar panelə düşmür.
- Giriş (login) yoxlaması brauzerdə aparılır, real təhlükəsizlik təmin etmir.

## Backend üçün vacib məqamlar
1. **Giriş serverdə yoxlanmalıdır.** Şifrələr heç vaxt açıq mətnlə saxlanmamalı
   (bcrypt və ya argon2 ilə hash). Sessiya/JWT serverdə idarə olunmalıdır.
2. **İcazələr serverdə tətbiq olunmalıdır.** Rollar: `super_admin`, `admin`,
   `institution` (məktəb/kurs). Frontend-də gizlətmək kifayət deyil, hər API
   sorğusunda rol yoxlanmalıdır.
3. **Məxfilik:** Şagird və valideyn telefonları yalnız həmin məktəb/kursun
   hesabına görünməlidir. Sayt adminləri bu sahələri API-dan almamalıdır.
4. **Ödəniş statusu** ödəniş qeydlərindən və ödəniş gününə görə hesablanır.
   Eyni məntiqi serverdə də saxlamaq lazımdır.
5. **Fəaliyyət jurnalı** (kim, nəyi, nə vaxt dəyişib) serverdə yazılmalı və
   dəyişdirilə bilməməlidir.
6. **Məlumat modelləri:** accounts, orgs, individuals, orgStudents, results,
   payments, expenses, changeLog (faylın əvvəlindəki `freshData()` funksiyasına bax).
7. Frontend-də `localStorage` oxuyan və yazan hissələr API sorğuları ilə
   əvəz edilməlidir (`loadStore` və `saveStore`).

## Digər qeydlər
- İlkin giriş məlumatları komanda daxilində şəxsən paylaşılıb. Bu repoda
  yazılmayıb. İlk girişdə şifrə dəyişdirilməlidir.
- Repo public olarsa, panel faylı saytda açıq yayımlanmamalıdır.
