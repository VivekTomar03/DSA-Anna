# Tech-DSA: Product Requirements Document

v0.3 · 23 December 2026 · tech stack approved, build chal raha hai. v0.3 me juda: apna question bank (folders)

## 1. Product ek line me

DSA interview practice platform: student pehle question apne words me samjhata hai, khud dry run karta hai, phir code likhta hai. "AI Anna" teacher ki tarah hint deta hai, poora solution kabhi nahi. **AI optional hai:** bina kisi API key ke bhi poora flow chalta hai.

## 2. Problem

- Atakte hi student solution dekh leta hai. Question yaad ho jaata hai, sochna nahi aata.
- Interview me approach samjhana aur dry run karna padta hai, jabki practice aksar sirf code likhne ki hoti hai.
- Aam AI chatbot maangne pe seedha poora code de deta hai.

## 3. Goals aur non-goals

**Goals**
- Student pehle samjhe, khud dry run kare, phir code likhe.
- Solution dekhe bina atke hue point se nikal sake.
- Top 20 must-solve JS, Python aur Java me poora chale.
- AI na ho ya fail ho jaaye, tab bhi koi step block na ho.
- UI premium lage: saaf typography, light aur dark dono, har jagah (editor aur whiteboard me bhi).

**Non-goals (abhi):** contests, leaderboard, discussion forum, C++ ya aur languages, mobile app, payments, LeetCode se scraping, vector database.

## 4. Users

| User | Zarurat |
|---|---|
| Student / fresher | campus placement ki tayari, basics se |
| Working professional | job switch, kam time me important questions |

Levels: beginner, intermediate, advanced.

## 5. Core rules

1. AI Anna poora solution kabhi nahi deta.
2. Pass/fail test cases decide karte hain, AI nahi.
3. Pehle soch, phir code.
4. AI optional hai. Har AI step ka bina-AI version hai.
5. API key user ki apni hai, encrypted save hoti hai, wapas browser ko kabhi nahi bheji jaati.
6. Jo AI output dobara kaam aa sakta hai wo DB me save hota hai (token bachane ke liye).

## 6. User flows

- **Onboarding:** signup → dashboard. Profile aur resume baad me bhi bhar sakte hain.
- **AI setup (optional):** Settings → provider chuno (Gemini, Groq, OpenAI, Claude) → API key daalo → models load → save.
- **Practice:** question → Understand (samjhao) → Dry run → Code → Submit → Review.
- **Mock test:** 5 questions, timer, hints band → report.
- **Apna bank:** My folders → folder banao → question paste karo → tests verify → folder me judta hai → wahi practice flow.

## 7. Features

### 7.1 Account aur profile
- Email + password signup/login.
- Profile: naam, experience, preferred language, level. Resume PDF upload (optional).
- Resume se text nikalta hai, email aur phone hata diye jaate hain, phir chhota summary banta hai (AI se, ya AI na ho toh form aur keywords se). Summary student edit kar sakta hai. Resume file save nahi hoti.
- Level student ka apna choice hai. AI sirf suggest karta hai.

### 7.2 Question bank
- 150 questions: Top 20, Top 50, Top 150. Filters: bank, topic, difficulty, status, search.
- Jinka content abhi nahi hai wo "soon" dikhte hain.

### 7.3 Understand (samjhao)
| Bina AI | AI ke saath |
|---|---|
| Student likhta hai, phir edge case checklist se khud check karta hai | AI batata hai samajh sahi / adhoori / galat hai. Approach nahi batata. 2 galat koshish ke baad question samjha ke aage badhne deta hai |

- "Explain" tab: question ka aasaan explanation (bina AI bhi, pehle se likha hua). AI ho toh level ke hisaab se.
- Mic se bolkar likhne ka option (jahan browser support kare).

### 7.4 Dry run
- Student ek example pe khud dry run karta hai: **draw** (whiteboard), **text**, ya **notebook photo**.
- Bina AI: submit ke baad expected output dikhta hai, student apna jawab milata hai.
- AI ke saath: AI batata hai kis step pe galti hai. Approach hi galat ho toh ek aisa input deta hai jahan wo fail ho.
- Code editor dry run **submit** hone pe khulta hai. Sahi hona zaruri nahi.
- Photo upload se pehle browser me chhoti hoti hai. Photo save nahi hoti, sirf feedback.

