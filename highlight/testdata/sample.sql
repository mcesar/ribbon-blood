-- note
SELECT a.id, count(*) AS n FROM "t" a WHERE a.x = 'it' AND a.y IS NOT NULL
/* block */ ORDER BY n
