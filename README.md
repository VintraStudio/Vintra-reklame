# Vintra Nordic – reklame

Her ligger ferdige annonser, tekster og kildekode til Vintra Nordic. Filmene kan brukes direkte fra rotmappen.

## Facebook og Instagram

[Hele annonsepakken](Vintra-Meta.zip) · [Annonsetekster og sporingslenker](Vintra-Annonsetekst.txt) · [Tekster til sosiale medier](Captions.md)

| Plassering | Film | Forside | Bildeannonse |
| --- | --- | --- | --- |
| Reels og Stories, 9:16 | [MP4](Vintra-Reels.mp4) | [JPG](Vintra-Reels.jpg) | [JPG](Vintra-Annonse-9x16.jpg) |
| Feed, 4:5 | [MP4](Vintra-Feed.mp4) | [JPG](Vintra-Feed.jpg) | [JPG](Vintra-Annonse-4x5.jpg) |

## Flere filmer

| Film | Forside | Kommando |
| --- | --- | --- |
| [Hvem svarer kundene i jula?](Vintra-Nordic.mp4) | [JPG](poster.jpg) | `npm run build` |
| [Når sjefen lar kundeservice styre TikTok](Vintra-TikTok.mp4) | [JPG](Vintra-TikTok.jpg) | `npm run tiktok` |
| [Fri på fredag](Vintra-Fredag.mp4) | [JPG](Vintra-Fredag.jpg) | `npm run tiktok:fredag` |
| [Finner du Vinny?](Vintra-Kopper.mp4) | [JPG](Vintra-Kopper.jpg) | `npm run tiktok:kopper` |

## Lokal kjøring

Prosjektet bruker Node.js 20 på Windows x64, npm, systemskrifter i Windows og FFmpeg fra npm. Installer avhengighetene med `npm ci`.

- `npm run meta` bygger begge Meta-filmene, forsidene og bildeannonsene. ZIP-filen er en separat kopi av leveransen.
- Kommandoene i tabellen bygger filmene på nytt og erstatter de tilhørende eksportfilene.
- `npm run dev` starter spilleren for julefilmen på [localhost:3000](http://localhost:3000).
- `npm test` tester spilleren i Chrome på to skjermstørrelser. Testen forventer Chrome installert under `C:/Program Files/Google/Chrome/Application`.

Legg til `-- --preview` etter en byggekommando for å se utvalgte bilder i `.preview/`. Mellomfiler og lokale forhåndsvisninger holdes utenfor Git.

Se [instrumentopptak](assets/audio/README.md) og [fotografier og skjermbilder](assets/meta/README.md) for kildeopplysninger.
