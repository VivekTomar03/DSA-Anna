# Tech-DSA: developer notes

Product requirements [PRD.md](PRD.md) me hain. Yahan sirf chalane ke notes hain.

## Questions seed karna

```powershell
cd D:\GALIFIC\Tech-DSA
node scripts/seed.mjs                     # test cases check + data/questions.seed.json

npm install mongodb                       # sirf DB me daalne ke liye
$env:MONGODB_URI = "mongodb://127.0.0.1:27017"   # ya Atlas connection string
node scripts/seed.mjs
```

## Test case format (code runner banate waqt)

- `input` function ke arguments ki list hai.
- Linked list ek normal array hai: `[1,2,3]`.
- Tree level-order array hai, missing child `null`.
- `harnessOnly` param (cycle ka `pos`) sirf list banane ke liye hai, student ke function ko nahi milta.
- `compare`: `exact`, `unordered` (bahar ka order ignore), `unordered-nested` (andar ka order bhi ignore).
