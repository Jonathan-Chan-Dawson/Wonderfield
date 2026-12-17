# Proposed PostgreSQL design

No migration has been applied. Place reviewed numbered SQL under database/migrations. Test locally with two owners before enabling any remote access.

Use UUID primary keys and created_at and updated_at timestamptz columns. A foreign key points to an existing row. A composite foreign key checks a pair together.

| Table | Purpose and constraints |
|---|---|
| profiles | One row per auth user, id references auth.users |
| folders | Optional grouping, owner_id references profiles, unique (owner_id,id) |
| worlds | Owner, prompt, objective, title, difficulty and viewport. Composite folder reference includes owner. Index (owner_id,updated_at) |
| modules | world_id references worlds, unique (world_id,id) and (world_id,key), type, validated config JSONB, x and y |
| connections | Both (world_id,source) and (world_id,target) reference modules. Check distinct endpoints and allowed relationships. Unique world, source, target and relationship |
| module_progress | Unique (user_id,module_id), validated state JSONB, completion time |
| attempts | User and module foreign keys, answers and score checked between zero and question count. Index by module and time |
| generation_events | Owner, world, status and latency for diagnostics. Omit secrets and raw attachments |

Enable RLS on every table. Require auth.uid() to match ownership on reads and writes, including WITH CHECK. Resolve child ownership through worlds. Check both learner identity and module access for progress and attempts. Index foreign keys. Review cascade rules and test cross-world link rejection before release.
