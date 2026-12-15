# Setting up the admin and the database

The shop works without any of this, with its built-in products. Do these steps once to run the shop from the admin at
`/admin`: products, prices, stock, orders, coupons, reviews, messages and the wording of the pages.

You need three free accounts: **GitHub** (you have it), **Vercel** (you have it) and **Firebase**. **Cloudinary** is
optional and only needed to upload your own product photos.

Never paste a key into a chat, a file in the project or a message. Keys go only into Vercel's Environment Variables
page.

## 1. The database (Firebase)

1. Go to <https://console.firebase.google.com> and sign in with a Google account.
2. **Create a project.** Name it anything, for example `organic-spices`. You can turn Google Analytics off.
3. In the left menu open **Build, Firestore Database** and press **Create database**.
   - Choose **Start in production mode**.
   - Choose the location nearest your customers, for example `asia-south1` (Mumbai). It cannot be changed later.
4. Open **Rules** at the top of Firestore and set them to the following, then **Publish**. This blocks every browser
   from reading or writing the data directly. Only the shop's own server can, using the key in step 2.

   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} {
         allow read, write: if false;
       }
     }
   }
   ```

## 2. The key that lets the shop use the database

1. In Firebase press the gear next to **Project Overview**, then **Project settings**, then **Service accounts**.
2. Press **Generate new private key**, then **Generate key**. A `.json` file downloads. Keep it private.
3. Open that file in a text editor and copy **everything** in it.

> **No key allowed?** Some companies block keys. Google then says *"Key creation is not allowed on this service account"*
> (the policy is `iam.disableServiceAccountKeyCreation`). You do not need a key: skip this step and use
> **"Connect without a key"** at the end of this guide. It is also the safer way.

## 3. The admin sign in

Choose the email and password you will use to sign in at `/admin`. The password must have at least 10 characters.
Use one you use nowhere else.

## 4. Photo uploads (optional, Cloudinary)

1. Sign up at <https://cloudinary.com> (free plan).
2. Open **Settings**, then **API Keys**, and copy the **API environment variable**. It looks like
   `cloudinary://123456:abcdef@yourcloud`.

Add it to Vercel **before** the deploy you use for the first import. The shop reads the Cloudinary account name when it
is built, so a deploy after adding `CLOUDINARY_URL` is needed (the admin panel tells you if this step was missed).

## 5. Put the settings into Vercel

1. In Vercel open the project, then **Settings, Environment Variables**.
2. Add these (leave the environment set to Production, Preview and Development):

   | Name | Value |
   | --- | --- |
   | `FIREBASE_SERVICE_ACCOUNT` | everything from the `.json` file in step 2 |
   | `ADMIN_EMAIL` | your admin email |
   | `ADMIN_PASSWORD` | your admin password |
   | `CLOUDINARY_URL` | the Cloudinary line from step 4 (optional) |

3. Go to **Deployments**, open the three dots on the latest one and press **Redeploy**.

## 6. First sign in

1. Open `https://your-site/admin` and sign in.
2. On **Overview** press **Import everything** once. This does three things:
   - copies the built-in products, shelves, collections and a few coupons into the database,
   - saves the page wording (home, about, delivery, returns and so on) so you can edit it,
   - moves every product, shelf and collection picture to your Cloudinary account (about 200 pictures, a few minutes;
     the bar shows progress). Without `CLOUDINARY_URL` the first two still run and the pictures stay on the site.

   The shop looks the same after the import. Running it again never overwrites what you changed, and the picture step
   only moves what is still missing, so it is safe to press again if it stops half way. Cloudinary downloads each picture
   from your public site address, so the site must be reachable on the internet (not behind a Vercel login).
3. Open **Stock** and enter how many of each size you really have. Each size starts at 50 as a sample.
4. Open **Settings** and add your email, phone, WhatsApp number and delivery charges.

**Sign out** signs you out on every device at once. Changing `ADMIN_PASSWORD` also signs everyone out.

When prices, products and wording are all real, switch off **Preview mode** in Settings. Until then the shop shows
"prices are examples" notices and asks search engines not to list it.

## Connect without a key (keyless)

Instead of a key file, Vercel vouches for the shop with a short-lived token (valid for one hour) that it signs for this one
project. Google trusts that token and lets the shop act as the Firebase service account. Nothing secret is stored and nothing
needs rotating. It is free and needs **Owner** access to the Google Cloud project. Use it **instead of** step 2, and use
`FIREBASE_WIF_...` instead of `FIREBASE_SERVICE_ACCOUNT` in step 5.

