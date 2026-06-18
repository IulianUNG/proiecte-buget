# Proiecte & Buget — ghid de publicare (gratuit)

Aceste fișiere transformă aplicația într-un site real, pe care colegii tăi îl pot accesa
oricând, de pe orice dispozitiv, cu un singur link. Totul e gratuit. Urmează pașii în ordine.

Ai nevoie de trei conturi gratuite: **Supabase** (baza de date), **GitHub** (loc unde stă codul)
și **Vercel** (publică site-ul). Toate se fac cu emailul tău, fără card.

---

## Pasul 1 — Creează baza de date (Supabase)

1. Intră pe **supabase.com** și apasă "Start your project" → creează cont (cu Google sau email).
2. Apasă **New Project**. Alege un nume (ex: `proiecte-buget`), o parolă pentru bază de date
   (salveaz-o undeva, n-o s-o mai folosești direct, dar e bine s-o ai) și o regiune (cea mai
   apropiată de România, ex. Frankfurt).
3. Așteaptă ~1 minut până se creează proiectul.
4. În meniul din stânga, mergi la **SQL Editor** → **New query**.
5. Deschide fișierul `supabase-setup.sql` din acest pachet, copiază tot conținutul, lipește-l
   în editor și apasă **Run**. Asta creează "tabelul" unde se salvează proiectele.
6. Mergi la **Project Settings** (iconița de rotiță, jos în stânga) → **API**.
   Aici găsești două lucruri de care ai nevoie:
   - **Project URL** (ceva de genul `https://abcdefgh.supabase.co`)
   - **service_role key** (un șir lung de caractere, sub "Project API keys" — apasă "Reveal"
     ca să-l vezi). **Nu folosi "anon" key, ai nevoie de "service_role"**.

Ține pagina asta deschisă, ai nevoie de aceste două valori la pasul 3.

---

## Pasul 2 — Pune codul pe GitHub

1. Intră pe **github.com** și creează cont (gratuit).
2. Apasă pe **+** (sus dreapta) → **New repository**. Dă-i un nume (ex: `proiecte-buget`),
   lasă-l **Public** sau **Private** (oricare e bine), nu bifa nimic altceva, apasă **Create repository**.
3. Pe pagina nou creată, vei vedea un buton **"uploading an existing file"** (sau "Add file" → "Upload files").
4. Trage (drag & drop) **toate fișierele și folderele din acest pachet** (inclusiv folderul `app`)
   în acea fereastră de upload. Așteaptă să se încarce, apoi apasă **Commit changes**.

Codul tău e acum pe GitHub.

---

## Pasul 3 — Publică site-ul (Vercel)

1. Intră pe **vercel.com** și apasă **Sign Up** → alege **"Continue with GitHub"** (ca să se
   conecteze automat la contul tău de GitHub).
2. Apasă **Add New** → **Project**.
3. O să vezi repository-ul `proiecte-buget` creat la pasul anterior — apasă **Import**.
4. Înainte să apeși "Deploy", caută secțiunea **Environment Variables** și adaugă exact aceste
   două rânduri (valorile sunt cele de la Pasul 1):

   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Project URL-ul de la Supabase |
   | `SUPABASE_SERVICE_KEY` | service_role key-ul de la Supabase |

5. Apasă **Deploy**. Așteaptă 1-2 minute.
6. Când termină, Vercel îți arată un link de genul `proiecte-buget.vercel.app` — **acela e
   link-ul pe care îl trimiți colegilor**. Funcționează de pe orice telefon, tabletă sau
   calculator, oricând, fără cont sau parolă.

---

## Cum actualizezi aplicația mai târziu

Dacă tu (sau eu, într-o conversație nouă) modificăm codul, urmează același pas: încarci
fișierele noi pe GitHub (peste cele vechi, în același repository), iar Vercel republică automat
site-ul în 1-2 minute, fără să mai faci nimic altceva.

## Notă despre acces

Linkul e public — oricine îl are poate vedea și edita datele (nu există login/parolă în
varianta asta). E suficient pentru o echipă mică care își dă linkul intern. Dacă mai târziu vrei
parolă la intrare sau conturi separate per persoană, se poate adăuga — spune-mi și văd cum facem.