### 7.5 Code editor, Run aur Submit
- Monaco editor (light/dark), JS / Python / Java, starter code, autosave, reset.
- Run = example cases. Submit = saare test cases.
- Fail hone pe pehla failing case dikhta hai. Baaki hidden cases browser tak nahi jaate.
- Console output aur compile error line number ke saath.

### 7.6 AI Anna hints

| Level | Bina AI | AI ke saath |
|---|---|---|
| 1 | likha hua ishara | code dekh ke ishara |
| 2 | approach ka idea | approach ka idea, aapke code ke hisaab se |
| 3 | example se samjhana | aapke atke hue step pe example |
| 4 | ek line code | ek line code + samjhana |

- Ek baar me ek level. Level server pe track hota hai.
- AI ke saath apna doubt bhi pooch sakte hain (usi level ke andar jawab).
- Read aloud button (browser voice).

### 7.7 AI settings (bring your own key)
- Providers: Google Gemini, Groq, OpenAI (GPT), Anthropic Claude.
- Model list provider se live aati hai, isliye naye models apne aap dikhte hain.
- Key AES-256-GCM se encrypt hoti hai. Screen pe sirf aakhri 4 characters.
- Key hata sakte hain. AI "off" bhi kar sakte hain.
- Tutor language: Hinglish (default) ya English.
- Galat key, quota khatam, ya model photo na padh sake: saaf message, aur flow bina-AI mode me chalta rehta hai.

### 7.8 Progress aur badges
- Dashboard: solved count, difficulty aur topic wise progress, streak, agla question.
- Badges: 1, 5, 10 solved, poora Top 20, bina hint 3 solve, 3 aur 7 din streak.

### 7.9 Mock test
- 5 ready questions, level ke hisaab se mix, 60 ya 90 minute.
- Hints, samjhao aur dry run band. End me report: kaunsa pass, kitne test, kitna time.

### 7.10 Review
- Pass hone ke baad target time/space complexity dikhti hai. AI ho toh aapke code pe chhota review, bina code likhe.

### 7.11 My folders (apna question bank)
- Student kitne bhi folders bana sakta hai (jaise "Amazon prep"). Ek naam ka ek hi folder.
- Folder me do tarah se question aate hain: built-in 150 me se, ya apna question paste karke.
- **Ek baar me ek question.** Paste me ek se zyada question hon toh add nahi hota.
- **AI ke saath:** AI question samajh ke title, statement, constraints, function signature, examples, edge case test cases, 4 hints, explanation aur apna solution banata hai. Server us solution ko chala ke test cases check karta hai; jo match nahi karte wo hata diye jaate hain. **Solution student ko kabhi nahi dikhta.**
- **Bina AI:** student khud title aur statement likhta hai, chahe toh function signature aur test cases bhi. Test cases na hon toh auto-check nahi hota, baaki flow (samjhao, dry run, code) wahi rehta hai.
- **Duplicate nahi:** naya question aapke saare folders aur built-in 150 se match kiya jaata hai (title aur text se; AI ho toh meaning se bhi). Match mile toh naya nahi banta, purana wala hi folder me jod sakte hain. Ek folder me ek question do baar nahi aata.
- Custom questions private hain (sirf banane wale ko dikhte hain). Badges sirf built-in questions pe gine jaate hain, custom solved alag dikhte hain.

## 8. UI requirements
- Premium, tool jaisa look. Generic "AI-generated" design nahi (purple gradient, emoji, har jagah same card).
- Light aur dark theme: app, editor, whiteboard, forms, sab jagah. Choice yaad rehti hai.
- Desktop pe workspace 3 resizable panels. Chhoti screen pe ek column.
- Keyboard: `Ctrl+Enter` run, `Ctrl+Shift+Enter` submit.
- Focus visible, contrast readable.

## 9. AI design

| AI call | Kya bhejte hain | Save |
|---|---|---|
| Profile summary | redacted resume text + form | profile me |
| Explain | question, level, language | user ke liye cache |
| Understand check | question, student ka jawab | attempt me |
| Dry run check | question, input, expected output, dry run | attempt me |
| Hint | question, code, failing test, level, pichhle hints | attempt me |
| Review | question, pass hua code | attempt me |
| Question import | paste kiya text, maujooda titles (duplicate ke liye) | custom question me |