**1. Vercel.** Open the project, then **Settings, Security**, and check that **Secure Backend Access with OIDC Federation** is on
with **Issuer Mode: Team**. Your team name is in the address of the project: `vercel.com/TEAM/PROJECT`.

**2. Google Cloud.** Open
`https://console.cloud.google.com/iam-admin/workload-identity-pools?project=YOUR-FIREBASE-PROJECT-ID`.

1. Press **Get started** if asked (Google switches on a few APIs, free).
2. **Create a pool:** name `Vercel` (its ID becomes `vercel`).
3. **Add a provider:** OpenID Connect (OIDC), name `Vercel` (ID `vercel`), Issuer URL `https://oidc.vercel.com/TEAM`,
   allowed audience `https://vercel.com/TEAM`.
4. **Attributes:** map `google.subject` to `assertion.sub`. Add the attribute condition
   `assertion.sub.startsWith('owner:TEAM:project:PROJECT:environment:')` and save.
5. Open the pool, then **Grant access**, then **Grant access using service account impersonation**. Choose the service account
   whose name starts with `firebase-adminsdk`, attribute name `subject`, and the value
   `owner:TEAM:project:PROJECT:environment:production`. Save. Do it once more with `...:environment:preview`.

**3. Vercel variables** (none is secret): `FIREBASE_WIF_SERVICE_ACCOUNT` (the service account's email),
`FIREBASE_WIF_PROJECT_NUMBER` (the digits next to "Project number" in Firebase, Project settings, General),
`FIREBASE_PROJECT_ID`, plus `ADMIN_EMAIL`, `ADMIN_PASSWORD` and optionally `CLOUDINARY_URL`. Do not set
`FIREBASE_SERVICE_ACCOUNT` as well (a key takes priority). Redeploy.

**4. Check it.** Open `https://YOUR-SITE/api/health`. You want `"status":"ok"`, `"credentials":"vercel-oidc"` and
`"database":"ok"`. If not, the page has a `"problem"` line that says what to check, and the Vercel log (search for `[health]`)
has more.

## What each screen does

| Screen | Use it to |
| --- | --- |
| Overview | See sales, orders waiting, reviews to approve, messages and sizes running low |
| Orders | Confirm, pack, ship and deliver orders; cancel one (the stock goes back); download a CSV |
| Products | Add, edit, hide or delete products, with sizes, prices, stock, pictures and the Urdu name |
| Stock | Change stock and prices for every size on one page |
| Shelves | Add, edit, hide and re-order the groups shoppers browse by |
| Collections | Hand pick groups of products, such as Ramadan baskets |
| Customers | See who has ordered and how much they spent |
| Coupons | Percentage, amount off or free delivery codes, with limits and end dates |
| Reviews | Approve, hide or delete customer reviews. Nothing shows until you approve it |
| Messages | Read the contact and bulk order forms and mark them answered |
| Newsletter | See and download the email sign ups |
| Searches | See what shoppers searched for, and what they could not find |
| Pages and text | Change the home headline, About, Questions, Delivery, Returns, Privacy, Terms and footer |
| Settings | Shop name, contact details, delivery charges, return days, preview mode |

## Good to know

- Changes show on the shop within a minute. Product pages are kept ready in advance, so the first visit after a change
  can take a moment longer.
- A product that is **Hidden** is not on the shop, but stays in the admin. **Delete** removes it for good.
- Orders keep their own copy of what was bought, so deleting or changing a product never changes an old order.
- Cash on delivery is the only payment method. Orders are saved when the customer presses **Place order**; the price
  is checked again on the server, so a changed price in the browser cannot lower what is charged.
- Customer accounts (sign up and sign in for shoppers) are not part of this step. Customers order as guests and track
  an order with its number and their phone or email.
- Optional clean-up: in Firebase, **Firestore, Time to live**, add a policy for the collection `rateLimits` with the
  field `expiresAt`. It deletes the tiny counters that guard the forms.

## Trying it on your own computer without Firebase

```bash
npm install
LOCAL_DATABASE=1 ADMIN_EMAIL=you@example.com ADMIN_PASSWORD=choose-a-long-one npm run dev
```

This keeps the data in `.data/shop-db.json` on your computer. It is only a test: never set `LOCAL_DATABASE` on Vercel.
