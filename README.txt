ডা. আবু কাহার সিদ্দিক – পোর্টফোলিও (ফ্রন্টএন্ড + ব্যাকএন্ড)

চালানোর নিয়ম (Node.js 18+ লাগবে):
1) এই ফোল্ডারে টার্মিনাল খুলে:  npm install
2) চালান:  ADMIN_PASSWORD="আপনার-শক্ত-পাসওয়ার্ড" node server.js
   (Windows PowerShell:  $env:ADMIN_PASSWORD="পাসওয়ার্ড"; node server.js)
3) ওয়েবসাইট:  http://localhost:3000
   অ্যাডমিন:   http://localhost:3000/admin.html

তথ্য বদলাবেন কোথায়:
- নাম, ফোন, পরিচিতি, সেবা, শিক্ষা: public/index.html-এর উপরের DOCTOR অংশ
- চেম্বারের সময়/ফি, অ্যাপয়েন্টমেন্ট দেখা, ব্লগ লেখা: অ্যাডমিন প্যানেল
- ছবি বদলাতে: public/doctor.jpg প্রতিস্থাপন করুন

অনলাইনে দিতে: Render, Railway বা যেকোনো VPS-এ আপলোড করুন। ADMIN_PASSWORD অবশ্যই বদলান।
ডেটা data.json ফাইলে জমা হয়, তাই এটির ব্যাকআপ রাখুন।