**Guardrails**
- Hint, samjhao aur dry run ke prompt me koi reference solution nahi jaata. Built-in questions ke solution DB me hain hi nahi.
- Custom question ka AI-banaya solution sirf server pe rehta hai (test verify karne ke liye), browser ko kabhi nahi jaata.
- Wo solution chalane se pehle check hota hai (`require`, `import`, `process`, `eval` jaisi cheezein mana) aur user code wale runner me hi chalta hai.
- Har reply server pe check hota hai: level 1 se 3 me code nahi, level 4 me max 1 line. Zyada ho toh dobara generate, phir bhi ho toh likha hua hint dikhta hai.
- Student ka text aur photo "data" maana jaata hai, instructions nahi.
- Text aur photo ki size limit, aur har user ki daily AI call limit.

**Note:** key user ki apni hai, toh wo ChatGPT pe seedha bhi solution maang sakta hai. Guardrail seekhne me madad ke liye hai, security ke liye nahi.

## 10. Tech stack

| Cheez | Choice |
|---|---|
| Frontend + API | Next.js (TypeScript), React |
| Database | MongoDB Atlas. `MONGODB_URI` na ho toh local file (setup ke bina chalane ke liye) |
| Editor | Monaco |
| Whiteboard | Excalidraw |
| Auth | email + password, signed httpOnly cookie. Google login baad me |
| AI | Claude official SDK; Gemini, Groq, OpenAI REST APIs |
| Code run | development me local (aapke computer ka Node, Python, Java). Public server pe Judge0 |
| Resume | unpdf se text |
| Tests | Playwright (system Chrome) |

Judge0 sirf Linux pe supported hai. Local runner sirf development ke liye hai: ye user ka code server machine pe chalata hai, isliye public server pe band rehta hai.

## 11. Data

| Collection | Kya rakhta hai |
|---|---|
| `users` | email, password hash, profile, `profileSummary`, AI settings (encrypted keys) |
| `attempts` | user, question, code, samjhao, dry run, hints, solved |
| `mocks` | mock test aur uske results |
| `cache` | AI explanations, daily usage |
| `questions` | seed script se (150, Top 20 content ke saath) |
| `customQuestions` | user ke apne questions, tests, hints (private) |
| `folders` | user ke folders aur unke questions |

## 12. Security aur privacy
- Password scrypt hash. API keys encrypted. `APP_SECRET` production me zaruri.
- State badalne wale requests pe origin check.
- Hidden test cases client ko nahi bheje jaate.
- Resume file save nahi hoti; contact details AI ko nahi bheje jaate.

## 13. Success metrics
- Kitne attempts me dry run submit hua
- Kitne questions level 4 hint ke bina solve hue
- 7 din baad kitne users wapas aaye
- AI guardrail test me leak: 0

## 14. Build plan

| Step | Kya | Status |
|---|---|---|
| 1 | Setup, login, theme, question bank | ho gaya (150 me se 20 ke tests) |
| 2 | Workspace: editor, run/submit, samjhao, dry run, hints (bina AI) | ho gaya |
| 3 | AI providers, guardrails, settings | ho gaya (asli AI key se test baaki) |
| 4 | Profile, dashboard, badges, mock test | ho gaya |
| 4b | My folders aur custom questions | ho gaya (asli AI key se test baaki) |
| 5 | Baaki 130 questions ka content, revision, study plan, Google login, Judge0 deploy | baad me |

## 15. Risks

| Risk | Bachav |
|---|---|
| AI solution leak kare | server check, fallback hint, tests |
| AI photo galat padhe | editor submit pe khule, dobara photo, text option |
| Local code runner ka misuse | dev server sirf 127.0.0.1 pe, production me band |
| Provider API badle | model list live, saare calls ek jagah (`src/lib/ai`) |
| Test case galat | seed script reference answer se check karta hai |

## 16. Decisions

| Sawaal | Decision |
|---|---|
| Stack | approved (Next.js, TypeScript, MongoDB) |
| AI | user ki apni key: Gemini, Groq, OpenAI, Claude. AI optional |
| Tutor language | Hinglish default, English option |
| Dry run skip | nahi |
| Public launch kab | open (pehle local/beta) |
| Custom question bina AI | manual entry, test cases optional |
| Custom questions aur badges | badges me nahi gine jaate |
