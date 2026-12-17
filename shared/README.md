# Demo catalog

topics.json is ordered. The first keyword match wins, so keep minimax ahead of Python. The quick list references three keys in traversal order. The full path uses all five modules from the selected JSON file. The optional bonus.json lesson branches from Python control flow.

To add a subject, add its reviewed JSON, register its prompt and keys in topics.json and import its file into the catalog in src/worlds/generate.ts and tests/demo.mjs. Python reads the catalog automatically. Update the topic hints on Home and the server error message. Test both path lengths.

Use unique lowercase keys. Quiz answers are zero-based. Minimax takes four integers from −9 to 9 in left-pair, right-pair order. New templates require both validators and an entry in src/modules/registry.ts. Existing saves retain their content.
