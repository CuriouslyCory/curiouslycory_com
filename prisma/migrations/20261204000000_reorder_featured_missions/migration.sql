-- Curate the homepage "Featured Missions" grid, which shows the first four
-- published projects by "order" ascending (see projects.getShowcase):
--   0 CareerCraft.studio, 1 Infinite Docs, 2 my-skills, 3 Dust Bunny
-- Morse Bot and Dossier previously held 2 and 3; they move to 4 and 5 so no
-- two projects share an "order" value (ties would make the grid order
-- nondeterministic). Every other project keeps its existing order (10+).
--
-- "featured" is set to match the grid so the flag reflects what the homepage
-- actually shows.
--
-- Rows are matched by title, the same key prisma/seed.ts upserts on. On a
-- fresh database these statements update nothing and the seed supplies the
-- same values.
UPDATE "Project" AS p
SET "order" = v.new_order,
    "featured" = v.featured,
    "updatedAt" = CURRENT_TIMESTAMP
FROM (VALUES
    ('CareerCraft.studio',          0, true),
    ('Infinite Docs',               1, true),
    ('my-skills',                   2, true),
    ('Dust Bunny',                  3, true),
    ('Morse Bot',                   4, false),
    ('Dossier',                     5, false),
    ('Gemini Fastify Telegram Bot', 20, false)
) AS v(title, new_order, featured)
WHERE p."title" = v.title;
