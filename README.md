# luckyseven
Gym Management Website
Lucky Seven Gym — Database & Web Management System (ITEC 315 D3) 

Project Overview 

Lucky Seven Gym is a database web application designed to manage gym memberships, member accounts, personal training sessions, fitness class schedules, class enrollments, staff roles, and equipment maintenance. 

Why SQLite? 

Gym operations rely on structured, relational records, such as linking members to membership tiers, trainers to scheduled classes, and class enrollments to capacity limits. SQLite provides relational integrity with (`PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, and `CHECK` constraints) in a self-contained database file (gym.db) that connects directly to our Node.js/Express backend. 

 

Repository Structure 

gym.db — Populated SQLite database 

server.js & `package.json` — Node.js + Express backend server connecting the frontend to `gym.db`. 

public — Frontend webpages: 

index.html — Home page 

memberships.html — Membership plans & pricing 

account.html — New member account creation, sign-in, and plan purchasing 

classes.html — Weekly class schedule, coaches, and self-enrollment 

admin.html — Staff portal for managing class enrollments and viewing the live directory 

 

Website Setup & Run Instructions 

Option A: Run in Browser via GitHub Codespaces (No Local Installs Required) 

Click the green `<> Code` button at the top of this repository. 

Select the Codespaces tab and click Create codespace on main. 

Once the terminal loads in your browser, run: 

npm install 

node server.js 

 

Click Open in Browser when prompted for port `3000`. 

Option B: Run Locally on Your Computer 

Ensure Node.js (LTS) is installed (`https://nodejs.org`). 

Clone or download this repository and open the folder in a terminal. 

Install dependencies and start the server: 

npm install 

node server.js 

Open `http://localhost:3000` in your web browser. 

Key Database Features to Test 

Create Account & Purchase Plan (`account.html`): Registers a new user (`INSERT INTO Member`) with a unique email and active membership plan. 

Upgrade / Reactivate Membership (`account.html`): Sign in with an existing email (e.g., `fistname@email.com`, who starts as `Inactive`) and purchase a plan (`UPDATE Member`) to reactivate their status. 

Business Rule Enforcement (`classes.html` & `admin.html`): Attempting to enroll an `Inactive` or `Suspended` member, enroll in a full class, or double-book a class triggers a database/business-rule validation error. 

 

Team Members & GitHub Profiles 

Emmanuel Addo — https://github.com/eoaddo 

Manny Powell — https://github.com/mpowell28 

Daniel Odukwu — https://github.com/dannyinhisbag 

 

Team Contributions 

Emmanuel Addo 
Manny Powell 
Daniel Odukwu 

 

 

 
