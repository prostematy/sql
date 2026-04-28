export type QuestionDef = {
  id: number;
  task: string;
  hint: string;
  answer: string;
  checkQuery?: string;
};

export const questions: QuestionDef[] = [
  // List 1
  {
    id: 1,
    task: "Pro každý druh vypište jeho česká jména a v kolika pavilonech mohou jeho exempláře bydlet (včetně případných nul), seřaďte dle počtu pavilonů.",
    hint: "Použijte LEFT JOIN mezi tabulkami TDruh a TDruh_Pavilon, abyste zahrnuli i druhy bez pavilonů. Spojujte přes rodL a druhL.",
    answer: "SELECT d.rodC, d.druhC, COUNT(dp.idPavilonu) AS pocet FROM TDruh d LEFT JOIN TDruh_Pavilon dp ON d.rodL = dp.rodL AND d.druhL = dp.druhL GROUP BY d.rodC, d.druhC ORDER BY pocet;"
  },
  {
    id: 2,
    task: "U pavilonů s nadprůměrnou rozlohou snižte rozlohu na 80 % původní hodnoty.",
    hint: "Použijte průměr ze subquery v klauzuli WHERE (rozloha > (SELECT AVG(rozloha) FROM TPavilon)). Rozlohu vynásobte číslem 0.8.",
    answer: "UPDATE TPavilon SET rozloha = rozloha * 0.8 WHERE rozloha > (SELECT AVG(rozloha) FROM TPavilon);",
    checkQuery: "SELECT idPavilonu, rozloha FROM TPavilon ORDER BY idPavilonu;"
  },
  {
    id: 3,
    task: "U kolika druhů zvířat má latinské rodové jméno písmeno X/x uvnitř jména (tedy nesmí být na okraji – počáteční nebo koncové)?",
    hint: "Použijte funkci LOWER() a regulární / LIKE operátor. Hledáme něco jako '_%x%_'.",
    answer: "SELECT COUNT(*) FROM TDruh WHERE lower(rodL) LIKE '_%x%_';"
  },
  {
    id: 4,
    task: "Pro cizí klíč IdPavilonu z tabulky Tdruh_Pavilon doplňte integritní omezení, aby se při smazání odkazovaného záznamu smazal i odkazující.",
    hint: "Jde o závislost s klauzulí ON DELETE CASCADE přes ALTER TABLE. 'ALTER TABLE TDruh_Pavilon ADD CONSTRAINT ... FOREIGN KEY ...'",
    answer: "ALTER TABLE TDruh_Pavilon ADD CONSTRAINT fk_pavilon FOREIGN KEY (idPavilonu) REFERENCES TPavilon(idPavilonu) ON DELETE CASCADE;"
  },
  {
    id: 5,
    task: "Jakou celkovou rozlohu mají pavilony s osvětlením větším než 300?",
    hint: "Spočítejte SUM(rozloha) z tabulky TPavilon s patřičnou podmínkou WHERE.",
    answer: "SELECT SUM(rozloha) FROM TPavilon WHERE osvetleni > 300;"
  },
  {
    id: 6,
    task: "Vypište všechny sloupce pro výběh s pátou nejmenší rozlohou.",
    hint: "Seřaďte pomocí ORDER BY rozloha ASC a omezte výstup LIMIT 1 OFFSET 4.",
    answer: "SELECT * FROM TVybeh ORDER BY rozloha ASC LIMIT 1 OFFSET 4;"
  },
  {
    id: 7,
    task: "Vypište id neprázdných pavilonů.",
    hint: "Vyberte DISTINCT idPavilonu z tabulky TExemplar (za předpokladu, že neprázdný pavilon má aspoň jeden exemplář).",
    answer: "SELECT DISTINCT idPavilonu FROM TExemplar WHERE idPavilonu IS NOT NULL;"
  },

  // List 2
  {
    id: 8,
    task: "Z tabulky Tvybeh vymažte výběh č. 35.",
    hint: "Použijte příkaz DELETE FROM ... WHERE idVybehu = 35",
    answer: "DELETE FROM TVybeh WHERE idVybehu = 35;",
    checkQuery: "SELECT idVybehu FROM TVybeh WHERE idVybehu = 35;"
  },
  {
    id: 9,
    task: "Vytvořte příkaz(y), po jejichž provedení bude následující stav: v tabulce Texemplar přibyde sloupec 'cas' datového typu timestamp, který bude NOT NULL. Sloupec naplníte aktuálním časovým razítkem.",
    hint: "Lze vyřešit jedním příkazem ALTER TABLE s DEFAULT hodnotou: ADD COLUMN cas timestamp NOT NULL DEFAULT current_timestamp;",
    answer: "ALTER TABLE TExemplar ADD COLUMN cas TIMESTAMP NOT NULL DEFAULT current_timestamp;",
    checkQuery: "SELECT column_name, data_type, is_nullable FROM information_schema.columns WHERE table_name = 'texemplar' AND column_name = 'cas';"
  },
  {
    id: 10,
    task: "Najděte pavilon (stačí identifikátor), ve kterém může bydlet nejvíc druhů zvířat.",
    hint: "Využijte seskupení (GROUP BY idPavilonu) na tabulce TDruh_Pavilon a seřazení pomocí COUNT(*) DESC s limitem.",
    answer: "SELECT idPavilonu FROM TDruh_Pavilon GROUP BY idPavilonu ORDER BY COUNT(*) DESC LIMIT 1;"
  },
  {
    id: 11,
    task: "Pro každý druh žijící v ZOO vypište jeho latinská jména a průměrné osvětlení pavilonů, v nichž jeho exempláře aktuálně bydlí.",
    hint: "Vnitřně spojte (JOIN) tabulky TExemplar a TPavilon podle idPavilonu. Vypište z TExemplar rodL, druhL a AVG(osvetleni) ze skupiny.",
    answer: "SELECT e.rodL, e.druhL, AVG(p.osvetleni) AS prumer_osvetleni FROM TExemplar e JOIN TPavilon p ON e.idPavilonu = p.idPavilonu GROUP BY e.rodL, e.druhL;"
  },
  {
    id: 12,
    task: "Vypište pavilony (všechny sloupce) a navíc ještě sloupec se slovem 'lichy' nebo 'sudy' (BEZ DIAKRITIKY) podle toho, zda má pavilon liché nebo sudé číslo (identifikátor).",
    hint: "Přidejte vypočítaný sloupec přes klauzuli CASE WHEN idPavilonu % 2 = 0 THEN 'sudy' ELSE 'lichy' END.",
    answer: "SELECT t.*, CASE WHEN idPavilonu % 2 = 0 THEN 'sudy' ELSE 'lichy' END AS parita FROM TPavilon t;"
  },
  {
    id: 13,
    task: "Vypište průměr a směrodatnou odchylku rozlohy výběhů. Směrodatná odchylka se anglicky řekne standard deviation.",
    hint: "Pro průměr AVG(), pro odchylku STDDEV().",
    answer: "SELECT AVG(rozloha), STDDEV(rozloha) FROM TVybeh;"
  },
  {
    id: 14,
    task: "Kolik druhů zvířat může bydlet ve výbězích č. 1 až 10?",
    hint: "Potřebujete COUNT(DISTINCT ...) kvůli unikátnosti druhů, klauzuli WHERE idVybehu BETWEEN 1 AND 10 na tabulce TDruh_Vybeh.",
    answer: "SELECT COUNT(DISTINCT rodL || '-' || druhL) AS pocet FROM TDruh_Vybeh WHERE idVybehu BETWEEN 1 AND 10;"
  },

  // List 3
  {
    id: 15,
    task: "Kolik je exemplářů zvířat, jejichž latinské druhové jméno má tři písmena a uprostřed je E/e?",
    hint: "Délka znaku odpovídá _. Takže dotaz na lower() by měl hledat LIKE '_e_'.",
    answer: "SELECT COUNT(*) FROM TExemplar WHERE lower(druhL) LIKE '_e_';"
  },
  {
    id: 16,
    task: "Pro každý výběh vypište jeho číslo a kolik exemplářů zvířat v něm aktuálně bydlí (včetně případných nul), seřaďte dle čísla výběhu.",
    hint: "Použijte LEFT JOIN z TVybeh na TExemplar (TVybeh.idVybehu = TExemplar.idVybehu). Seskupte a přes COUNT(TExemplar.idExemplar) spočítejte exempláře.",
    answer: "SELECT v.idVybehu, COUNT(e.idExemplar) FROM TVybeh v LEFT JOIN TExemplar e ON v.idVybehu = e.idVybehu GROUP BY v.idVybehu ORDER BY v.idVybehu;"
  },
  {
    id: 17,
    task: "Jaký je rozdíl mezi nejvyšší a nejnižší teplotou v pavilonech?",
    hint: "Odečtěte MAX() a MIN() jako (MAX(teplota) - MIN(teplota)).",
    answer: "SELECT (MAX(teplota) - MIN(teplota)) AS rozdil FROM TPavilon;"
  },
  {
    id: 18,
    task: "K tabulce Texemplar přidejte sloupec Cas datového typu timestamp. Sloupec naplňte aktuálním datem a časem a učiňte jej not null.",
    hint: "Identické zadání jako u úkolu 9. Pokud už jste ho spouštěli dříve a máte sloupec, použijte stejnou 'ALTER TABLE' na začátek.",
    answer: "ALTER TABLE TExemplar ADD COLUMN cas2 TIMESTAMP NOT NULL DEFAULT current_timestamp;",
    checkQuery: "SELECT column_name, is_nullable FROM information_schema.columns WHERE table_name = 'texemplar' AND column_name = 'cas2';"
  },
  {
    id: 19,
    task: "Vypište obě latinská jména zvířat, která mohou bydlet v pavilonech i ve výbězích.",
    hint: "Musíte najít shodu (INTERSECT) z tabulek TDruh_Pavilon a TDruh_Vybeh, nebo použít INNER JOIN přes rodL a druhL.",
    answer: "SELECT rodL, druhL FROM TDruh_Vybeh INTERSECT SELECT rodL, druhL FROM TDruh_Pavilon;"
  },
  {
    id: 20,
    task: "Smažte všechny exempláře zvířat, které nebydlí v pavilonech s id < 20.",
    hint: "Definice zní 'nebydlí v pavilonech s id < 20'. Musíme tedy smazat ty, které nebydlí nikde (jsou venku) + ty s id >= 20. WHERE idPavilonu IS NULL OR idPavilonu >= 20.",
    answer: "DELETE FROM TExemplar WHERE idPavilonu IS NULL OR idPavilonu >= 20;",
    checkQuery: "SELECT count(*) FROM TExemplar;"
  },
  {
    id: 21,
    task: "Vypište pavilony (všechny sloupce), které mají větší rozlohu než je nejmenší rozloha výběhu oploceného pletivem.",
    hint: "Ve WHERE klauzuli pro TPavilon použijte > (SELECT MIN(rozloha) FROM TVybeh WHERE oploceni = 'pletivo').",
    answer: "SELECT * FROM TPavilon WHERE rozloha > (SELECT MIN(rozloha) FROM TVybeh WHERE oploceni = 'pletivo');"
  },

  // List 4
  {
    id: 22,
    task: "U exemplářů zvířat upravte jejich druhová jména tak, aby bylo první písmeno velké.",
    hint: "Pro velká první písmena použijte INITCAP(druhL).",
    answer: "UPDATE TExemplar SET druhL = INITCAP(druhL);",
    checkQuery: "SELECT druhL FROM TExemplar;"
  },
  {
    id: 23,
    task: "Vytvořte pohled PavilonyOsvetleni, který v prvním sloupci bude mít id pavilonu a v dalším sloupci slovo 'nizky' pro osvětlení mezi 0 a 50, slovo 'stredni' pro osvětlení mezi 50 a 200, a jinak slovo 'vysoky' (BEZ DIAKRITIKY).",
    hint: "Složte přes CREATE VIEW ... AS SELECT ...",
    answer: "CREATE VIEW PavilonyOsvetleni AS SELECT idPavilonu, CASE WHEN osvetleni BETWEEN 0 AND 50 THEN 'nizky' WHEN osvetleni BETWEEN 51 AND 200 THEN 'stredni' ELSE 'vysoky' END AS hodnoceni FROM TPavilon;",
    checkQuery: "SELECT * FROM PavilonyOsvetleni LIMIT 5;"
  },
  {
    id: 24,
    task: "Vypište id výběhů, v nichž nemůže bydlet žádný zvířecí druh, jehož druhové latinské jméno je 'canadensis'.",
    hint: "Hledáme výběhy (idVybehu) z TVybeh, ke kterým neexistuje vazba v TDruh_Vybeh, kde druhL = 'canadensis'. Lze přes EXCEPT nebo NOT IN.",
    answer: "SELECT idVybehu FROM TVybeh EXCEPT SELECT idVybehu FROM TDruh_Vybeh WHERE druhL = 'canadensis';"
  },
  {
    id: 25,
    task: "Vypište česká rodová jména, pro která existuje víc různých latinských rodových jmen.",
    hint: "Seskupte (GROUP BY) podle rodC a zajímejte se jen o ta COUNT(DISTINCT rodL) > 1 pomocí klauzule HAVING.",
    answer: "SELECT rodC FROM TDruh GROUP BY rodC HAVING COUNT(DISTINCT rodL) > 1;"
  },
  {
    id: 26,
    task: "Kolik je druhů zvířat, jejichž latinské rodové jméno nekončí na 'us'?",
    hint: "Použijte LIKE se znakem % a negaci NOT.",
    answer: "SELECT COUNT(*) FROM TDruh WHERE lower(rodL) NOT LIKE '%us';"
  },
  {
    id: 27,
    task: "Vypište pavilony (všechny sloupce), které mají menší rozlohu než nejmenší výběh.",
    hint: "Porovnejte rozlohu se subčítačem SELECT MIN(rozloha) FROM TVybeh.",
    answer: "SELECT * FROM TPavilon WHERE rozloha < (SELECT MIN(rozloha) FROM TVybeh);"
  },
  {
    id: 28,
    task: "Kolik je výběhů oplocených betonem?",
    hint: "Spusťte počítadlo WHERE oploceni = 'beton'.",
    answer: "SELECT COUNT(*) FROM TVybeh WHERE oploceni = 'beton';"
  },

  // List 5
  {
    id: 29,
    task: "Jakou průměrnou rozlohu mají výběhy oplocené dřevem?",
    hint: "Průměr s WHERE oploceni = 'drevo'.",
    answer: "SELECT AVG(rozloha) FROM TVybeh WHERE oploceni = 'drevo';"
  },
  {
    id: 30,
    task: "Kolik druhů zvířat má stejné rodové a druhové latinské jméno? (pozor na velká a malá písmena)",
    hint: "Porovnejte sloupce rodL a druhL, např. WHERE lower(rodL) = lower(druhL).",
    answer: "SELECT COUNT(*) FROM TDruh WHERE lower(rodL) = lower(druhL);"
  },
  {
    id: 31,
    task: "Vypište id prázdných výběhů.",
    hint: "To znamená z TVybeh taková ID, která nejsou v tabulce TExemplar jako přiřazená (idVybehu is not null v TExemplar). EXCEPT.",
    answer: "SELECT idVybehu FROM TVybeh EXCEPT SELECT idVybehu FROM TExemplar WHERE idVybehu IS NOT NULL;"
  },
  {
    id: 32,
    task: "Vypište všechny sloupce pro pavilon s největší rozlohou.",
    hint: "Seřaďte podle rozlohy sestupně (DESC) a omezte výstup (LIMIT 1).",
    answer: "SELECT * FROM TPavilon ORDER BY rozloha DESC LIMIT 1;"
  },
  {
    id: 33,
    task: "Vypište první písmena latinských rodových jmen a u každého, kolikrát se vyskytuje v databázi druhů. Seřaďte podle abecedy.",
    hint: "Použijte funkci SUBSTRING() pro první písmeno nebo LEFT(), GROUP BY toto písmeno a nakonec ORDER BY.",
    answer: "SELECT SUBSTRING(rodL FROM 1 FOR 1) AS prvni, COUNT(*) FROM TDruh GROUP BY SUBSTRING(rodL FROM 1 FOR 1) ORDER BY prvni;"
  },
  {
    id: 34,
    task: "Ke sloupci rozloha v tabulce Tvybeh dodefinujte integritní omezení, že rozloha musí být menší než 8000 a patřičně upravte hodnoty ve sloupci.",
    hint: "Budete potřebovat dva dotazy - nejprve UPDATE pro ořezání rozlohy, poté dodatečný ALTER TABLE ADD CONSTRAINT CHECK (rozloha < 8000);",
    answer: "UPDATE TVybeh SET rozloha = 7999 WHERE rozloha >= 8000; ALTER TABLE TVybeh ADD CONSTRAINT rozloha_omezeni CHECK (rozloha < 8000);",
    checkQuery: "SELECT constraint_name FROM information_schema.constraint_column_usage WHERE table_name = 'tvybeh' LIMIT 1;"
  },
  {
    id: 35,
    task: "Smažte exempláře zvířat, jejichž latinské rodové jméno začíná i končí na A.",
    hint: "Odmažte přes (lower(rodL) LIKE 'a%a').",
    answer: "DELETE FROM TExemplar WHERE lower(rodL) LIKE 'a%a';",
    checkQuery: "SELECT COUNT(*) FROM TExemplar;"
  }
];
