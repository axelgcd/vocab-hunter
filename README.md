## Prerequisites:
1. expo go app on your mobile device
2. nodeJs 
3. a `.env` file at the root (copy `.env.example`); `OPENROUTER_API_KEY` from https://openrouter.ai/keys is needed for "Add words from images"


## How to run:
1. run "npm i" at the root of the project
2. run "expo start"
3. scan qr code with expo go app (phone might have to be cable connected if not on the same wifi)

read expo doc if any issues

## Project structure:
1. No real backend yet (Next step is to gather supabase calls properly in dedicated backend)
2. We use supabase from front end for all the CRUD (Create, Read, Update, Delete) operations. 
3. Supabase is an open source Firebase alternative, operates postgresSql DB, auth service storage and instant API.
4. Each tab of the bottom navbar is a stack, add the new screen to the intended tab in src/navigation 
5. Each screen is a new file, screens are grouped by feature, create the new screen in the correct folder at src/screens
6. If an object inside a screen is to be reused or quite big save it as a component and import it in the page that needs it
7. Use tailwind classes for styles 

## Project management 
1. Kanban and backlog on Notion: https://www.notion.so/0314922b7276406eaeeb298fc4614e49?v=63e579ddc15a4f71b987b9fc5fa38c6a&pvs=4
2. Mooc ups on figma (But I lost it so I need to redo it lol, might take a while before I find the motivation to do it)
3. Github, how to do =>
- git status (check if there is local changes, if none just proceed, else if you want to keep changes checkout to new branch and commit there then proceed else git stash then checkout main again and pull then from previous branch rebase and résolve conflicts)
- git pull (get last modification)
- git checkout -b branch-name (name as follow: fix--name-of-fix or feat--name-of-feat)
- git add . (replace . with something else if you want to select specific files)
- git commit -m "name of commit"
- git push 
- on github create pull request on github and name pull request like (fix: description of fix or feat: description of feat) 
- Keep PR pretty small the help reviewers please (Yes you can have more than one PR per ticket)


## Product 
Learning vocabulary app:
Create playlists of words and train your knowledge on it whatever language it is. 
For now the only training you can do is by writting the translated word. 
Share the playlist to your friends through a code and learn together. 

## Next plans:
1. Add different ways of testing yourself (Flash cards, mcqs, sentence with missing words...)
2. Classrooms for tutors to share their content with student easily 
3. Live quizzs for teacher to give a test to a whole classroom 

