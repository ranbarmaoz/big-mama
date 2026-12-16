# ביג מאמא

אתר לספר "ביג מאמא - תמיכה וחיבור לכוחות החיים בלידה" מאת ד"ר גילי חכימה קוניאק.

## מבנה

```
index.html        העמוד
css/style.css     עיצוב
js/main.js        אינטראקציות, גלילה וחלונות
js/hero3d.js      הרקע התלת-ממדי (three.js)
assets/img/       תמונות
robots.txt        חסום לאינדוקס עד ההשקה
```

## הרצה מקומית

```
python3 -m http.server 8000
```

ואז לפתוח http://localhost:8000

## לפני השקה

- robots.txt: לפתוח לאינדוקס
- index.html: להחליף `noindex, nofollow` ב-`index, follow`, ולהוסיף canonical ו-og:image לדומיין
- להחליף את חלון "כתבי לגילי" בכתובת מייל אמיתית

---

© Ran Bar Maoz. כל הזכויות שמורות.
