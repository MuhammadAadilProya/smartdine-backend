# SmartDine backend — poora, v3 ke saath

Yeh **mukammal backend** hai. Purana folder jahan tha, wahan yeh poora folder
rakh do — file-by-file paste karne ki zaroorat nahi.

Andar kya hai: sizes (variants), add-ons, description bullets, calories,
WhatsApp alert, analytics, QR, auth — sab.

---

## 1. Folder rakho

Purane `smartdine-backend` ki jagah yeh folder. Agar purana adhoora bacha hai
to usay kahin aur rakh do (mita mat dena, `.env` wahan ho sakti hai).

## 2. `.env` banao

`.env.example` ko copy karke `.env` bana lo, phir values bharo:

```
MONGO_URI=
JWT_SECRET=
CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

CALLMEBOT_APIKEY=
```

**`MONGO_URI` poori copy karna** — Atlas ka string `.mongodb.net/...` pe
khatam hota hai. Adha paste hua to `querySrv ENOTFOUND` aata hai.

Cloudinary ki values Render ke dashboard pe bhi mojood hain, agar wahan se
leni hon.

## 3. Install aur chalao

```bash
npm install
npm run dev
```

Dikhna chahiye:

```
MongoDB connected: cluster0-xxxxx.mongodb.net
Server running on port 5000
```

## 4. Database

Tumhara MongoDB Atlas ka data **ud nahi hai** — woh cloud pe hai, laptop pe
nahi. Items, orders, admin user sab wahin honge.

Purane items pe nayi cheezein (bullets, sizes, add-ons) daalne ke liye:

```bash
node seed.js --update
```

Yeh naam, price aur photos nahi chhuta — sirf description, calories, sizes
aur add-ons likhta hai.

Database bhi khaali ho to:

```bash
node seed.js
```

Admin user bhi gaya ho to woh dobara banana padega — `POST /api/auth/register`
`protect` ke peeche hai, isliye ek dafa woh line hata kar user banao, phir
wapas laga do.

---

## FILES

```
server.js                 Express app, saare routes mount
seed.js                   21 items, sizes, add-ons, bullets, calories
package.json              dependencies
.env.example              template
.gitignore                node_modules aur .env bahar

config/
  db.js                   MongoDB connection
  cloudinary.js           photo upload (lazy config)
  whatsappApi.js          Meta Cloud API settings

models/
  User.js                 admin + password hashing
  Category.js
  MenuItem.js             variants + addons + nutrition
  Order.js                variantLabel + addons per line
  Restaurant.js           settings + whatsappNumber

middlewares/
  authMiddleware.js       protect
  validate.js             express-validator ka natija
  uploadMiddleware.js     multer, memory storage

controllers/
  authController.js
  categoryController.js
  menuItemController.js   CRUD + photo upload
  orderController.js      price server se — tampering band
  qrController.js
  restaurantController.js public + admin settings
  analyticsController.js

routes/
  authRoutes.js
  categoryRoutes.js
  menuItemRoutes.js
  orderRoutes.js
  qrRoutes.js
  analyticsRoutes.js
  restaurantRoutes.js
```

---

## JO CHECK KAR LIYA

- Saare 29 files ka syntax
- Har import apni jagah resolve hota hai
- Saare modules asal mein load hote hain (packages install karke)
- Server uthta hai, routes mount hote hain
- Token ke baghair admin routes 401 dete hain
- Validators ghalat request rok dete hain
- `multer` 2.x pe le aaya — purana 1.x critical vulnerability rakhta tha

Baqi 2 moderate vulnerabilities `nodemon` mein hain. Woh dev dependency hai,
production pe nahi jati.

---

## FRONTEND

Frontend `smartdine-v3.zip` mein hai — 18 files. Agar woh bhi gaya ho to batao.
